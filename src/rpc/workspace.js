// Workspace snapshot, directory (members / parts), settings, milestones, sign-up approval, export.
import {
  all, first, stmt, parse, ids, nowIso, uuid, text, optDate, oneOf, int, bool, isDate, monday, seoulDate,
  fail, denied, conflict, notFound, guard, guardNew, commit
} from '../lib.js';
import { memberJson, requireManager } from '../context.js';
import { aiEnabled } from './ai.js';
import { notifyLater, L } from '../push.js';
import { milestoneMembers } from './reflection.js';
import { defaultKinds, SUGGESTION_KINDS } from './suggestions.js';
import { activeGoals } from './goals.js';
import { loadRecords, decorate, TASK, SOURCE_KINDS, EVIDENCE_POLICIES } from './records.js';

async function settingsRow(db) {
  return first(db, 'SELECT * FROM workspace WHERE id = ?', 'main');
}

const partJson = (p) => ({ id: p.id, name: p.name, version: p.version });
// Team-type presets (PRD-v3 F6): startup / game·content / general.
export const PRESETS = ['startup', 'game', 'general'];
const presetOf = (ws) => PRESETS.includes(ws?.preset) ? ws.preset : 'game';
// UI templates (PRD-v3 F16). Keep in sync with web/src/40-themes.js.
export const THEMES = ['business', 'slate', 'fresh', 'paper', 'rose', 'contrast'];
const themeOf = (v, fallback = 'rose') => THEMES.includes(v) ? v : fallback;

// viewer · settings · people · parts — shared by gs_snapshot and gs_home.
export async function workspaceHeader(ctx) {
  const [ws, people, parts, goals] = await Promise.all([
    settingsRow(ctx.db),
    all(ctx.db, 'SELECT * FROM members ORDER BY active DESC, created_at'),
    all(ctx.db, 'SELECT * FROM parts WHERE active = 1 ORDER BY sort_order, name'),
    activeGoals(ctx.db)
  ]);
  return {
    viewer: { id: ctx.me, name: ctx.member.name, role: ctx.role, manager: ctx.manager, lead_parts: ctx.leadParts || [], ai_muted: parse(ctx.member.ai_muted, []) },
    settings: {
      title: ws.title, brand: ws.brand, members_confirm_decisions: Boolean(ws.members_confirm_decisions),
      evidence_policy: ws.evidence_policy || 'strict', setup_done: Boolean(ws.setup_at), ai_enabled: aiEnabled(ctx.env, ws.ai_provider),
      ai_kinds: { ...defaultKinds(), ...parse(ws.ai_kinds, {}) }, ai_provider: ws.ai_provider || 'auto', preset: presetOf(ws),
      theme: themeOf(ws.theme), member_theme: THEMES.includes(ws.member_theme) ? ws.member_theme : '', theme_personal: ws.theme_personal !== 0, version: ws.version
    },
    people: people.map((p) => {
      const j = memberJson(p);
      if (!ctx.manager && p.id !== ctx.me) j.email = '';
      return j;
    }),
    parts: parts.map(partJson),
    // Squad goals (PRD-v3 F8) for the task editor's goal picker.
    goals
  };
}

export async function gs_snapshot(ctx, { week_start }) {
  const week = isDate(week_start) ? monday(week_start) : monday(seoulDate());
  const prev = new Date(Date.parse(week + 'T12:00:00Z') - 7 * 864e5).toISOString().slice(0, 10);
  const [header, records] = await Promise.all([workspaceHeader(ctx), loadRecords(ctx.db)]);
  const byId = new Map(records.map((r) => [r.id, r]));
  const live = records.filter((r) => !r.deletedAt);
  const items = decorate(live.filter((r) => r.week === week || r.week === prev), byId);
  return {
    ...header,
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

export const milestoneJson = (m) => ({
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
  // v5 F4: a milestone just met → members with tasks in it are asked to save what they solved.
  if (next.outcome === 'met' && prior?.outcome !== 'met') {
    const to = await milestoneMembers(ctx.db, id);
    notifyLater(ctx, { to, kind: 'reflection', message: { title: L(`마일스톤 "${next.title}" 달성!`, `Milestone "${next.title}" met!`),
      body: L('내가 해결한 일을 기록으로 남겨 두세요. 내 기록에서 초안을 만들 수 있어요.', 'Save what you solved — draft it from your records in My record.'), url: '/app/#myrecord', tag: `case-${id}` } });
  }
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
    development: list(input.development),
    // F5: parts this person leads (kept as they are when not sent).
    lead_parts: Array.isArray(input.lead_parts)
      ? JSON.stringify(ids(input.lead_parts, new Set((await all(ctx.db, 'SELECT id FROM parts WHERE active = 1')).map((p) => p.id))))
      : prior?.lead_parts || '[]'
  };
  if (prior) {
    await commit(ctx.db, [guard(ctx.db, 'members', prior.id, prior.version),
      stmt(ctx.db, `UPDATE members SET name=?, email=?, position=?, operations=?, development=?, lead_parts=?, access_role=?, active=?, version = version + 1, updated_at=? WHERE id=?`,
        row.name, row.email, row.position, row.operations, row.development, row.lead_parts, access_role, active, now, prior.id)]);
    return { id: prior.id };
  }
  const id = uuid();
  await commit(ctx.db, [stmt(ctx.db, `INSERT INTO members (id, email, name, position, operations, development, lead_parts, access_role, active, created_at, updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)`, id, row.email, row.name, row.position, row.operations, row.development, row.lead_parts, access_role, active, now, now)]);
  return { id };
}

export async function gs_save_settings(ctx, { input = {} }) {
  requireManager(ctx);
  const ws = await settingsRow(ctx.db);
  const policy = input.evidence_policy == null || input.evidence_policy === ''
    ? ws.evidence_policy
    : oneOf(input.evidence_policy, EVIDENCE_POLICIES, '근거 정책');
  // AI 제안함 switches (PRD-v3 F3) — kept as they are when not sent.
  const kinds = input.ai_kinds && typeof input.ai_kinds === 'object'
    ? JSON.stringify(Object.fromEntries(SUGGESTION_KINDS.map((k) => [k, input.ai_kinds[k] !== false])))
    : ws.ai_kinds;
  const provider = input.ai_provider == null || input.ai_provider === '' ? ws.ai_provider : oneOf(input.ai_provider, ['auto', 'workers'], 'AI 사용 범위');
  const preset = input.preset == null || input.preset === '' ? presetOf(ws) : oneOf(input.preset, PRESETS, '팀 유형');
  await commit(ctx.db, [stmt(ctx.db, 'UPDATE workspace SET title = ?, brand = ?, members_confirm_decisions = ?, evidence_policy = ?, ai_kinds = ?, ai_provider = ?, preset = ?, version = version + 1, updated_at = ? WHERE id = ?',
    text(input.title, 80, { required: true, label: '프로젝트 이름' }), text(input.brand, 60, { required: true, label: '팀 이름' }),
    bool(input.members_confirm_decisions) ? 1 : 0, policy, kinds, provider, preset, nowIso(), 'main')]);
  return {};
}

// UI templates: admin console, member pages ('' = same as the console), members' own choice.
export async function gs_save_theme(ctx, { input = {} }) {
  requireManager(ctx);
  const ws = await settingsRow(ctx.db);
  if (input.version != null && Number(input.version) !== ws.version) conflict();
  const theme = oneOf(input.theme, THEMES, '관리자 화면 템플릿');
  const member = input.member_theme == null || input.member_theme === '' ? '' : oneOf(input.member_theme, THEMES, '팀원 화면 템플릿');
  await commit(ctx.db, [
    guard(ctx.db, 'workspace', 'main', ws.version),
    stmt(ctx.db, 'UPDATE workspace SET theme = ?, member_theme = ?, theme_personal = ?, version = version + 1, updated_at = ? WHERE id = ?',
      theme, member, input.personal === false ? 0 : 1, nowIso(), 'main')
  ]);
  return { theme, member_theme: member, theme_personal: input.personal !== false, version: ws.version + 1 };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// First-run setup wizard (PRD F1): owner only, once, before the workspace is used.
// Applies the team-type preset, project / team names, the owner profile, parts, invited member slots,
// rules and the milestone template in one transaction.
export async function gs_workspace_setup(ctx, { input = {} }) {
  if (!ctx.owner) denied('소유자만 워크스페이스를 설정할 수 있어요.');
  const ws = await settingsRow(ctx.db);
  if (ws.setup_at) fail('이미 설정을 마친 워크스페이스예요. 팀·파트 설정에서 변경해 주세요.', '55000');

  const title = text(input.title, 80, { required: true, label: '프로젝트 이름' });
  const brand = text(input.brand, 60, { required: true, label: '팀 이름' });
  const ownerName = text(input.owner_name, 80, { required: true, label: '내 이름' });
  const ownerPosition = text(input.owner_position, 100, { label: '내 직책' });
  const policy = oneOf(input.evidence_policy || 'important', EVIDENCE_POLICIES, '근거 정책');

  const partNames = (Array.isArray(input.parts) ? input.parts : []).map((p) => text(p, 40, { label: '파트 이름' })).filter(Boolean);
  if (!partNames.length || partNames.length > 20) fail('업무 파트를 1~20개 입력해 주세요.', '22023');
  if (new Set(partNames).size !== partNames.length) fail('같은 이름의 파트가 있어요.', '23505');

  const rawMembers = Array.isArray(input.members) ? input.members : [];
  if (rawMembers.length > 30) fail('팀원은 한 번에 30명까지 초대할 수 있어요.', '22023');
  const ownerEmail = (ctx.member.email || '').toLowerCase();
  const seen = new Set([ownerEmail]);
  const members = rawMembers.map((m, i) => {
    const name = text(m?.name, 80, { label: `${i + 1}번째 팀원 이름` });
    const email = text(m?.email, 254, { label: `${i + 1}번째 팀원 이메일` }).toLowerCase();
    const position = text(m?.position, 100, { label: `${i + 1}번째 팀원 직책` });
    if (!name && !email) return null;
    if (!name) fail(`${i + 1}번째 팀원의 이름을 입력해 주세요.`, '22023');
    if (email && !EMAIL_RE.test(email)) fail(`${name}의 이메일 주소를 확인해 주세요.`, '22023');
    if (email && seen.has(email)) fail(`${email} 이메일이 중복됐어요.`, '23505');
    if (email) seen.add(email);
    return { name, email: email || null, position };
  }).filter(Boolean);
  if (members.length) {
    const existing = await all(ctx.db, 'SELECT email FROM members WHERE email IS NOT NULL');
    const taken = new Set(existing.map((r) => r.email.toLowerCase()));
    const dup = members.find((m) => m.email && taken.has(m.email));
    if (dup) fail(`${dup.email} 이메일의 팀원이 이미 있어요.`, '23505');
  }

  const preset = oneOf(input.preset || 'game', PRESETS, '팀 유형');
  const theme = themeOf(input.theme, 'business');
  // Milestone template (F6): `milestones` (list) or the V2 single `milestone`; blank rows are skipped.
  const rawMs = Array.isArray(input.milestones) ? input.milestones : input.milestone ? [input.milestone] : [];
  if (rawMs.length > 12) fail('마일스톤은 처음에 12개까지 만들 수 있어요.', '22023');
  const milestones = rawMs.filter((ms) => ms && (String(ms.title || '').trim() || ms.due_on)).map((ms, i) => ({
    title: text(ms.title, 160, { required: true, label: `${i + 1}번째 마일스톤 제목` }),
    due_on: optDate(ms.due_on, '마일스톤 마감일') || fail(`'${String(ms.title).trim()}' 마일스톤의 마감일을 입력해 주세요.`, '22007')
  }));

  const now = nowIso();
  const db = ctx.db;
  const oldParts = await all(db, 'SELECT id, name FROM parts');
  const usedRows = await all(db, `SELECT json_extract(data, '$.part') AS part FROM records
    UNION SELECT json_extract(data, '$.part_id') FROM finance_purchases`);
  const used = new Set(usedRows.map((r) => r.part).filter(Boolean));
  const byName = new Map(oldParts.map((p) => [p.name, p]));
  const statements = [
    // Guard: setup runs once even if two requests race.
    stmt(db, "SELECT CASE WHEN EXISTS (SELECT 1 FROM workspace WHERE id = 'main' AND setup_at IS NULL) THEN 1 ELSE json('version_conflict') END")
  ];
  for (const p of oldParts) {
    if (partNames.includes(p.name)) continue;
    statements.push(used.has(p.id)
      ? stmt(db, 'UPDATE parts SET active = 0, name = ?, version = version + 1, updated_at = ? WHERE id = ?', `${p.name} (이전)`.slice(0, 80), now, p.id)
      : stmt(db, 'DELETE FROM parts WHERE id = ?', p.id));
  }
  partNames.forEach((name, order) => {
    const prior = byName.get(name);
    statements.push(prior
      ? stmt(db, 'UPDATE parts SET active = 1, sort_order = ?, version = version + 1, updated_at = ? WHERE id = ?', order, now, prior.id)
      : stmt(db, 'INSERT INTO parts (id, name, sort_order, created_at, updated_at) VALUES (?,?,?,?,?)', uuid(), name, order, now, now));
  });
  statements.push(stmt(db, 'UPDATE members SET name = ?, position = ?, version = version + 1, updated_at = ? WHERE id = ?', ownerName, ownerPosition, now, ctx.me));
  for (const m of members) {
    // A slot with an e-mail is active, so signing up with that address links automatically.
    statements.push(stmt(db, `INSERT INTO members (id, email, name, position, access_role, active, created_at, updated_at)
      VALUES (?,?,?,?, 'member', ?, ?, ?)`, uuid(), m.email, m.name, m.position, m.email ? 1 : 0, now, now));
  }
  if (milestones.length) {
    const round = await first(db, 'SELECT COALESCE(MAX(round_no), 0) AS n FROM milestones');
    milestones.forEach((milestone, i) => {
      const id = uuid();
      const after = { round_no: round.n + i + 1, title: milestone.title, due_on: milestone.due_on, completed_on: null, outcome: 'pending', goal: '' };
      statements.push(
        stmt(db, 'INSERT INTO milestones (id, round_no, title, due_on, goal, created_at, updated_at) VALUES (?,?,?,?,?,?,?)', id, after.round_no, milestone.title, milestone.due_on, '', now, now),
        stmt(db, 'INSERT INTO milestone_history (milestone_id, actor, happened_at, before, after) VALUES (?,?,?,?,?)', id, ctx.me, now, null, JSON.stringify(after))
      );
    });
  }
  statements.push(stmt(db, `UPDATE workspace SET title = ?, brand = ?, members_confirm_decisions = ?, evidence_policy = ?, preset = ?, theme = ?, setup_at = ?,
    version = version + 1, updated_at = ? WHERE id = 'main'`, title, brand, bool(input.members_confirm_decisions) ? 1 : 0, policy, preset, theme, now, now));
  await commit(db, statements);
  return { title, brand, preset, parts: partNames.length, members: members.length, milestone: milestones.length > 0, milestones: milestones.length };
}

// Sign-up approval queue: only the original team (D1) has one. Workspaces in their own
// database invite people by e-mail (team directory) instead.
export async function gs_signup_queue(ctx) {
  requireManager(ctx);
  if (ctx.env.WORKSPACE_ID) return [];
  const rows = await all(ctx.db, `SELECT u.id, u.email, u.email_confirmed_at, u.signup_status, u.created_at, m.active AS member_active
    FROM auth_users u LEFT JOIN members m ON m.auth_user_id = u.id WHERE u.signup_workspace = 'main' OR m.id IS NOT NULL ORDER BY u.created_at DESC`);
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
  if (ctx.env.WORKSPACE_ID) fail('이 워크스페이스는 팀 설정에서 이메일로 팀원을 초대해요.', '55000');
  const user = await first(ctx.db, "SELECT * FROM auth_users WHERE id = ? AND signup_workspace = 'main'", input.user_id);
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
    finSettings, finRoles, rounds, purchases, subscriptions, receipts, events, purge, goalRows, kudosRows, awardRows, rewardRows, roundRows, perkRows, perkRequestRows] = await Promise.all([
    q('SELECT * FROM workspace'), q('SELECT * FROM members'), q('SELECT * FROM parts'), loadRecords(db),
    q('SELECT * FROM record_history ORDER BY id'), q('SELECT * FROM milestones'), q('SELECT * FROM milestone_history ORDER BY id'),
    q('SELECT * FROM scrum_entries'), q('SELECT * FROM scrum_shared'), q('SELECT * FROM scrum_settings'), q('SELECT * FROM scrum_history ORDER BY id'),
    q('SELECT * FROM finance_settings'), q('SELECT * FROM finance_roles'), q('SELECT * FROM finance_rounds'),
    q('SELECT * FROM finance_purchases'), q('SELECT * FROM finance_subscriptions'),
    q('SELECT * FROM finance_receipts WHERE committed_at IS NOT NULL'), q('SELECT * FROM finance_events ORDER BY id'), q('SELECT * FROM finance_purge_log ORDER BY id'),
    q('SELECT * FROM goals'), q('SELECT * FROM kudos'), q('SELECT * FROM badge_awards'),
    q('SELECT * FROM reward_settings'), q('SELECT * FROM contribution_rounds'),
    q('SELECT * FROM perks'), q('SELECT * FROM perk_requests')
  ]);
  const unpack = (rows, key) => rows.map((r) => ({ ...r, [key]: parse(r[key]) }));
  return {
    exported_at: nowIso(),
    format: 'ageiswork-d1/2',
    workspace: workspace[0],
    members: members.map(memberJson),
    parts,
    records,
    record_history: unpack(history, 'before_payload'),
    milestones,
    goals: unpack(goalRows, 'metrics'),
    recognition: { kudos: kudosRows, badge_awards: unpack(awardRows, 'evidence') },
    rewards: { settings: rewardRows[0] ? { ...rewardRows[0], weights: parse(rewardRows[0].weights, {}) } : null, rounds: roundRows.map((r) => ({ ...r, rows: parse(r.rows, []), money: parse(r.money, {}) })) },
    perks: { catalogue: perkRows, requests: perkRequestRows },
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
