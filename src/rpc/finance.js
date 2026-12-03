// Team budget & expense workflow. Receipts live in R2 (bucket binding RECEIPTS).
import { notifyLater, approverIds, pushConfigured, L } from '../push.js';
import {
  all, first, stmt, parse, nowIso, uuid, text, optDate, url, int, oneOf, bool, seoulDate,
  fail, denied, conflict, notFound, guard, guardNew, commit
} from '../lib.js';

const CATEGORIES = ['asset', 'ai', 'software', 'course', 'other'];
const BUDGETS = ['game_assets', 'production_tools', 'learning', 'testing_operations', 'reserve'];
const DEFAULT_BUDGET = { asset: 'game_assets', ai: 'production_tools', software: 'production_tools', course: 'learning', other: 'testing_operations' };
const MIMES = { 'image/png': '.png', 'image/jpeg': '.jpg', 'application/pdf': '.pdf' };
export const MAX_RECEIPT = 10 * 1024 * 1024;
export const RECEIPT_BUCKET = 'gs-finance-receipts';

// ── context / loading ──
async function financeCtx(ctx) {
  const role = await first(ctx.db, 'SELECT member_id FROM finance_roles WHERE member_id = ?', ctx.me);
  return { ...ctx, fm: ctx.manager || Boolean(role), admin: ctx.manager };
}
const requireFm = (f) => { if (!f.fm) denied('회계 담당자만 처리할 수 있어요.'); };

function purchaseJson(row, committedCount = 0) {
  const d = parse(row.data, {});
  return {
    ...d,
    id: row.id, status: row.status, version: row.version, created_at: row.created_at, updated_at: row.updated_at,
    refund: d.refund || 0,
    purge_eligible: d.retired_kind === 'deleted' && d.actual == null && committedCount === 0
  };
}
const receiptJson = (r) => ({
  id: r.id, purchase_id: r.purchase_id, filename: r.filename, mime: r.mime, storage_path: r.storage_path,
  uploaded_by: r.uploaded_by, created_at: r.created_at, committed_at: r.committed_at
});
const isParty = (p, me) => [p.applicant, p.purchaser, p.assignee].includes(me);
const own = (f, p) => f.fm || [p.applicant, p.purchaser].includes(f.me);
const managesRequest = (f, p) => f.fm || p.applicant === f.me;
const canUpload = (f, p) => !p.retired_kind && (['purchased', 'awaiting', 'revise'].includes(p.status) || (f.fm && ['review', 'settled'].includes(p.status)));

async function loadPurchase(f, id) {
  const row = await first(f.db, 'SELECT * FROM finance_purchases WHERE id = ?', id);
  if (!row) notFound('구매 기록을 찾을 수 없어요.');
  const count = await first(f.db, 'SELECT COUNT(*) AS n FROM finance_receipts WHERE purchase_id = ? AND committed_at IS NOT NULL', id);
  return purchaseJson(row, count.n);
}

async function activeMember(db, id, label) {
  const m = id ? await first(db, 'SELECT id FROM members WHERE id = ? AND active = 1', id) : null;
  if (!m) fail(`${label}을(를) 활성 팀원 중에서 선택해 주세요.`, '22023');
  return m.id;
}
async function partId(db, id) {
  if (!id) return null;
  const p = await first(db, 'SELECT id FROM parts WHERE id = ?', id);
  return p ? p.id : null;
}

// Body split: status lives in its own column, everything else in JSON.
function savePurchase(f, p, prior) {
  const { id, status, version, created_at, updated_at, purge_eligible, ...data } = p;
  const now = nowIso();
  if (prior) {
    return [
      guard(f.db, 'finance_purchases', id, prior.version),
      stmt(f.db, 'UPDATE finance_purchases SET status = ?, data = ?, version = version + 1, updated_at = ? WHERE id = ?', status, JSON.stringify(data), now, id)
    ];
  }
  return [
    guardNew(f.db, 'finance_purchases', id),
    stmt(f.db, 'INSERT INTO finance_purchases (id, status, data, version, created_at, updated_at) VALUES (?,?,?,1,?,?)', id, status, JSON.stringify(data), now, now)
  ];
}
const event = (f, purchaseId, action, detail = {}) =>
  stmt(f.db, 'INSERT INTO finance_events (purchase_id, action, actor, occurred_at, detail) VALUES (?,?,?,?,?)', purchaseId, action, f.me, nowIso(), JSON.stringify(detail));

// ── snapshot ──
export async function gs_finance_snapshot(ctx) {
  const f = await financeCtx(ctx);
  const [settings, roles, rounds, purchases, subs, receipts] = await Promise.all([
    first(f.db, 'SELECT * FROM finance_settings WHERE id = ?', 'main'),
    all(f.db, 'SELECT member_id FROM finance_roles'),
    all(f.db, 'SELECT * FROM finance_rounds ORDER BY round_no'),
    all(f.db, 'SELECT * FROM finance_purchases ORDER BY created_at DESC'),
    all(f.db, 'SELECT * FROM finance_subscriptions ORDER BY created_at'),
    all(f.db, 'SELECT * FROM finance_receipts WHERE committed_at IS NOT NULL AND removed_at IS NULL ORDER BY committed_at')
  ]);
  const counts = new Map();
  for (const r of receipts) counts.set(r.purchase_id, (counts.get(r.purchase_id) || 0) + 1);
  const list = purchases.map((row) => purchaseJson(row, counts.get(row.id) || 0));
  const byId = new Map(list.map((p) => [p.id, p]));
  const visible = list.filter((p) => p.retired_kind !== 'deleted' || f.fm);
  return {
    manager: f.fm,
    admin: f.admin,
    managers: roles.map((r) => r.member_id),
    pool: {
      total: settings.total,
      allocations: { ...Object.fromEntries(BUDGETS.map((b) => [b, 0])), ...parse(settings.allocations, {}) },
      rounds: rounds.map((r) => ({ id: r.id, round_no: r.round_no, amount: r.amount, scheduled_on: r.scheduled_on, received_on: r.received_on, status: r.status, version: r.version }))
    },
    settings: { policy: settings.policy, reminder_days: settings.reminder_days, version: settings.version },
    // Runway inputs (PRD-v3 F7): company cash, so only finance managers and managers see them.
    ...(f.fm ? { runway: { cash_on_hand: settings.cash_on_hand, cash_as_of: settings.cash_as_of, monthly_fixed_cost: settings.monthly_fixed_cost || 0 } } : {}),
    purchases: visible,
    ...(f.fm ? { retired: list.filter((p) => p.retired_kind) } : {}),
    receipts: receipts.filter((r) => f.fm || (byId.get(r.purchase_id) && isParty(byId.get(r.purchase_id), f.me))).map(receiptJson),
    subscriptions: subs.map((s) => ({ ...parse(s.data, {}), id: s.id, version: s.version }))
  };
}

// ── create ──
export async function gs_finance_create(ctx, { input = {} }) {
  const f = await financeCtx(ctx);
  const id = typeof input.id === 'string' && /^[0-9a-f-]{36}$/i.test(input.id) ? input.id : fail('요청 ID가 올바르지 않아요.', '22023');
  const existing = await first(f.db, 'SELECT * FROM finance_purchases WHERE id = ?', id);
  if (existing) {
    const p = purchaseJson(existing);
    if (p.applicant === f.me) return p; // idempotent retry
    conflict();
  }
  let category = oneOf(input.category, CATEGORIES, '구매 분류');
  let subscription = null;
  if (input.subscription_id) {
    const row = await first(f.db, 'SELECT * FROM finance_subscriptions WHERE id = ?', input.subscription_id);
    if (!row) notFound('구독을 찾을 수 없어요.');
    subscription = { ...parse(row.data, {}), id: row.id };
    if (subscription.state !== 'active') fail('이용 중인 구독만 결제 회차를 신청할 수 있어요.', '55000');
    if (!f.fm && ![subscription.purchaser, subscription.assignee].includes(f.me)) denied();
    category = 'ai';
  }
  const budget = input.budget_category ? oneOf(input.budget_category, BUDGETS, '예산 카테고리') : DEFAULT_BUDGET[category];
  const retro = bool(input.retrospective);
  const p = {
    id,
    status: 'pending',
    title: text(input.title, 240, { required: true, label: '구매 항목' }),
    vendor: text(input.vendor, 160, { label: '구매처' }),
    url: url(input.url, 1500),
    category,
    budget_category: budget,
    part_id: await partId(f.db, input.part_id),
    applicant: f.me,
    purchaser: input.purchaser ? await activeMember(f.db, input.purchaser, '구매 담당자') : null,
    assignee: input.assignee ? await activeMember(f.db, input.assignee, '사용 담당자') : f.me,
    estimate: int(input.estimate, { min: 1, label: '예상 비용' }),
    actual: null,
    refund: 0,
    foreign_currency: input.foreign_currency ? (/^[A-Za-z]{3}$/.test(input.foreign_currency) ? input.foreign_currency.toUpperCase() : fail('외화 통화 코드를 확인해 주세요.', '22023')) : null,
    foreign_amount: input.foreign_amount ? (Number(input.foreign_amount) > 0 ? Number(input.foreign_amount) : fail('외화 결제 금액을 확인해 주세요.', '22023')) : null,
    purchased_on: null,
    purpose: text(input.purpose, 4000, { required: true, label: '사용 목적' }),
    license: text(input.license, 4000, { label: '라이선스' }),
    notes: text(input.notes, 4000, { label: '메모' }),
    reason: '',
    applied: false,
    subscription_id: subscription?.id || null,
    subscription_cycle: null
  };
  if (subscription) {
    p.subscription_cycle = optDate(input.subscription_cycle, '구독 결제 회차일') || fail('구독 결제 회차일을 입력해 주세요.', '22007');
    const dup = await all(f.db, 'SELECT data FROM finance_purchases WHERE status NOT IN (\'cancelled\',\'rejected\')');
    if (dup.some((r) => { const d = parse(r.data, {}); return d.subscription_id === subscription.id && d.subscription_cycle === p.subscription_cycle && !d.retired_kind; })) {
      fail('같은 결제 회차가 이미 신청됐어요.', '23505');
    }
  }
  if (retro) {
    p.actual = int(input.actual, { min: 1, label: '실제 결제 금액' });
    p.purchased_on = optDate(input.purchased_on, '실제 구매일') || fail('실제 구매일을 입력해 주세요.', '22007');
    if (p.purchased_on > seoulDate()) fail('실제 구매일은 오늘 이전이어야 해요.', '22007');
    p.purchaser = p.purchaser || f.me;
    if (!p.vendor) fail('구매처를 입력해 주세요.', '22023');
  }
  await commit(f.db, [...savePurchase(f, p, null), event(f, id, 'create', { to: { status: 'pending' }, retrospective: retro })]);
  if (pushConfigured(ctx.env)) notifyLater(ctx, { to: await approverIds(f.db, { finance: true }), kind: 'approval', message: { title: L(`${ctx.member.name}님의 지출 승인 요청`, `${ctx.member.name} requested spending approval`), body: p.title || '', url: '/app/#approvals', tag: `purchase-${id}` } });
  return loadPurchase(f, id);
}

// ── transitions ──
const TRANSITIONS = {
  edit_request: ['pending', 'on_hold'],
  assign_buyer: ['approved'],
  approve: ['pending', 'on_hold'],
  hold: ['pending'],
  reject: ['pending', 'on_hold'],
  cancel: ['pending', 'on_hold', 'approved'],
  purchase: ['approved'],
  await: ['purchased'],
  submit: ['purchased', 'awaiting', 'revise'],
  revise: ['review'],
  settle: ['review'],
  refund: ['purchased', 'awaiting', 'review', 'revise', 'settled', 'refunded'],
  asset: null
};
const MANAGED = new Set(['approve', 'hold', 'reject', 'revise', 'settle', 'refund', 'asset']);

function applyApproval(f, p, reason) {
  const now = nowIso();
  return { ...p, status: p.actual != null ? 'purchased' : 'approved', approved_at: now, approved_by: f.me, reason: reason || p.reason };
}

export async function gs_finance_transition(ctx, { input = {} }) {
  const f = await financeCtx(ctx);
  const prior = await loadPurchase(f, input.id);
  const action = input.action;
  if (!(action in TRANSITIONS)) fail('지원하지 않는 작업이에요.', '22023');
  if (prior.retired_kind) fail('삭제·보관된 기록은 복원 후 처리해 주세요.', '55000');
  if (Number(input.version) !== prior.version) conflict();
  const allowed = TRANSITIONS[action];
  if (allowed && !allowed.includes(prior.status)) fail('현재 상태에서 처리할 수 없는 작업이에요.', '55000');
  if (MANAGED.has(action) ? !f.fm : ['edit_request', 'assign_buyer'].includes(action) ? !managesRequest(f, prior) : !own(f, prior)) denied();
  const reason = text(input.reason, 2000, { label: '사유' });
  const needReason = ['reject', 'revise', 'refund'].includes(action);
  if (needReason && !reason) fail('처리 사유를 입력해 주세요.', '22023');
  let p = { ...prior };
  const now = nowIso();
  switch (action) {
    case 'edit_request': {
      const category = input.category ? oneOf(input.category, CATEGORIES, '카테고리') : p.category;
      p = {
        ...p,
        title: text(input.title, 240, { required: true, label: '에셋 / 서비스명' }),
        part_id: await partId(f.db, input.part_id),
        category: p.subscription_id ? 'ai' : category,
        budget_category: input.budget_category ? oneOf(input.budget_category, BUDGETS, '예산 카테고리') : category !== prior.category ? DEFAULT_BUDGET[category] : p.budget_category,
        estimate: int(input.estimate, { min: 1, label: '예상 비용' }),
        url: url(input.url, 1500),
        purpose: text(input.purpose, 4000, { required: true, label: '사용 목적' }),
        notes: text(input.notes, 4000, { label: '메모' })
      };
      break;
    }
    case 'assign_buyer': p.purchaser = await activeMember(f.db, input.purchaser, '구매자'); break;
    case 'approve': p = applyApproval(f, p, reason); break;
    case 'hold': p = { ...p, status: 'on_hold', reason }; break;
    case 'reject':
    case 'cancel':
      if (p.actual != null) fail('결제가 기록된 건은 반려·취소할 수 없어요. 환불로 처리해 주세요.', '55000');
      p = { ...p, status: action === 'reject' ? 'rejected' : 'cancelled', reason: reason || p.reason };
      break;
    case 'purchase': {
      const purchased_on = optDate(input.purchased_on, '실제 구매일') || fail('실제 구매일을 입력해 주세요.', '22007');
      if (purchased_on > seoulDate()) fail('실제 구매일은 오늘 이전이어야 해요.', '22007');
      p = {
        ...p, status: 'purchased', actual: int(input.actual, { min: 1, label: '실제 결제 금액' }), purchased_on,
        purchaser: input.purchaser && managesRequest(f, prior) ? await activeMember(f.db, input.purchaser, '구매자') : p.purchaser || f.me
      };
      break;
    }
    case 'await': p.status = 'awaiting'; break;
    case 'submit': {
      const n = await first(f.db, 'SELECT COUNT(*) AS n FROM finance_receipts WHERE purchase_id = ? AND committed_at IS NOT NULL AND removed_at IS NULL', p.id);
      if (!n.n) fail('증빙 파일을 먼저 첨부해 주세요.', '55000');
      p = { ...p, status: 'review', submitted_at: now, submitted_by: f.me };
      break;
    }
    case 'revise': p = { ...p, status: 'revise', reason }; break;
    case 'settle': p = { ...p, status: 'settled', settled_at: now, settled_by: f.me }; break;
    case 'refund': {
      const refund = int(input.actual, { min: 1, max: p.actual ?? 0, label: '누적 환불 금액' });
      p = { ...p, status: 'refunded', refund, reason };
      break;
    }
    case 'asset':
      p = { ...p, part_id: await partId(f.db, input.part_id), applied: bool(input.applied), license: text(input.license, 4000, { label: '라이선스' }) };
      break;
  }
  await commit(f.db, [...savePurchase(f, p, prior), event(f, p.id, action, { from: prior.status, to: { status: p.status, reason }, reason })]);
  return loadPurchase(f, p.id);
}

export async function gs_finance_bulk_approve(ctx, { input = {} }) {
  const f = await financeCtx(ctx);
  requireFm(f);
  const requests = Array.isArray(input.requests) ? input.requests : [];
  if (!requests.length || requests.length > 50) fail('1~50건을 선택해 주세요.', '22023');
  const reason = text(input.reason, 2000, { label: '의견' });
  const statements = [];
  for (const r of requests) {
    const prior = await loadPurchase(f, r.id);
    if (prior.retired_kind || !['pending', 'on_hold'].includes(prior.status) || Number(r.version) !== prior.version) conflict();
    const p = applyApproval(f, prior, reason);
    statements.push(...savePurchase(f, p, prior), event(f, p.id, 'approve', { from: prior.status, to: { status: p.status, reason }, reason, bulk: true }));
  }
  await commit(f.db, statements);
  return { approved: requests.length };
}

// ── record management ──
export async function gs_finance_manage(ctx, { input = {} }) {
  const f = await financeCtx(ctx);
  requireFm(f);
  const prior = await loadPurchase(f, input.id);
  if (Number(input.version) !== prior.version) conflict();
  const action = input.action;
  const reason = text(input.reason, 2000, { required: true, label: '처리 사유' });
  const now = nowIso();
  let p = { ...prior };
  const bad = () => fail('현재 상태에서 처리할 수 없는 작업이에요.', '55000');
  switch (action) {
    case 'delete':
      if (p.retired_kind || p.actual != null || !['pending', 'on_hold', 'rejected', 'cancelled'].includes(p.status)) bad();
      p = { ...p, retired_kind: 'deleted', retired_at: now, retired_by: f.me, retirement_reason: reason };
      break;
    case 'archive':
      if (p.retired_kind || !['rejected', 'cancelled', 'settled', 'refunded'].includes(p.status)) bad();
      p = { ...p, retired_kind: 'archived', retired_at: now, retired_by: f.me, retirement_reason: reason };
      break;
    case 'restore':
      if (!p.retired_kind) bad();
      p = { ...p, retired_kind: null, retired_at: null, retired_by: null, retirement_reason: null };
      break;
    case 'purge': {
      if (!p.purge_eligible) bad();
      const basis = oneOf(input.basis, ['test', 'misentry'], '영구 삭제 유형');
      if (!['영구 삭제', 'DELETE'].includes(String(input.confirm || '').trim())) fail('확인 문구를 정확히 입력해 주세요.', '22023');
      await commit(f.db, [
        guard(f.db, 'finance_purchases', p.id, prior.version),
        stmt(f.db, 'DELETE FROM finance_purchases WHERE id = ?', p.id),
        stmt(f.db, 'DELETE FROM finance_receipts WHERE purchase_id = ? AND committed_at IS NULL', p.id),
        event(f, p.id, 'purge', { reason, basis }),
        stmt(f.db, 'INSERT INTO finance_purge_log (former_purchase_id, actor, occurred_at, detail) VALUES (?,?,?,?)',
          p.id, f.me, now, JSON.stringify({ basis, reason, title: p.title, estimate: p.estimate }))
      ]);
      return { purged: p.id };
    }
    case 'undo_approval':
      if (p.retired_kind || p.status !== 'approved' || p.actual != null || p.id === p.subscription_id) bad();
      p = { ...p, status: 'pending', approved_at: null, approved_by: null };
      break;
    case 'undo_settlement':
      if (p.retired_kind || p.status !== 'settled') bad();
      p = { ...p, status: 'review', settled_at: null, settled_by: null };
      break;
    case 'correct_payment': {
      if (p.retired_kind || p.actual == null || p.status === 'refunded') bad();
      const purchased_on = optDate(input.purchased_on, '실제 구매일') || fail('실제 구매일을 입력해 주세요.', '22007');
      p = { ...p, actual: int(input.actual, { min: (p.refund || 0) + 1, label: '정정 결제액' }), purchased_on };
      if (p.status === 'settled') p = { ...p, status: 'review', settled_at: null, settled_by: null };
      break;
    }
    default: fail('지원하지 않는 작업이에요.', '22023');
  }
  await commit(f.db, [...savePurchase(f, p, prior), event(f, p.id, action, { from: prior.status, to: { status: p.status }, reason })]);
  return loadPurchase(f, p.id);
}

// ── receipts ──
export async function gs_finance_receipt(ctx, { input = {} }) {
  const f = await financeCtx(ctx);
  const p = await loadPurchase(f, input.purchase_id);
  const now = nowIso();
  if (input.action === 'reserve') {
    if (!own(f, p) || !canUpload(f, p)) denied('증빙을 첨부할 수 없는 상태예요.');
    const id = typeof input.id === 'string' && /^[0-9a-f-]{36}$/i.test(input.id) ? input.id : fail('파일 ID가 올바르지 않아요.', '22023');
    const existing = await first(f.db, 'SELECT * FROM finance_receipts WHERE id = ?', id);
    if (existing) {
      if (existing.purchase_id !== p.id || existing.uploaded_by !== f.me) conflict();
      return receiptJson(existing);
    }
    const ext = MIMES[input.mime] || fail('PNG, JPG, JPEG, PDF 파일만 첨부할 수 있어요.', '22023');
    const filename = text(String(input.filename || '').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_'), 200, { required: true, label: '파일 이름' });
    if (input.replaces) {
      const old = await first(f.db, 'SELECT * FROM finance_receipts WHERE id = ? AND purchase_id = ? AND committed_at IS NOT NULL AND removed_at IS NULL', input.replaces, p.id);
      if (!old) notFound('교체할 증빙을 찾을 수 없어요.');
      if (!f.fm && ![old.uploaded_by, p.purchaser].includes(f.me)) denied();
    } else {
      const n = await first(f.db, 'SELECT COUNT(*) AS n FROM finance_receipts WHERE purchase_id = ? AND removed_at IS NULL', p.id);
      if (n.n >= 30) fail('구매 건당 증빙은 30개까지 첨부할 수 있어요.', '54000');
    }
    const storage_path = `${p.id}/${id}${ext}`;
    await commit(f.db, [stmt(f.db, `INSERT INTO finance_receipts (id, purchase_id, filename, mime, storage_path, replaces, uploaded_by, created_at)
      VALUES (?,?,?,?,?,?,?,?)`, id, p.id, filename, input.mime, storage_path, input.replaces || null, f.me, now)]);
    return { id, storage_path, committed_at: null };
  }
  const receipt = await first(f.db, 'SELECT * FROM finance_receipts WHERE id = ? AND purchase_id = ?', input.id, p.id);
  if (!receipt) notFound('증빙을 찾을 수 없어요.');
  if (input.action === 'commit') {
    if (receipt.committed_at) return receiptJson(receipt);
    if (receipt.uploaded_by !== f.me && !f.fm) denied();
    const object = await f.env.RECEIPTS.get(receipt.storage_path, { range: { offset: 0, length: 8 } });
    if (!object) fail('업로드된 파일을 찾을 수 없어요. 다시 첨부해 주세요.', '55000');
    if (object.size > MAX_RECEIPT) fail('10 MiB 이하의 파일을 첨부해 주세요.', '54000');
    const head = new Uint8Array(await object.arrayBuffer());
    const sig = { 'image/png': [137, 80, 78, 71, 13, 10, 26, 10], 'image/jpeg': [255, 216, 255], 'application/pdf': [37, 80, 68, 70, 45] }[receipt.mime];
    if (!sig.every((b, i) => head[i] === b)) {
      await f.env.RECEIPTS.delete(receipt.storage_path);
      fail('파일 내용과 형식이 일치하지 않아요.', '22023');
    }
    const statements = [stmt(f.db, 'UPDATE finance_receipts SET committed_at = ? WHERE id = ? AND committed_at IS NULL', now, receipt.id)];
    if (receipt.replaces) statements.push(stmt(f.db, "UPDATE finance_receipts SET removed_at = ?, removed_by = ?, remove_reason = '교체' WHERE id = ? AND removed_at IS NULL", now, f.me, receipt.replaces));
    if (p.status === 'settled') statements.push(...savePurchase(f, { ...p, status: 'review', settled_at: null, settled_by: null }, p));
    statements.push(event(f, p.id, 'receipt', { file: receipt.filename, replaces: receipt.replaces || undefined }));
    await commit(f.db, statements);
    return receiptJson({ ...receipt, committed_at: now });
  }
  if (input.action === 'remove') {
    if (!canUpload(f, p) || (!f.fm && ![receipt.uploaded_by, p.purchaser].includes(f.me))) denied();
    if (receipt.removed_at) return {};
    const reason = text(input.reason, 2000, { required: true, label: '삭제 사유' });
    const statements = [stmt(f.db, 'UPDATE finance_receipts SET removed_at = ?, removed_by = ?, remove_reason = ? WHERE id = ?', now, f.me, reason, receipt.id)];
    if (p.status === 'settled') statements.push(...savePurchase(f, { ...p, status: 'review', settled_at: null, settled_by: null }, p));
    statements.push(event(f, p.id, 'receipt_remove', { reason, file: receipt.filename }));
    await commit(f.db, statements);
    return {};
  }
  fail('지원하지 않는 작업이에요.', '22023');
}

// Storage access check used by the /storage/v1 routes.
export async function receiptAccess(ctx, path, mode) {
  const f = await financeCtx(ctx);
  const receipt = await first(f.db, 'SELECT * FROM finance_receipts WHERE storage_path = ?', path);
  if (!receipt) notFound('파일을 찾을 수 없어요.');
  const row = await first(f.db, 'SELECT * FROM finance_purchases WHERE id = ?', receipt.purchase_id);
  const p = row ? purchaseJson(row) : null;
  if (mode === 'upload') {
    if (receipt.committed_at || receipt.uploaded_by !== f.me) denied('이 파일을 업로드할 수 없어요.');
    return receipt;
  }
  if (!receipt.committed_at) notFound('파일을 찾을 수 없어요.');
  if (f.fm) return receipt;
  if (receipt.removed_at || !p || !isParty(p, f.me)) denied('증빙을 열람할 권한이 없어요.');
  return receipt;
}

// ── subscriptions ──
export async function gs_finance_subscription(ctx, { input = {} }) {
  const f = await financeCtx(ctx);
  requireFm(f);
  const now = nowIso();
  const fields = {
    plan: text(input.plan, 120, { required: true, label: '구독 플랜' }),
    amount: int(input.amount, { min: 1, label: '회차별 결제 금액' }),
    start_date: optDate(input.start_date, '이용 시작일') || fail('이용 시작일을 입력해 주세요.', '22007'),
    end_date: optDate(input.end_date, '이용 종료일'),
    next_date: optDate(input.next_date, '다음 결제일'),
    state: oneOf(input.state || 'active', ['active', 'paused', 'ended'], '구독 상태'),
    auto_renew: bool(input.auto_renew),
    notes: text(input.notes, 4000, { label: '메모' })
  };
  if (fields.end_date && fields.end_date < fields.start_date) fail('종료일은 시작일 이후여야 해요.', '22007');
  if (input.id) {
    const row = await first(f.db, 'SELECT * FROM finance_subscriptions WHERE id = ?', input.id);
    if (!row) notFound('구독을 찾을 수 없어요.');
    if (Number(input.version) !== row.version) conflict();
    const data = { ...parse(row.data, {}), ...fields };
    await commit(f.db, [
      guard(f.db, 'finance_subscriptions', row.id, row.version),
      stmt(f.db, 'UPDATE finance_subscriptions SET data = ?, version = version + 1, updated_at = ? WHERE id = ?', JSON.stringify(data), now, row.id),
      event(f, row.id, 'subscription', { to: fields })
    ]);
    return { id: row.id };
  }
  const p = await loadPurchase(f, input.purchase_id);
  if (p.category !== 'ai' || p.subscription_id || !p.approved_at || ['cancelled', 'rejected', 'refunded'].includes(p.status)) fail('구독으로 관리할 수 없는 구매 건이에요.', '55000');
  const purchaser = p.purchaser || await activeMember(f.db, input.purchaser, '결제 담당 팀원');
  const data = { title: p.title, purpose: p.purpose, purchaser, assignee: p.assignee || purchaser, ...fields };
  const updated = { ...p, purchaser, subscription_id: p.id, subscription_cycle: p.purchased_on || fields.start_date };
  await commit(f.db, [
    guardNew(f.db, 'finance_subscriptions', p.id),
    stmt(f.db, 'INSERT INTO finance_subscriptions (id, data, version, created_at, updated_at) VALUES (?,?,1,?,?)', p.id, JSON.stringify(data), now, now),
    ...savePurchase(f, updated, p),
    event(f, p.id, 'subscription', { to: fields })
  ]);
  return { id: p.id };
}

// ── budget configuration ──
export async function gs_finance_save_allocations(ctx, { input = {} }) {
  const f = await financeCtx(ctx);
  requireFm(f);
  const s = await first(f.db, 'SELECT * FROM finance_settings WHERE id = ?', 'main');
  if (Number(input.version) !== s.version) conflict();
  const allocations = Object.fromEntries(BUDGETS.map((b) => [b, int(input.allocations?.[b] ?? 0, { min: 0, label: '배정액' })]));
  const sum = Object.values(allocations).reduce((a, b) => a + b, 0);
  const rounds = await first(f.db, 'SELECT COALESCE(SUM(amount), 0) AS n FROM finance_rounds');
  const total = input.total != null && input.total !== '' ? int(input.total, { min: 0, label: '총 지원 예정액' }) : s.total;
  if (sum > total) fail('배정액 합계가 총 지원 예정액을 넘을 수 없어요.', '22023');
  if (rounds.n > total) fail('지급 회차 합계가 총 지원 예정액을 넘을 수 없어요.', '22023');
  await commit(f.db, [
    guard(f.db, 'finance_settings', 'main', s.version),
    stmt(f.db, 'UPDATE finance_settings SET total = ?, allocations = ?, policy = ?, reminder_days = ?, version = version + 1, updated_at = ? WHERE id = ?',
      total, JSON.stringify(allocations), text(input.policy, 4000, { label: '정책' }), int(input.reminder_days, { min: 1, max: 90, label: '구독 일정 표시 기간' }), nowIso(), 'main')
  ]);
  return {};
}

export async function gs_finance_save_round(ctx, { input = {} }) {
  const f = await financeCtx(ctx);
  requireFm(f);
  const s = await first(f.db, 'SELECT total FROM finance_settings WHERE id = ?', 'main');
  const prior = await first(f.db, 'SELECT * FROM finance_rounds WHERE id = ?', input.id);
  if (prior && Number(input.version) !== prior.version) conflict();
  if (!prior && Number(input.version)) notFound('지급 회차를 찾을 수 없어요.');
  const round_no = int(input.round_no, { min: 1, max: 99, label: '회차' });
  const amount = int(input.amount, { min: 1, max: Math.max(1, s.total), label: '지급액' });
  const status = oneOf(input.status, ['scheduled', 'paid'], '지급 상태');
  const received_on = status === 'paid' ? (optDate(input.received_on, '실제 지급일') || fail('실제 지급일을 입력해 주세요.', '22007')) : null;
  if (received_on && received_on > seoulDate()) fail('실제 지급일은 오늘 이전이어야 해요.', '22007');
  const dup = await first(f.db, 'SELECT id FROM finance_rounds WHERE round_no = ? AND id <> ?', round_no, input.id || '');
  if (dup) fail('이미 등록된 회차예요.', '23505');
  const others = await first(f.db, 'SELECT COALESCE(SUM(amount), 0) AS n FROM finance_rounds WHERE id <> ?', input.id || '');
  if (others.n + amount > s.total) fail('지급 회차 합계가 총 지원 예정액을 넘어요. 예산 설정에서 총 지원 예정액을 먼저 확인해 주세요.', '22023');
  const id = prior?.id || (typeof input.id === 'string' && /^[0-9a-f-]{36}$/i.test(input.id) ? input.id : uuid());
  const now = nowIso();
  await commit(f.db, [
    prior ? guard(f.db, 'finance_rounds', id, prior.version) : guardNew(f.db, 'finance_rounds', id),
    prior
      ? stmt(f.db, 'UPDATE finance_rounds SET round_no=?, amount=?, scheduled_on=?, received_on=?, status=?, version = version + 1, updated_at=? WHERE id=?',
        round_no, amount, optDate(input.scheduled_on, '예정일'), received_on, status, now, id)
      : stmt(f.db, 'INSERT INTO finance_rounds (id, round_no, amount, scheduled_on, received_on, status, version, updated_at) VALUES (?,?,?,?,?,?,1,?)',
        id, round_no, amount, optDate(input.scheduled_on, '예정일'), received_on, status, now)
  ]);
  return { id };
}

// Runway inputs (PRD-v3 F7): cash on hand as of a date and the monthly fixed cost (payroll, rent …).
export async function gs_finance_runway(ctx, { input = {} }) {
  const f = await financeCtx(ctx);
  requireFm(f);
  const s = await first(f.db, 'SELECT version FROM finance_settings WHERE id = ?', 'main');
  if (Number(input.version) !== s.version) conflict();
  const cash = input.cash_on_hand == null || input.cash_on_hand === '' ? null : int(input.cash_on_hand, { min: 0, max: 1e13, label: '현재 현금' });
  const asOf = cash == null ? null : (optDate(input.cash_as_of, '현금 기준일') || seoulDate());
  if (asOf && asOf > seoulDate()) fail('현금 기준일은 오늘 이전이어야 해요.', '22007');
  const fixed = int(input.monthly_fixed_cost ?? 0, { min: 0, max: 1e12, label: '월 고정비' });
  await commit(f.db, [
    guard(f.db, 'finance_settings', 'main', s.version),
    stmt(f.db, 'UPDATE finance_settings SET cash_on_hand = ?, cash_as_of = ?, monthly_fixed_cost = ?, version = version + 1, updated_at = ? WHERE id = ?', cash, asOf, fixed, nowIso(), 'main')
  ]);
  return {};
}

export async function gs_finance_classify_purchase(ctx, { input = {} }) {
  const f = await financeCtx(ctx);
  requireFm(f);
  const prior = await loadPurchase(f, input.id);
  if (Number(input.version) !== prior.version) conflict();
  const to = oneOf(input.budget_category, BUDGETS, '예산 카테고리');
  await commit(f.db, [...savePurchase(f, { ...prior, budget_category: to }, prior), event(f, prior.id, 'budget_category', { from: prior.budget_category, to })]);
  return loadPurchase(f, prior.id);
}

export async function gs_finance_config(ctx, { input = {} }) {
  const f = await financeCtx(ctx);
  if (!f.admin) denied('소유자와 공동 관리자만 회계 권한을 지정할 수 있어요.');
  if (input.action !== 'role') fail('지원하지 않는 작업이에요.', '22023');
  const s = await first(f.db, 'SELECT version FROM finance_settings WHERE id = ?', 'main');
  if (Number(input.version) !== s.version) conflict();
  const member = await activeMember(f.db, input.member_id, '팀원');
  const now = nowIso();
  await commit(f.db, [
    guard(f.db, 'finance_settings', 'main', s.version),
    bool(input.enabled)
      ? stmt(f.db, 'INSERT OR IGNORE INTO finance_roles (member_id, granted_by, granted_at) VALUES (?,?,?)', member, f.me, now)
      : stmt(f.db, 'DELETE FROM finance_roles WHERE member_id = ?', member),
    stmt(f.db, 'UPDATE finance_settings SET version = version + 1, updated_at = ? WHERE id = ?', now, 'main')
  ]);
  return {};
}

export async function gs_finance_history(ctx, { purchase }) {
  const f = await financeCtx(ctx);
  const p = await loadPurchase(f, purchase);
  if (!f.fm && !isParty(p, f.me)) denied();
  const rows = await all(f.db, 'SELECT action, actor, occurred_at, detail FROM finance_events WHERE purchase_id = ? ORDER BY id', p.id);
  return rows.map((r) => ({ ...r, detail: parse(r.detail, {}) }));
}

export async function gs_finance_purge_log(ctx) {
  const f = await financeCtx(ctx);
  requireFm(f);
  const rows = await all(f.db, 'SELECT former_purchase_id, actor, occurred_at, detail FROM finance_purge_log ORDER BY id DESC');
  return rows.map((r) => ({ ...r, detail: parse(r.detail, {}) }));
}
