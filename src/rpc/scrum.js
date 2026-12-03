// Daily scrum (morning / evening cards, shared agenda & issues, settings, history).
import { all, first, stmt, parse, nowIso, uuid, text, url, oneOf, isDate, bool, fail, denied, conflict, notFound, guard, guardNew, commit } from '../lib.js';
import { requireManager } from '../context.js';

const OUTCOMES = ['unrated', 'met', 'partial', 'missed'];

const entryJson = (e) => ({
  id: e.id, day: e.day, member_id: e.member_id, phase: e.phase, status: e.status,
  content: parse(e.content, {}), profile: parse(e.profile, {}), version: e.version,
  created_by: e.created_by, created_at: e.created_at, updated_by: e.updated_by, updated_at: e.updated_at
});
const sharedJson = (s) => ({
  id: s.id, day: s.day, kind: s.kind, title: s.title, note: s.note, url: s.url, task_id: s.task_id || '',
  resolved: Boolean(s.resolved), version: s.version, created_by: s.created_by, created_at: s.created_at,
  updated_by: s.updated_by, updated_at: s.updated_at, deleted_at: s.deleted_at
});
const settingsJson = (s) => ({
  guidance: s.guidance, morning_start: s.morning_start, morning_end: s.morning_end,
  evening_start: s.evening_start, evening_end: s.evening_end, version: s.version
});

export async function gs_scrum_snapshot(ctx) {
  const [entries, shared, settings] = await Promise.all([
    all(ctx.db, 'SELECT * FROM scrum_entries ORDER BY day DESC, phase'),
    all(ctx.db, 'SELECT * FROM scrum_shared ORDER BY day DESC, created_at'),
    first(ctx.db, 'SELECT * FROM scrum_settings WHERE id = ?', 'main')
  ]);
  return {
    records: entries.map(entryJson),
    shared: shared.filter((s) => !s.deleted_at).map(sharedJson),
    archived: shared.filter((s) => s.deleted_at).map(sharedJson),
    settings: settingsJson(settings)
  };
}

function cleanGoals(list, taskIds) {
  if (!Array.isArray(list)) return [];
  if (list.length > 30) fail('목표는 30개까지 작성할 수 있어요.', '22023');
  return list.map((g) => {
    const checklist = Array.isArray(g?.checklist) ? g.checklist : [];
    if (checklist.length > 20) fail('체크리스트는 목표당 20개까지 작성할 수 있어요.', '22023');
    const goal = {
      id: typeof g?.id === 'string' && g.id.length <= 64 ? g.id : uuid(),
      text: text(g?.text, 400, { required: true, label: '목표 내용' }),
      schedule: text(g?.schedule, 400, { label: '예상 일정' }),
      taskId: g?.taskId && taskIds.has(g.taskId) ? g.taskId : '',
      checklist: checklist.map((c) => ({ text: text(c?.text, 240, { required: true, label: '체크리스트' }), done: Boolean(c?.done) }))
    };
    if (typeof g?.origin === 'string' && g.origin.length <= 140) goal.origin = g.origin;
    return goal;
  });
}

const history = (db, topic, entity, actor, version, before, after) =>
  stmt(db, 'INSERT INTO scrum_history (topic, entity, actor, changed_at, version, before, after) VALUES (?,?,?,?,?,?,?)',
    topic, entity, actor, nowIso(), version, before == null ? null : JSON.stringify(before), after == null ? null : JSON.stringify(after));

export async function gs_daily_scrum_save(ctx, { input = {} }) {
  const day = isDate(input.day) ? input.day : fail('스크럼 날짜를 확인해 주세요.', '22007');
  const phase = oneOf(input.phase, ['morning', 'evening'], '스크럼 구분');
  const memberId = String(input.member_id || '');
  if (!ctx.manager && memberId !== ctx.me) denied('본인 스크럼만 작성할 수 있어요.');
  const person = await first(ctx.db, 'SELECT * FROM members WHERE id = ?', memberId);
  if (!person) notFound('팀원을 찾을 수 없어요.');
  const prior = await first(ctx.db, 'SELECT * FROM scrum_entries WHERE day = ? AND member_id = ? AND phase = ?', day, memberId, phase);
  if (!prior && !person.active) fail('비활성 팀원의 스크럼은 새로 작성할 수 없어요.', '55000');
  if (Number(input.version || 0) !== (prior?.version || 0)) conflict();
  const tasks = await all(ctx.db, "SELECT id FROM records WHERE kind = '태스크'");
  const taskIds = new Set(tasks.map((t) => t.id));
  const raw = input.content || {};
  let content;
  if (phase === 'morning') {
    content = { goals: cleanGoals(raw.goals, taskIds) };
  } else {
    const morning = await first(ctx.db, "SELECT content FROM scrum_entries WHERE day = ? AND member_id = ? AND phase = 'morning'", day, memberId);
    const goals = new Map((parse(morning?.content, {}).goals || []).map((g) => [g.id, g]));
    const previous = new Map((parse(prior?.content, {}).results || []).map((r) => [r.goalId, r]));
    const results = (Array.isArray(raw.results) ? raw.results : []).slice(0, 60).map((r) => {
      const goal = goals.get(r?.goalId) || previous.get(r?.goalId);
      if (!goal) return null;
      return {
        goalId: r.goalId,
        text: goal.text,
        taskId: goal.taskId || '',
        outcome: oneOf(r.outcome || 'unrated', OUTCOMES, '달성 상태'),
        note: text(r.note, 1200, { label: '진행 내용' })
      };
    }).filter(Boolean);
    content = {
      results,
      additional: text(raw.additional, 4000, { label: '추가 수행 업무' }),
      issues: text(raw.issues, 4000, { label: '공유할 이슈' }),
      next: cleanGoals(raw.next, taskIds)
    };
  }
  const status = oneOf(input.status, ['draft', 'submitted'], '작성 상태');
  const profile = JSON.stringify({ name: person.name, position: person.position, development: parse(person.development, []), operations: parse(person.operations, []) });
  const now = nowIso();
  const id = prior?.id || uuid();
  const version = (prior?.version || 0) + 1;
  await commit(ctx.db, [
    prior ? guard(ctx.db, 'scrum_entries', id, prior.version) : guardNew(ctx.db, 'scrum_entries', id),
    prior
      ? stmt(ctx.db, 'UPDATE scrum_entries SET status=?, content=?, profile=?, version=?, updated_by=?, updated_at=? WHERE id=?',
        status, JSON.stringify(content), profile, version, ctx.me, now, id)
      : stmt(ctx.db, `INSERT INTO scrum_entries (id, day, member_id, phase, status, content, profile, version, created_by, created_at, updated_by, updated_at)
        VALUES (?,?,?,?,?,?,?,1,?,?,?,?)`, id, day, memberId, phase, status, JSON.stringify(content), profile, ctx.me, now, ctx.me, now),
    history(ctx.db, 'daily', id, ctx.me, version, prior ? { status: prior.status, content: parse(prior.content) } : null, { status, content })
  ]);
  return { id, version };
}

export async function gs_scrum_shared_save(ctx, { input = {} }) {
  const prior = await first(ctx.db, 'SELECT * FROM scrum_shared WHERE id = ?', input.id);
  const now = nowIso();
  const action = input.action || 'save';
  if (prior) {
    if (!ctx.manager && prior.created_by !== ctx.me) denied('작성자나 관리자만 수정할 수 있어요.');
    if (Number(input.version) !== prior.version) conflict();
  }
  if (action === 'archive' || action === 'restore') {
    if (!prior) notFound('공유 항목을 찾을 수 없어요.');
    const deleted = action === 'archive' ? now : null;
    await commit(ctx.db, [
      guard(ctx.db, 'scrum_shared', prior.id, prior.version),
      stmt(ctx.db, 'UPDATE scrum_shared SET deleted_at = ?, version = version + 1, updated_by = ?, updated_at = ? WHERE id = ?', deleted, ctx.me, now, prior.id),
      history(ctx.db, 'shared', prior.id, ctx.me, prior.version + 1, sharedJson(prior), { ...sharedJson(prior), deleted_at: deleted })
    ]);
    return {};
  }
  if (action !== 'save') fail('지원하지 않는 작업이에요.', '22023');
  if (prior?.deleted_at) fail('보관된 항목은 복원 후 수정해 주세요.', '55000');
  const taskId = input.task_id ? await first(ctx.db, "SELECT id FROM records WHERE id = ? AND kind = '태스크'", input.task_id) : null;
  const next = {
    title: text(input.title, 160, { required: true, label: '제목' }),
    note: text(input.note, 4000, { label: '내용' }),
    url: url(input.url, 1000),
    task_id: taskId?.id || null,
    resolved: bool(input.resolved) ? 1 : 0
  };
  if (prior) {
    await commit(ctx.db, [
      guard(ctx.db, 'scrum_shared', prior.id, prior.version),
      stmt(ctx.db, 'UPDATE scrum_shared SET title=?, note=?, url=?, task_id=?, resolved=?, version = version + 1, updated_by=?, updated_at=? WHERE id=?',
        next.title, next.note, next.url, next.task_id, next.resolved, ctx.me, now, prior.id),
      history(ctx.db, 'shared', prior.id, ctx.me, prior.version + 1, sharedJson(prior), next)
    ]);
    return { id: prior.id };
  }
  const id = typeof input.id === 'string' && /^[0-9a-f-]{36}$/i.test(input.id) ? input.id : uuid();
  const day = isDate(input.day) ? input.day : fail('날짜를 확인해 주세요.', '22007');
  const kind = oneOf(input.kind, ['agenda', 'issue'], '항목 유형');
  await commit(ctx.db, [
    guardNew(ctx.db, 'scrum_shared', id),
    stmt(ctx.db, `INSERT INTO scrum_shared (id, day, kind, title, note, url, task_id, resolved, version, created_by, created_at, updated_by, updated_at)
      VALUES (?,?,?,?,?,?,?,?,1,?,?,?,?)`, id, day, kind, next.title, next.note, next.url, next.task_id, next.resolved, ctx.me, now, ctx.me, now),
    history(ctx.db, 'shared', id, ctx.me, 1, null, { day, kind, ...next })
  ]);
  return { id };
}

export async function gs_scrum_settings_save(ctx, { input = {} }) {
  requireManager(ctx);
  const prior = await first(ctx.db, 'SELECT * FROM scrum_settings WHERE id = ?', 'main');
  if (Number(input.version) !== prior.version) conflict();
  const time = (v, label) => {
    const t = String(v || '').slice(0, 5);
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) fail(`${label} 시간을 확인해 주세요.`, '22007');
    return t + ':00';
  };
  const next = {
    guidance: text(input.guidance, 4000, { label: '운영 안내' }),
    morning_start: time(input.morning_start, '오전 시작'), morning_end: time(input.morning_end, '오전 종료'),
    evening_start: time(input.evening_start, '오후 시작'), evening_end: time(input.evening_end, '오후 종료')
  };
  if (next.morning_end <= next.morning_start || next.evening_end <= next.evening_start) fail('종료 시간은 시작 시간 이후여야 해요.', '22023');
  await commit(ctx.db, [
    guard(ctx.db, 'scrum_settings', 'main', prior.version),
    stmt(ctx.db, 'UPDATE scrum_settings SET guidance=?, morning_start=?, morning_end=?, evening_start=?, evening_end=?, version = version + 1, updated_at=? WHERE id = ?',
      next.guidance, next.morning_start, next.morning_end, next.evening_start, next.evening_end, nowIso(), 'main'),
    history(ctx.db, 'settings', 'main', ctx.me, prior.version + 1, settingsJson(prior), next)
  ]);
  return {};
}

export async function gs_scrum_history(ctx, { record_topic, record_entity }) {
  const topic = oneOf(record_topic, ['daily', 'shared'], '이력 구분');
  const table = topic === 'daily' ? 'scrum_entries' : 'scrum_shared';
  const row = await first(ctx.db, `SELECT created_by FROM ${table} WHERE id = ?`, record_entity);
  if (!row) notFound();
  if (!ctx.manager && row.created_by !== ctx.me) denied('작성자나 관리자만 이력을 볼 수 있어요.');
  const rows = await all(ctx.db, 'SELECT * FROM scrum_history WHERE topic = ? AND entity = ? ORDER BY id DESC', topic, record_entity);
  return rows.map((h) => ({ actor: h.actor, changed_at: h.changed_at, version: h.version, before: parse(h.before), after: parse(h.after), via: h.via || null }));
}
