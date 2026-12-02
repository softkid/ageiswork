// Workspace snapshot, directory (members / parts), settings, milestones, sign-up approval, export.
import {
  all, first, stmt, parse, nowIso, uuid, text, optDate, oneOf, int, bool, isDate, monday, seoulDate,
  fail, denied, conflict, notFound, guard, guardNew, commit
} from '../lib.js';
import { memberJson, requireManager } from '../context.js';
import { loadRecords, decorate, TASK, SOURCE_KINDS } from './records.js';

async function settingsRow(db) {
  return first(db, 'SELECT * FROM workspace WHERE id = ?', 'main');
}

const partJson = (p) => ({ id: p.id, name: p.name, version: p.version });

export async function gs_snapshot(ctx, { week_start }) {
  const week = isDate(week_start) ? monday(week_start) : monday(seoulDate());
  const prev = new Date(Date.parse(week + 'T12:00:00Z') - 7 * 864e5).toISOString().slice(0, 10);
  const [ws, people, parts, records] = await Promise.all([
    settingsRow(ctx.db),
    all(ctx.db, 'SELECT * FROM members ORDER BY active DESC, created_at'),
    all(ctx.db, 'SELECT * FROM parts WHERE active = 1 ORDER BY sort_order, name'),
    loadRecords(ctx.db)
  ]);
  const byId = new Map(records.map((r) => [r.id, r]));
  const live = records.filter((r) => !r.deletedAt);
  const items = decorate(live.filter((r) => r.week === week || r.week === prev), byId);
  return {
    viewer: { id: ctx.me, name: ctx.member.name, role: ctx.role, manager: ctx.manager },
    settings: { title: ws.title, brand: ws.brand, members_confirm_decisions: Boolean(ws.members_confirm_decisions), version: ws.version },
    people: people.map((p) => {
      const j = memberJson(p);
      if (!ctx.manager && p.id !== ctx.me) j.email = '';
      return j;
    }),
    parts: parts.map(partJson),
    items,
    refs: live.filter((r) => SOURCE_KINDS.includes(r.kind)).map((r) => ({ id: r.id, week: r.week, kind: r.kind, title: r.title })),
    taskRefs: live.filter((r) => r.kind === TASK).map((r) => ({ id: r.id, week: r.week, title: r.title })),
    archived: decorate(records.filter((r) => r.deletedAt), byId)
  };
}

export async function gs_project_snapshot(ctx) {
  const [records, milestones, history] = await Promise.all([
    loadRecords(ctx.db),
    all(ctx.db, 'SELECT * FROM milestones ORDER BY round_no'),
    ctx.manager ? all(ctx.db, 'SELECT * FROM milestone_history ORDER BY id DESC') : Promise.resolve([])
  ]);
  const byId = new Map(records.map((r) => [r.id, r]));
  const live = decorate(records.filter((r) => !r.deletedAt), byId);
  return {
    milestones: milestones.map(milestoneJson),
    tasks: live.filter((r) => r.kind === TASK),
    records: live.filter((r) => r.kind !== TASK),
    archived: decorate(records.filter((r) => r.deletedAt), byId).sort((a, b) => b.deletedAt.localeCompare(a.deletedAt)),
    milestoneHistory: history.map((h) => ({ milestone_id: h.milestone_id, actor: h.actor, happened_at: h.happened_at, before: parse(h.before), after: parse(h.after) }))
  };
}

const milestoneJson = (m) => ({
  id: m.id, round_no: m.round_no, title: m.title, due_on: m.due_on, completed_on: m.completed_on,
  outcome: m.outcome, goal: m.goal, version: m.version
});

export async function gs_milestone_save(ctx, { input = {} }) {
  requireManager(ctx);
  const prior = input.id ? await first(ctx.db, 'SELECT * FROM milestones WHERE id = ?', input.id) : null;
  if (input.id && !prior) notFound('마일스톤을 찾을 수 없어요.');
  if (prior && Number(input.version) !== prior.version) conflict();
  const round_no = prior ? prior.round_no : int(input.round_no, { min: 1, max: 99, label: '차수' });
  if (!prior && await first(ctx.db, 'SELECT id FROM milestones WHERE round_no = ?', round_no)) fail('이미 등록된 차수예요.', '23505');
  const completed_on = optDate(input.completed_on, '실제 완료일');
  if (completed_on && completed_on > seoulDate()) fail('실제 완료일은 오늘 이전이어야 해요.', '22007');
  const next = {
    round_no,
    title: text(input.title, 160, { required: true, label: '제목' }),
    due_on: optDate(input.due_on, '마감일') || fail('마감일을 입력해 주세요.', '22007'),
    completed_on,
    outcome: oneOf(input.outcome || 'pending', ['pending', 'met', 'not_met'], '목표 달성 여부'),
    goal: text(input.goal, 4000, { label: '상세 목표' })
  };
  const now = nowIso();
  const id = prior?.id || uuid();
  const version = prior ? prior.version + 1 : 1;
  await commit(ctx.db, [
    prior ? guard(ctx.db, 'milestones', id, prior.version) : guardNew(ctx.db, 'milestones', id),
    prior
      ? stmt(ctx.db, 'UPDATE milestones SET title=?, due_on=?, completed_on=?, outcome=?, goal=?, version=?, updated_at=? WHERE id=?',
        next.title, next.due_on, next.completed_on, next.outcome, next.goal, version, now, id)
      : stmt(ctx.db, 'INSERT INTO milestones (id, round_no, title, due_on, completed_on, outcome, goal, version, created_at, updated_at) VALUES (?,?,?,?,?,?,?,1,?,?)',
        id, round_no, next.title, next.due_on, next.completed_on, next.outcome, next.goal, now, now),
    stmt(ctx.db, 'INSERT INTO milestone_history (milestone_id, actor, happened_at, before, after) VALUES (?,?,?,?,?)',
      id, ctx.me, now, prior ? JSON.stringify(milestoneJson(prior)) : null, JSON.stringify(next))
  ]);
  return { id, version, ...next };
}

export async function gs_save_directory(ctx, { input = {} }) {
  requireManager(ctx);
  const now = nowIso();
  if (input.kind === 'parts') {
    const prior = input.id ? await first(ctx.db, 'SELECT * FROM parts WHERE id = ?', input.id) : null;
    if (input.id && !prior) notFound('파트를 찾을 수 없어요.');
    if (prior && Number(input.version) !== prior.version) conflict();
    const name = text(input.name, 80, { required: true, label: '이름' });
    const dup = await first(ctx.db, 'SELECT id FROM parts WHERE name = ? AND id <> ?', name, prior?.id || '');
    if (dup) fail('같은 이름의 파트가 있어요.', '23505');
    if (prior) {
      await commit(ctx.db, [guard(ctx.db, 'parts', prior.id, prior.version),
        stmt(ctx.db, 'UPDATE parts SET name = ?, version = version + 1, updated_at = ? WHERE id = ?', name, now, prior.id)]);
      return { id: prior.id };
    }
    const id = uuid();
    const order = await first(ctx.db, 'SELECT COALESCE(MAX(sort_order), -1) + 1 AS n FROM parts');
    await commit(ctx.db, [stmt(ctx.db, 'INSERT INTO parts (id, name, sort_order, created_at, updated_at) VALUES (?,?,?,?,?)', id, name, order.n, now, now)]);
    return { id };
  }
  if (input.kind !== 'people') fail('지원하지 않는 항목이에요.', '22023');
  const prior = input.id ? await first(ctx.db, 'SELECT * FROM members WHERE id = ?', input.id) : null;
  if (input.id && !prior) notFound('팀원을 찾을 수 없어요.');
  if (prior && Number(input.version) !== prior.version) conflict();
  if (prior && !ctx.owner && prior.access_role !== 'member') denied('소유자만 관리자 정보를 수정할 수 있어요.');
  const isOwnerRow = prior?.access_role === 'owner';
  const email = isOwnerRow ? prior.email : text(input.email, 254, { label: '이메일' }).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('이메일 주소를 확인해 주세요.', '22023');
  if (email) {
    const dup = await first(ctx.db, 'SELECT id FROM members WHERE email = ? AND id <> ?', email, prior?.id || '');
    if (dup) fail('같은 이메일의 팀원이 있어요.', '23505');
  }
  let access_role = isOwnerRow ? 'owner' : prior?.access_role || 'member';
  if (ctx.owner && !isOwnerRow && input.access_role) access_role = oneOf(input.access_role, ['member', 'admin'], '사이트 권한');
  const active = isOwnerRow ? 1 : bool(input.active) ? 1 : 0;
  if (prior?.id === ctx.me && !active) fail('자기 자신을 비활성화할 수 없어요.', '22023');
  const list = (v) => JSON.stringify((Array.isArray(v) ? v : []).map((x) => text(x, 60)).filter(Boolean).slice(0, 20));
  const row = {
    name: text(input.name, 80, { required: true, label: '이름' }),
    email: email || null,
    position: text(input.position, 100, { label: '직책' }),
    operations: list(input.operations),
    development: list(input.development)
  };
  if (prior) {
    await commit(ctx.db, [guard(ctx.db, 'members', prior.id, prior.version),
      stmt(ctx.db, `UPDATE members SET name=?, email=?, position=?, operations=?, development=?, access_role=?, active=?, version = version + 1, updated_at=? WHERE id=?`,
        row.name, row.email, row.position, row.operations, row.development, access_role, active, now, prior.id)]);
    return { id: prior.id };
  }
  const id = uuid();
  await commit(ctx.db, [stmt(ctx.db, `INSERT INTO members (id, email, name, position, operations, development, access_role, active, created_at, updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?)`, id, row.email, row.name, row.position, row.operations, row.development, access_role, active, now, now)]);
  return { id };
}

export async function gs_save_settings(ctx, { input = {} }) {
  requireManager(ctx);
  await commit(ctx.db, [stmt(ctx.db, 'UPDATE workspace SET title = ?, brand = ?, members_confirm_decisions = ?, version = version + 1, updated_at = ? WHERE id = ?',
    text(input.title, 80, { required: true, label: '프로젝트 이름' }), text(input.brand, 60, { required: true, label: '팀 이름' }),
    bool(input.members_confirm_decisions) ? 1 : 0, nowIso(), 'main')]);
  return {};
}

export async function gs_signup_queue(ctx) {
  requireManager(ctx);
  const rows = await all(ctx.db, `SELECT u.id, u.email, u.email_confirmed_at, u.signup_status, u.created_at, m.active AS member_active
    FROM auth_users u LEFT JOIN members m ON m.auth_user_id = u.id ORDER BY u.created_at DESC`);
  const rank = { pending: 0, rejected: 1, active: 2 };
  return rows.map((r) => ({
    id: r.id,
    email: r.email,
    confirmed: Boolean(r.email_confirmed_at),
    status: r.member_active != null ? 'active' : r.signup_status === 'active' ? 'pending' : r.signup_status,
    created_at: r.created_at
  })).sort((a, b) => rank[a.status] - rank[b.status]);
}

export async function gs_signup_decide(ctx, { input = {} }) {
  requireManager(ctx);
  const user = await first(ctx.db, 'SELECT * FROM auth_users WHERE id = ?', input.user_id);
  if (!user) notFound('가입 요청을 찾을 수 없어요.');
  const linked = await first(ctx.db, 'SELECT id FROM members WHERE auth_user_id = ?', user.id);
  if (linked) fail('이미 팀원 자리에 연결된 계정이에요.', '23505');
  const now = nowIso();
  if (input.decision === 'reject') {
    await commit(ctx.db, [stmt(ctx.db, "UPDATE auth_users SET signup_status = 'rejected', updated_at = ? WHERE id = ?", now, user.id)]);
    return {};
  }
  if (input.decision !== 'approve') fail('처리 방법을 선택해 주세요.', '22023');
  if (!user.email_confirmed_at) fail('이메일 인증이 끝난 뒤 승인할 수 있어요.', '55000');
  const slot = await first(ctx.db, 'SELECT * FROM members WHERE id = ?', input.slot);
  if (!slot || slot.access_role !== 'member' || slot.active || slot.auth_user_id) fail('연결할 수 있는 팀원 자리가 아니에요.', '22023');
  if (slot.email && slot.email.toLowerCase() !== user.email.toLowerCase()) fail('팀원 자리의 이메일과 가입 이메일이 달라요.', '22023');
  if (Number(input.version) !== slot.version) conflict();
  await commit(ctx.db, [
    guard(ctx.db, 'members', slot.id, slot.version),
    stmt(ctx.db, 'UPDATE members SET auth_user_id = ?, email = ?, active = 1, version = version + 1, updated_at = ? WHERE id = ?', user.id, user.email, now, slot.id),
    stmt(ctx.db, "UPDATE auth_users SET signup_status = 'active', updated_at = ? WHERE id = ?", now, user.id)
  ]);
  return {};
}

export async function gs_export(ctx) {
  requireManager(ctx);
  const db = ctx.db;
  const q = (sql) => all(db, sql);
  const [workspace, members, parts, records, history, milestones, milestoneHistory, scrumEntries, scrumShared, scrumSettings, scrumHistory,
    finSettings, finRoles, rounds, purchases, subscriptions, receipts, events, purge] = await Promise.all([
    q('SELECT * FROM workspace'), q('SELECT * FROM members'), q('SELECT * FROM parts'), loadRecords(db),
    q('SELECT * FROM record_history ORDER BY id'), q('SELECT * FROM milestones'), q('SELECT * FROM milestone_history ORDER BY id'),
    q('SELECT * FROM scrum_entries'), q('SELECT * FROM scrum_shared'), q('SELECT * FROM scrum_settings'), q('SELECT * FROM scrum_history ORDER BY id'),
    q('SELECT * FROM finance_settings'), q('SELECT * FROM finance_roles'), q('SELECT * FROM finance_rounds'),
    q('SELECT * FROM finance_purchases'), q('SELECT * FROM finance_subscriptions'),
    q('SELECT * FROM finance_receipts WHERE committed_at IS NOT NULL'), q('SELECT * FROM finance_events ORDER BY id'), q('SELECT * FROM finance_purge_log ORDER BY id')
  ]);
  const unpack = (rows, key) => rows.map((r) => ({ ...r, [key]: parse(r[key]) }));
  return {
    exported_at: nowIso(),
    format: 'gentle-six-d1/1',
    workspace: workspace[0],
    members: members.map(memberJson),
    parts,
    records,
    record_history: unpack(history, 'before_payload'),
    milestones,
    milestone_history: milestoneHistory.map((h) => ({ ...h, before: parse(h.before), after: parse(h.after) })),
    scrum: {
      entries: scrumEntries.map((e) => ({ ...e, content: parse(e.content), profile: parse(e.profile) })),
      shared: scrumShared,
      settings: scrumSettings[0],
      history: scrumHistory.map((h) => ({ ...h, before: parse(h.before), after: parse(h.after) }))
    },
    finance: {
      settings: { ...finSettings[0], allocations: parse(finSettings[0]?.allocations, {}) },
      roles: finRoles,
      rounds,
      purchases: purchases.map((p) => ({ ...parse(p.data, {}), id: p.id, status: p.status, version: p.version, created_at: p.created_at })),
      subscriptions: subscriptions.map((s) => ({ ...parse(s.data, {}), id: s.id, version: s.version })),
      receipts,
      events: unpack(events, 'detail'),
      purge_log: unpack(purge, 'detail')
    }
  };
}
