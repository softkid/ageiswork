// Weekly operations records: tasks, decisions, issues, meetings, summaries …
import { recordPushes } from '../push.js';
import { leadsPart } from '../context.js';
import {
  all, first, stmt, parse, nowIso, uuid, text, optDate, url, oneOf, ids, monday, isDate,
  fail, denied, conflict, notFound, guard, guardNew, commit as commitBatch
} from '../lib.js';

export const TASK = '태스크';
export const PRIORITY_KIND = '다음 주 우선순위';
export const SOURCE_KINDS = ['회의록', '오전 스크럼', '저녁 스크럼', '태스크 기록'];
export const KINDS = [TASK, '주요 결정', '미해결 이슈', '협업 확인', PRIORITY_KIND, ...SOURCE_KINDS, '주간 요약'];
export const STATUSES = ['미확정', '확정', '진행 중', '완료', '지연', '보류'];
export const TASK_STATUSES = [...STATUSES, '취소'];
export const PRIORITIES = ['미지정', '긴급', '높음', '보통', '낮음'];
export const CATEGORIES = ['개발', '회의 준비', '문서화', '검수', '에셋·자료 정리', '기타 운영', '일정·진행 관리', '예산·구매', 'Git·브랜치', 'QA·협업 확인', '기술 검수'];
const SCRUM_FIELDS = {
  '오전 스크럼': ['goal', 'planned', 'schedule', 'coordination'],
  '저녁 스크럼': ['done', 'ongoing', 'delayReason', 'incidents', 'nextPlan']
};
const MEETING_TYPES = ['regular', 'planning', 'technical', 'urgent', 'other'];

export const EVIDENCE_POLICIES = ['strict', 'important', 'off'];
// Task categories whose completion counts as a review / sign-off (PRD F5).
export const REVIEW_CATEGORIES = ['검수', '기술 검수', 'QA·협업 확인'];

// Whether a confirmed / completed record must carry evidence under the workspace policy.
export function needsEvidence(item, policy = 'strict') {
  if (!['확정', '완료'].includes(item.status) || SOURCE_KINDS.includes(item.kind)) return false;
  if (policy === 'off') return false;
  if (policy === 'important') {
    if (item.kind === '주요 결정') return item.status === '확정';
    return item.kind === TASK && item.status === '완료' && REVIEW_CATEGORIES.includes(item.category);
  }
  return true;
}

export function rowToItem(row) {
  const data = parse(row.data, {});
  return {
    ...data,
    id: row.id,
    kind: row.kind,
    week: row.week,
    series: row.series,
    version: row.version,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedBy: row.updated_by,
    updatedAt: row.updated_at,
    ...(row.deleted_at ? { deletedAt: row.deleted_at, deletedBy: row.deleted_by } : {})
  };
}

// Strip computed / audit fields to get the stored body.
const META = new Set(['id', 'kind', 'week', 'series', 'version', 'createdBy', 'createdAt', 'updatedBy', 'updatedAt', 'deletedAt', 'deletedBy',
  'linkedTaskTitle', 'linkedTaskArchived', 'sourceSummaryTitle', 'sourceSummaryArchived', 'history', 'carryFrom']);
export const bodyOf = (item) => Object.fromEntries(Object.entries(item).filter(([k]) => !META.has(k)));

export async function loadRecords(db, { includeDeleted = true } = {}) {
  const rows = await all(db, `SELECT * FROM records ${includeDeleted ? '' : 'WHERE deleted_at IS NULL'} ORDER BY created_at`);
  return rows.map(rowToItem);
}

// Add display-only link metadata.
export function decorate(items, byId) {
  return items.map((item) => {
    const out = { ...item };
    if (item.linkedTaskId) {
      const t = byId.get(item.linkedTaskId);
      out.linkedTaskTitle = t?.title || '삭제된 태스크';
      out.linkedTaskArchived = !t || Boolean(t.deletedAt);
    }
    if (item.sourceSummaryId) {
      const s = byId.get(item.sourceSummaryId);
      out.sourceSummaryTitle = s?.title || '삭제된 요약';
      out.sourceSummaryArchived = !s || Boolean(s.deletedAt);
    }
    return out;
  });
}

export async function lookups(db) {
  const [people, parts, milestones, shared, ws, goals] = await Promise.all([
    all(db, 'SELECT id, auth_user_id, access_role, active FROM members'),
    all(db, 'SELECT id FROM parts'),
    all(db, 'SELECT id FROM milestones'),
    all(db, 'SELECT id FROM scrum_shared'),
    first(db, 'SELECT evidence_policy FROM workspace WHERE id = ?', 'main'),
    all(db, 'SELECT id, archived_at FROM goals')
  ]);
  return {
    evidencePolicy: ws?.evidence_policy || 'strict',
    people: new Set(people.map((p) => p.id)),
    parts: new Set(parts.map((p) => p.id)),
    milestones: new Set(milestones.map((m) => m.id)),
    goals: new Set(goals.filter((g) => !g.archived_at).map((g) => g.id)),
    shared: new Set(shared.map((s) => s.id))
  };
}

export const assigned = (item, id) => item.person === id || (item.coowners || []).includes(id);
// Managers, the author, the assignee (tasks), the DRI, and the lead of the record's part (PRD-v3 F5).
export const canEdit = (ctx, item) => ctx.manager || item.createdBy === ctx.me || (item.kind === TASK && assigned(item, ctx.me))
  || (Boolean(item.dri) && item.dri === ctx.me) || leadsPart(ctx, item.part);
export const DRI_KINDS = [TASK, '주요 결정'];
export const DEP_KINDS = [TASK, '주요 결정'];
// A dependency is cleared when the task is done (or cancelled) or the decision is confirmed.
export const depDone = (item) => !item || Boolean(item.deletedAt) || ['완료', '취소'].includes(item.status) || (item.kind === '주요 결정' && item.status === '확정');
// Whether following blockedBy from `start` ids reaches `target` (a cycle if target would wait on them).
export function dependsOn(records, start, target) {
  const byId = new Map(records.map((r) => [r.id, r]));
  const seen = new Set();
  const stack = [...start];
  while (stack.length) {
    const id = stack.pop();
    if (id === target) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...(byId.get(id)?.blockedBy || []));
  }
  return false;
}

// Validate client input into a stored body. `prior` is the existing item when editing.
export function cleanRecord(ctx, input, prior, refs) {
  const { look, records } = refs;
  const kind = prior?.kind && (prior.linkedTaskId || prior.sourceSummaryId) ? prior.kind : oneOf(input.kind, KINDS, '기록 유형');
  const isTask = kind === TASK;
  const status = oneOf(input.status || '미확정', isTask ? TASK_STATUSES : STATUSES, '상태');
  let week = input.week ? (isDate(input.week) ? monday(input.week) : fail('기준 주를 확인해 주세요.', '22007')) : null;
  if (!week && !isTask) fail('기준 주를 선택해 주세요.', '22023');
  const taskIds = new Set(records.filter((r) => r.kind === TASK && !r.deletedAt && r.id !== prior?.id).map((r) => r.id));
  const sourceIds = new Set(records.filter((r) => !r.deletedAt && r.id !== prior?.id).map((r) => r.id));
  const body = {
    title: text(input.title, 160, { required: true, label: '제목' }),
    status,
    priority: oneOf(input.priority || '미지정', PRIORITIES, '우선순위'),
    category: oneOf(input.category || '개발', CATEGORIES, '업무 분류'),
    workType: oneOf(input.workType || (input.category && input.category !== '개발' ? '운영' : '개발'), ['개발', '운영'], '업무 유형'),
    part: input.part && look.parts.has(input.part) ? input.part : '',
    person: input.person && look.people.has(input.person) ? input.person : '',
    date: optDate(input.date, '기록일') || '',
    start: optDate(input.start, '시작일') || '',
    due: optDate(input.due, '완료일') || '',
    note: text(input.note, 12000, { label: '내용' }),
    evidence: text(input.evidence, 500, { label: '근거 메모' }),
    link: url(input.link, 1000),
    source: input.source && sourceIds.has(input.source) ? input.source : '',
    coowners: ids(input.coowners, look.people),
    collabPeople: ids(input.collabPeople, look.people),
    collabParts: ids(input.collabParts, look.parts),
    relatedTasks: ids(input.relatedTasks, taskIds),
    // V4.4 dependencies (PRD-v3 F10): tasks or decisions that must finish first.
    blockedBy: isTask ? ids(input.blockedBy, new Set(records.filter((r) => !r.deletedAt && r.id !== prior?.id && DEP_KINDS.includes(r.kind)).map((r) => r.id))).slice(0, 20) : [],
    milestoneId: isTask && input.milestoneId && look.milestones.has(input.milestoneId) ? input.milestoneId : '',
    // Squad goal (PRD-v3 F8). A link to a goal archived later is kept as it was.
    goalId: isTask && input.goalId && (look.goals.has(input.goalId) || input.goalId === prior?.goalId) ? input.goalId : '',
    // DRI (최종 책임자) for tasks and decisions; empty = the assignee.
    dri: DRI_KINDS.includes(kind) && input.dri && look.people.has(input.dri) ? input.dri : '',
    // v5 F3: left out of every member's My record export (the full backup still has it).
    keepPrivate: input.keepPrivate === true || input.keepPrivate === 'on'
  };
  if (body.start && body.due && body.due < body.start) fail('목표 완료일은 시작일 이후여야 해요.', '22023');
  if (prior && body.blockedBy.length && dependsOn(records, body.blockedBy, prior.id)) fail('서로 기다리는 업무가 돼요. 먼저 끝나야 하는 일을 다시 골라 주세요.', '22023');
  for (const key of SCRUM_FIELDS[kind] || []) body[key] = text(input[key], 2000);
  if (SCRUM_FIELDS[kind] && (!ctx.manager || !body.person)) body.person = prior?.person && !ctx.manager ? prior.person : body.person || ctx.me;
  if (kind === '회의록') {
    const m = input.meeting || {};
    const time = String(m.time || '').slice(0, 5);
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) fail('회의 시간을 확인해 주세요.', '22007');
    if (!body.date) fail('회의 날짜를 입력해 주세요.', '22007');
    week = monday(body.date);
    body.meeting = {
      type: oneOf(m.type || 'regular', MEETING_TYPES, '회의 유형'),
      time,
      agenda: text(m.agenda, 4000), decisions: text(m.decisions, 4000),
      pending: text(m.pending, 4000), followup: text(m.followup, 4000),
      attendees: ids(m.attendees, look.people),
      sharedIds: ids(m.sharedIds, look.shared)
    };
  }
  if (prior?.linkedTaskId) body.linkedTaskId = prior.linkedTaskId;
  if (prior?.sourceSummaryId) body.sourceSummaryId = prior.sourceSummaryId;
  if (needsEvidence({ kind, status, category: body.category }, look.evidencePolicy) && !body.source && !body.link && !body.evidence) {
    fail('확정 또는 완료의 근거를 기록해 주세요.', '22023');
  }
  return { kind, week, body };
}

async function confirmGuard(ctx, kind, status, prior, part) {
  if (kind !== '주요 결정' || status !== '확정' || prior?.status === '확정' || ctx.manager) return;
  // Part leads confirm decisions of their parts (both before and after this save).
  if (leadsPart(ctx, part) && (!prior || leadsPart(ctx, prior.part))) return;
  const ws = await first(ctx.db, 'SELECT members_confirm_decisions FROM workspace WHERE id = ?', 'main');
  if (!ws.members_confirm_decisions) denied('주요 결정 확정은 관리자만 할 수 있어요.');
}

// `via` = the AI suggestion an applied change came from (docs/PRD-v3.md F3), else null.
const historyStmt = (db, recordId, action, actor, before, via = null) =>
  stmt(db, 'INSERT INTO record_history (record_id, action, actor, happened_at, before_payload, via) VALUES (?,?,?,?,?,?)',
    recordId, action, actor, nowIso(), before ? JSON.stringify(before) : null, via);

// Returns { item, statements } — the caller executes statements in one batch.
export async function prepareSave(ctx, input, refs, extra = {}) {
  const db = ctx.db;
  const now = nowIso();
  const prior = input.id ? refs.records.find((r) => r.id === input.id) : null;
  if (input.id && !prior) {
    if (Number(input.version) > 0) notFound();
  }
  if (prior) {
    if (prior.deletedAt) fail('보관된 기록은 복구 후 수정해 주세요.', '55000');
    if (!canEdit(ctx, prior)) denied('이 기록을 수정할 권한이 없어요.');
    if (Number(input.version) !== prior.version) conflict();
  }
  const { kind, week, body } = cleanRecord(ctx, input, prior, refs);
  Object.assign(body, extra.body || {});
  await confirmGuard(ctx, kind, body.status, prior, body.part);
  if (prior) {
    const version = prior.version + 1;
    const item = { ...body, id: prior.id, kind, week, series: prior.series, version, createdBy: prior.createdBy, createdAt: prior.createdAt, updatedBy: ctx.me, updatedAt: now };
    return {
      item,
      statements: [
        guard(db, 'records', prior.id, prior.version),
        stmt(db, `UPDATE records SET kind = ?, week = ?, data = ?, version = ?, updated_by = ?, updated_at = ? WHERE id = ? AND version = ?`,
          kind, week, JSON.stringify(body), version, ctx.me, now, prior.id, prior.version),
        historyStmt(db, prior.id, 'edit', ctx.me, bodyOf(prior), ctx.via)
      ]
    };
  }
  let series;
  let action = 'create';
  if (input.carryFrom) {
    const origin = refs.records.find((r) => r.id === input.carryFrom);
    if (!origin) notFound('이어올 기록을 찾을 수 없어요.');
    series = origin.series;
    action = 'carry';
  }
  const id = input.id && /^[0-9a-f-]{36}$/i.test(input.id) ? input.id : uuid();
  if (refs.records.some((r) => r.id === id)) conflict();
  series = series || id;
  const item = { ...body, id, kind, week, series, version: 1, createdBy: ctx.me, createdAt: now, updatedBy: ctx.me, updatedAt: now };
  return {
    item,
    statements: [
      guardNew(db, 'records', id),
      stmt(db, `INSERT INTO records (id, kind, week, series, data, version, created_by, created_at, updated_by, updated_at)
        VALUES (?,?,?,?,?,1,?,?,?,?)`, id, kind, week, series, JSON.stringify(body), ctx.me, now, ctx.me, now),
      historyStmt(db, id, action, ctx.me, null, ctx.via)
    ]
  };
}

export async function refsFor(ctx) {
  const [records, look] = await Promise.all([loadRecords(ctx.db), lookups(ctx.db)]);
  return { records, look };
}

const commit = (ctx, statements) => commitBatch(ctx.db, statements);

// ── RPCs ──
export async function gs_save_record(ctx, { input = {} }) {
  const refs = await refsFor(ctx);
  const prior = input.id ? refs.records.find((r) => r.id === input.id) || null : null;
  const { item, statements } = await prepareSave(ctx, input, refs);
  await commit(ctx, statements);
  await recordPushes(ctx, prior, item).catch((e) => console.error('push', e));
  return item;
}

export async function gs_record(ctx, { record_id }) {
  const records = await loadRecords(ctx.db);
  const byId = new Map(records.map((r) => [r.id, r]));
  const item = byId.get(record_id);
  if (!item) notFound();
  const history = await all(ctx.db, 'SELECT action, actor, happened_at, before_payload, via FROM record_history WHERE record_id = ? ORDER BY id DESC', record_id);
  return { ...decorate([item], byId)[0], history: history.map((h) => ({ ...h, before_payload: parse(h.before_payload) })) };
}

export async function gs_archive_record(ctx, { record_id, expected, restore }) {
  const row = await first(ctx.db, 'SELECT * FROM records WHERE id = ?', record_id);
  if (!row) notFound();
  const item = rowToItem(row);
  if (!ctx.manager && item.createdBy !== ctx.me) denied('작성자나 관리자만 보관·복구할 수 있어요.');
  if (Number(expected) !== item.version) conflict();
  if (Boolean(restore) === !item.deletedAt) return item;
  const now = nowIso();
  await commit(ctx, [
    guard(ctx.db, 'records', record_id, item.version),
    stmt(ctx.db, 'UPDATE records SET deleted_at = ?, deleted_by = ?, version = version + 1, updated_by = ?, updated_at = ? WHERE id = ? AND version = ?',
      restore ? null : now, restore ? null : ctx.me, ctx.me, now, record_id, item.version),
    historyStmt(ctx.db, record_id, restore ? 'restore' : 'delete', ctx.me, bodyOf(item))
  ]);
  return rowToItem(await first(ctx.db, 'SELECT * FROM records WHERE id = ?', record_id));
}

export async function gs_link_weekly_task(ctx, { input = {} }) {
  const refs = await refsFor(ctx);
  const summary = refs.records.find((r) => r.id === input.summary_id);
  if (!summary || summary.deletedAt || summary.kind !== '주간 요약') notFound('주간 요약을 찾을 수 없어요.');
  if (!canEdit(ctx, summary)) denied();
  if (Number(input.version) !== summary.version) conflict();
  if (summary.linkedTaskId && refs.records.some((r) => r.id === summary.linkedTaskId && !r.deletedAt)) fail('이미 태스크가 연결된 요약이에요.', '23505');
  const now = nowIso();
  let task;
  const statements = [];
  if (input.task) {
    const saved = await prepareSave(ctx, { ...input.task, id: undefined, kind: TASK, week: summary.week, version: 0 }, refs, { body: { sourceSummaryId: summary.id } });
    task = saved.item;
    statements.push(...saved.statements);
  } else {
    task = refs.records.find((r) => r.id === input.task_id && r.kind === TASK && !r.deletedAt);
    if (!task || task.week !== summary.week) fail('같은 주의 태스크를 선택해 주세요.', '22023');
    if (!task.sourceSummaryId) {
      const body = { ...bodyOf(task), sourceSummaryId: summary.id };
      statements.push(guard(ctx.db, 'records', task.id, task.version));
      statements.push(stmt(ctx.db, 'UPDATE records SET data = ?, version = version + 1, updated_by = ?, updated_at = ? WHERE id = ? AND version = ?',
        JSON.stringify(body), ctx.me, now, task.id, task.version));
      statements.push(historyStmt(ctx.db, task.id, 'link', ctx.me, bodyOf(task)));
    }
  }
  const body = { ...bodyOf(summary), linkedTaskId: task.id, relatedTasks: [...new Set([...(summary.relatedTasks || []), task.id])] };
  statements.push(guard(ctx.db, 'records', summary.id, summary.version));
  statements.push(stmt(ctx.db, 'UPDATE records SET data = ?, version = version + 1, updated_by = ?, updated_at = ? WHERE id = ? AND version = ?',
    JSON.stringify(body), ctx.me, now, summary.id, summary.version));
  statements.push(historyStmt(ctx.db, summary.id, 'link', ctx.me, bodyOf(summary)));
  await commit(ctx, statements);
  return task;
}

export async function gs_meeting_task_create(ctx, { input = {} }) {
  const refs = await refsFor(ctx);
  const meeting = refs.records.find((r) => r.id === input.meeting_id && r.kind === '회의록' && !r.deletedAt);
  if (!meeting) notFound('회의록을 찾을 수 없어요.');
  if (!canEdit(ctx, meeting)) denied();
  const task = input.task || {};
  const { item, statements } = await prepareSave(ctx, {
    ...task, id: undefined, version: 0, kind: TASK, source: meeting.id, date: meeting.date || ''
  }, refs);
  await commit(ctx, statements);
  return item;
}

// Link an existing task to a record (meeting, summary, issue …) instead of creating a
// duplicate task (PRD F4). The task gets the record as its source when it has none.
export async function gs_record_link_task(ctx, { input = {} }) {
  const refs = await refsFor(ctx);
  const record = refs.records.find((r) => r.id === input.record_id && !r.deletedAt);
  if (!record || record.kind === TASK) notFound('연결할 기록을 찾을 수 없어요.');
  if (Number(input.version) !== record.version) conflict();
  const { statements, result } = linkTaskStatements(ctx, refs, record, input.task_id);
  await commit(ctx, statements);
  return result;
}

// Statements that add `taskId` to record.relatedTasks (and adopt the record as the task's source).
export function linkTaskStatements(ctx, refs, record, taskId) {
  if (!canEdit(ctx, record)) denied('이 기록을 수정할 권한이 없어요.');
  const task = refs.records.find((r) => r.id === taskId && r.kind === TASK && !r.deletedAt);
  if (!task) notFound('연결할 태스크를 찾을 수 없어요.');
  const related = record.relatedTasks || [];
  if (related.includes(task.id)) fail('이미 연결된 태스크예요.', '23505');
  const now = nowIso();
  const statements = [
    guard(ctx.db, 'records', record.id, record.version),
    stmt(ctx.db, 'UPDATE records SET data = ?, version = version + 1, updated_by = ?, updated_at = ? WHERE id = ? AND version = ?',
      JSON.stringify({ ...bodyOf(record), relatedTasks: [...related, task.id] }), ctx.me, now, record.id, record.version),
    historyStmt(ctx.db, record.id, 'link', ctx.me, bodyOf(record), ctx.via)
  ];
  const adoptSource = !task.source && canEdit(ctx, task);
  if (adoptSource) {
    statements.push(
      guard(ctx.db, 'records', task.id, task.version),
      stmt(ctx.db, 'UPDATE records SET data = ?, version = version + 1, updated_by = ?, updated_at = ? WHERE id = ? AND version = ?',
        JSON.stringify({ ...bodyOf(task), source: record.id }), ctx.me, now, task.id, task.version),
      historyStmt(ctx.db, task.id, 'link', ctx.me, bodyOf(task), ctx.via)
    );
  }
  return { statements, result: { record_id: record.id, task_id: task.id, source_set: adoptSource } };
}

export async function gs_task_batch(ctx, { input = {} }) {
  const requestId = String(input.request_id || '');
  if (!/^[0-9a-f-]{36}$/i.test(requestId)) fail('요청 ID가 올바르지 않아요.', '22023');
  const done = await first(ctx.db, 'SELECT result FROM request_log WHERE request_id = ?', requestId);
  if (done) return parse(done.result, []);
  const entries = Array.isArray(input.entries) ? input.entries : [];
  if (!entries.length || entries.length > 50) fail('태스크를 1~50개 입력해 주세요.', '22023');
  const refs = await refsFor(ctx);
  const statements = [];
  const items = [];
  if (input.action === 'create') {
    for (const entry of entries) {
      const saved = await prepareSave(ctx, { ...entry, id: undefined, version: 0, kind: TASK }, refs);
      items.push(saved.item);
      statements.push(...saved.statements);
    }
  } else if (input.action === 'update') {
    if (new Set(entries.map((e) => e.id)).size !== entries.length) fail('같은 태스크가 중복 선택됐어요.', '22023');
    for (const entry of entries) {
      const prior = refs.records.find((r) => r.id === entry.id && r.kind === TASK);
      if (!prior) notFound('수정할 태스크를 찾을 수 없어요.');
      const merged = { ...prior, id: prior.id, version: Number(entry.version) };
      if (entry.status) merged.status = entry.status;
      if (entry.person !== undefined) merged.person = entry.person;
      if (entry.milestoneId !== undefined) merged.milestoneId = entry.milestoneId;
      if (entry.evidence) merged.evidence = entry.evidence;
      const saved = await prepareSave(ctx, merged, refs);
      items.push(saved.item);
      statements.push(...saved.statements);
    }
  } else fail('지원하지 않는 작업이에요.', '22023');
  const ids2 = items.map((i) => i.id);
  statements.push(stmt(ctx.db, 'INSERT INTO request_log (request_id, actor, result, created_at) VALUES (?,?,?,?)', requestId, ctx.me, JSON.stringify(ids2), nowIso()));
  await commit(ctx, statements);
  return ids2;
}
