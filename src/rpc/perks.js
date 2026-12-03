// V3.4 · perks (docs/PRD-v3.md F17). Kudos received and personal badges earn points; members spend
// them on perks the manager defines (learning budget, half day off, equipment). Requests hold the
// points while pending; managers approve or reject with a reason, and members can cancel.
// Points are computed from kudos and badge_awards — nothing to tamper with — minus requests held.
import { all, first, stmt, nowIso, uuid, text, int, fail, denied, notFound, conflict, guard, guardNew, commit } from '../lib.js';
import { requireManager } from '../context.js';
import { TEAM } from './recognition.js';
import { notifyLater, approverIds, pushConfigured, L } from '../push.js';

const perkJson = (p) => ({ id: p.id, title: p.title, description: p.description, cost: p.cost, active: Boolean(p.active), version: p.version });
const requestJson = (r) => ({ id: r.id, member_id: r.member_id, perk_id: r.perk_id, title: r.title, cost: r.cost, note: r.note, status: r.status,
  decided_by: r.decided_by, decided_at: r.decided_at, reason: r.reason, created_at: r.created_at, version: r.version });

// Points per member: { earned, held (pending), spent (approved), balance, kudos, badges }.
export async function pointsOf(db, memberId = null) {
  const s = await first(db, 'SELECT points_kudos, points_badge FROM reward_settings WHERE id = ?', 'main');
  const only = (col) => memberId ? ` AND ${col} = ?` : '';
  const args = memberId ? [memberId] : [];
  const [kudos, badges, requests] = await Promise.all([
    all(db, `SELECT to_member AS m, COUNT(*) AS n FROM kudos WHERE deleted_at IS NULL${only('to_member')} GROUP BY to_member`, ...args),
    all(db, `SELECT member_id AS m, COUNT(*) AS n FROM badge_awards WHERE member_id != ?${only('member_id')} GROUP BY member_id`, TEAM, ...args),
    all(db, `SELECT member_id AS m, status, SUM(cost) AS n FROM perk_requests WHERE status IN ('pending','approved')${only('member_id')} GROUP BY member_id, status`, ...args)
  ]);
  const out = new Map();
  const row = (id) => out.get(id) || out.set(id, { member_id: id, kudos: 0, badges: 0, earned: 0, held: 0, spent: 0, balance: 0 }).get(id);
  for (const k of kudos) row(k.m).kudos = k.n;
  for (const b of badges) row(b.m).badges = b.n;
  for (const r of requests) row(r.m)[r.status === 'pending' ? 'held' : 'spent'] = r.n;
  for (const p of out.values()) {
    p.earned = p.kudos * (s?.points_kudos ?? 10) + p.badges * (s?.points_badge ?? 20);
    p.balance = p.earned - p.held - p.spent;
  }
  if (memberId) return out.get(memberId) || { member_id: memberId, kudos: 0, badges: 0, earned: 0, held: 0, spent: 0, balance: 0 };
  return [...out.values()];
}

// input.action: board | request { perk_id, note } | cancel { id } (members)
//               save_perk { id?, version?, title, description, cost, active } | decide { id, version, approve, reason } (managers)
export async function gs_perks(ctx, { input = {} }) {
  const db = ctx.db;
  if (input.action === 'board') {
    const [perks, mine, points, rules] = await Promise.all([
      all(db, `SELECT * FROM perks ${ctx.manager ? '' : 'WHERE active = 1'} ORDER BY active DESC, cost, title`),
      all(db, 'SELECT * FROM perk_requests WHERE member_id = ? ORDER BY created_at DESC LIMIT 30', ctx.me),
      pointsOf(db, ctx.me),
      first(db, 'SELECT points_kudos, points_badge FROM reward_settings WHERE id = ?', 'main')
    ]);
    const out = { perks: perks.map(perkJson), mine: mine.map(requestJson), points: points, rules: { kudos: rules?.points_kudos ?? 10, badge: rules?.points_badge ?? 20 } };
    if (ctx.manager) {
      const [requests, everyone] = await Promise.all([
        all(db, `SELECT * FROM perk_requests ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END, created_at DESC LIMIT 100`),
        pointsOf(db)
      ]);
      out.requests = requests.map(requestJson);
      out.everyone = everyone;
    }
    return out;
  }
  if (input.action === 'request') {
    const perk = await first(db, 'SELECT * FROM perks WHERE id = ? AND active = 1', input.perk_id);
    if (!perk) notFound('신청할 수 있는 혜택이 아니에요.');
    const points = await pointsOf(db, ctx.me);
    if (points.balance < perk.cost) fail(`포인트가 부족해요. (필요 ${perk.cost}, 남은 ${points.balance})`, '55000');
    const pending = await first(db, `SELECT 1 AS y FROM perk_requests WHERE member_id = ? AND perk_id = ? AND status = 'pending'`, ctx.me, perk.id);
    if (pending) fail('같은 혜택을 이미 신청해 두었어요. 결과를 기다려 주세요.', '55000');
    const row = { id: uuid(), member_id: ctx.me, perk_id: perk.id, title: perk.title, cost: perk.cost, note: text(input.note, 200, { label: '메모' }), status: 'pending', created_at: nowIso() };
    // Re-check the balance inside the batch so two quick requests can't overspend.
    await commit(db, [
      db.prepare(`SELECT CASE WHEN (SELECT COALESCE(SUM(cost), 0) FROM perk_requests WHERE member_id = ? AND status IN ('pending','approved')) + ? <= ? THEN 1 ELSE json('version_conflict') END`)
        .bind(ctx.me, perk.cost, points.earned),
      stmt(db, 'INSERT INTO perk_requests (id, member_id, perk_id, title, cost, note, status, created_at) VALUES (?,?,?,?,?,?,?,?)',
        row.id, row.member_id, row.perk_id, row.title, row.cost, row.note, row.status, row.created_at)
    ]);
    if (pushConfigured(ctx.env)) notifyLater(ctx, { to: await approverIds(db), kind: 'approval', message: { title: L(`${ctx.member.name}님의 혜택 신청`, `${ctx.member.name} requested a perk`), body: L(`${row.title} · ${row.cost}점`, `${row.title} · ${row.cost} pts`), url: '/app/#perks', tag: `perk-${row.id}` } });
    return requestJson({ ...row, version: 1, reason: '', decided_by: null, decided_at: null });
  }
  if (input.action === 'cancel') {
    const r = await first(db, 'SELECT * FROM perk_requests WHERE id = ?', input.id);
    if (!r) notFound('신청을 찾을 수 없어요.');
    if (r.member_id !== ctx.me) denied('내 신청만 취소할 수 있어요.');
    if (r.status !== 'pending') fail('이미 처리된 신청이에요.', '55000');
    await commit(db, [guard(db, 'perk_requests', r.id, r.version), stmt(db, `UPDATE perk_requests SET status = 'cancelled', version = version + 1 WHERE id = ?`, r.id)]);
    return requestJson({ ...r, status: 'cancelled', version: r.version + 1 });
  }
  requireManager(ctx);
  if (input.action === 'save_perk') {
    const prior = input.id ? await first(db, 'SELECT * FROM perks WHERE id = ?', input.id) : null;
    if (input.id && !prior) notFound('혜택을 찾을 수 없어요.');
    if (prior && Number(input.version) !== prior.version) conflict();
    const title = text(input.title, 60, { required: true, label: '혜택 이름' });
    const description = text(input.description, 200, { label: '설명' });
    const cost = int(input.cost, { min: 1, max: 100000, label: '필요 포인트' });
    const now = nowIso();
    const id = prior?.id || uuid();
    await commit(db, [
      prior ? guard(db, 'perks', id, prior.version) : guardNew(db, 'perks', id),
      prior
        ? stmt(db, 'UPDATE perks SET title = ?, description = ?, cost = ?, active = ?, version = version + 1, updated_at = ? WHERE id = ?', title, description, cost, input.active === false ? 0 : 1, now, id)
        : stmt(db, 'INSERT INTO perks (id, title, description, cost, active, created_at, updated_at) VALUES (?,?,?,?,?,?,?)', id, title, description, cost, input.active === false ? 0 : 1, now, now)
    ]);
    return perkJson(await first(db, 'SELECT * FROM perks WHERE id = ?', id));
  }
  if (input.action === 'decide') {
    const r = await first(db, 'SELECT * FROM perk_requests WHERE id = ?', input.id);
    if (!r) notFound('신청을 찾을 수 없어요.');
    if (r.status !== 'pending') fail('이미 처리된 신청이에요.', '55000');
    if (Number(input.version) !== r.version) conflict();
    const approve = input.approve === true;
    const reason = text(input.reason, 200, { label: '사유' });
    if (!approve && !reason) fail('반려 사유를 적어 주세요.', '22023');
    const now = nowIso();
    await commit(db, [guard(db, 'perk_requests', r.id, r.version),
      stmt(db, 'UPDATE perk_requests SET status = ?, decided_by = ?, decided_at = ?, reason = ?, version = version + 1 WHERE id = ?', approve ? 'approved' : 'rejected', ctx.me, now, reason, r.id)]);
    notifyLater(ctx, { to: [r.member_id], kind: 'approval', message: { title: approve ? L('혜택 신청이 승인됐어요', 'Your perk request was approved') : L('혜택 신청이 반려됐어요', 'Your perk request was declined'), body: approve ? r.title : `${r.title} · ${reason}`, url: '/app/#perks', tag: `perk-${r.id}` } });
    return requestJson({ ...r, status: approve ? 'approved' : 'rejected', decided_by: ctx.me, decided_at: now, reason, version: r.version + 1 });
  }
  fail('지원하지 않는 작업이에요.', '22023');
}
