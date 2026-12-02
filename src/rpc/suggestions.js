// AI suggestions inbox (docs/PRD-v3.md F3): a rule or the AI *proposes*, a person applies,
// edits-then-applies, or dismisses. Nothing here changes records until a person applies.
// Applying runs a small whitelist of operations as the applying user, in one transaction,
// through the normal permission / validation / history path (prepareSave, prepareLink).
import { all, first, run, stmt, parse, nowIso, uuid, text, isDate, monday, seoulDate, shift, fail, denied, notFound, conflict, guard, commit } from '../lib.js';
import { TASK, assigned, canEdit, refsFor, prepareSave, prepareLink, loadRecords } from './records.js';
import { aiEnabled, draftMeetingTasks, draftWeeklyBrief } from './ai.js';

export const SUGGESTION_KINDS = ['stalled', 'overdue', 'meeting_tasks', 'weekly_brief'];
const KIND_LABEL = { stalled: '정체 감지', overdue: '기한 초과', meeting_tasks: '회의 후속 업무', weekly_brief: '주간 요약 초안' };
const STALLED_HOURS = 24;
const DONE = ['완료', '취소'];
const clip = (value, max) => [...String(value ?? '')].slice(0, max).join('');

const rowJson = (r) => ({
  id: r.id, kind: r.kind, kind_label: KIND_LABEL[r.kind] || r.kind, audience: r.audience, recipient: r.recipient,
  target_type: r.target_type, target_id: r.target_id, title: r.title, body: r.body,
  payload: parse(r.payload, {}), evidence: parse(r.evidence, []), model: r.model,
  status: r.status, version: r.version, created_at: r.created_at
});

async function workspaceKinds(db) {
  const ws = await first(db, "SELECT suggestion_kinds FROM workspace WHERE id = 'main'");
  return parse(ws?.suggestion_kinds, SUGGESTION_KINDS);
}

// Insert once per dedupe key (a dismissed or applied situation is never proposed again).
const propose = (db, s) => stmt(db, `INSERT OR IGNORE INTO ai_suggestions
  (id, kind, dedupe_key, recipient, audience, target_type, target_id, title, body, payload, evidence, model, created_at)
  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  uuid(), s.kind, s.key, s.recipient ?? null, s.audience || 'member', s.target_type || null, s.target_id || null,
  clip(s.title, 200), clip(s.body, 2000), JSON.stringify(s.payload), JSON.stringify(s.evidence || []), s.model || '', nowIso());

// ── Rule-based detectors (cheap; run when a member opens the inbox) ──
function stalledHours(task, now = Date.now()) {
  if (task.status !== '진행 중' || !task.updatedAt) return 0;
  const hours = (now - Date.parse(task.updatedAt)) / 36e5;
  return hours >= STALLED_HOURS ? hours : 0;
}
function ruleSuggestions(me, tasks, today) {
  const out = [];
  for (const t of tasks) {
    if (t.kind !== TASK || t.deletedAt || DONE.includes(t.status) || !assigned(t, me)) continue;
    const evidence = [{ id: t.id, label: t.title }];
    if (isDate(t.due) && t.due < today) {
      const late = Math.round((Date.parse(today) - Date.parse(t.due)) / 864e5);
      out.push({
        kind: 'overdue', key: `overdue:${t.id}:${t.due}`, recipient: me, target_type: 'task', target_id: t.id,
        title: `'${t.title}' 마감이 ${late}일 지났어요`,
        body: '마감을 다시 잡으면 팀이 일정을 믿고 움직일 수 있어요. 끝났다면 완료로 바꿔 주세요.',
        evidence,
        payload: {
          task_id: t.id, task_version: t.version,
          options: [
            { id: 'due3', label: '마감 3일 미루기', ops: [{ op: 'update_task', id: t.id, set: { due: shift(today, 3) } }] },
            { id: 'due7', label: '마감 7일 미루기', ops: [{ op: 'update_task', id: t.id, set: { due: shift(today, 7) } }] }
          ]
        }
      });
      continue;
    }
    const hours = stalledHours(t);
    if (hours) {
      const days = Math.max(1, Math.floor(hours / 24));
      out.push({
        kind: 'stalled', key: `stalled:${t.id}:${t.version}`, recipient: me, target_type: 'task', target_id: t.id,
        title: `'${t.title}'가 ${days}일째 그대로예요`,
        body: '막힌 점이 있다면 이슈로 올려 도움을 받거나, 일정을 조정해 보세요.',
        evidence,
        payload: {
          task_id: t.id, task_version: t.version,
          options: [
            { id: 'issue', label: '이슈로 올리기', ops: [{ op: 'create_record', record: {
              kind: '미해결 이슈', title: `${t.title} — 진행이 막혔어요`.slice(0, 160), week: monday(today), status: '미확정',
              person: me, part: t.part || '', note: `'${t.title}'가 ${days}일째 진행 중이에요.\n막힌 점: \n필요한 도움: `, relatedTasks: [t.id]
            } }] },
            { id: 'hold', label: '보류로 바꾸기', ops: [{ op: 'update_task', id: t.id, set: { status: '보류' } }] },
            { id: 'due3', label: '마감 3일 미루기', ops: [{ op: 'update_task', id: t.id, set: { due: shift(today, 3) } }] }
          ]
        }
      });
    }
  }
  return out;
}

// Expire open rule suggestions whose situation changed (task edited, done, archived, re-dated).
function stillValid(s, byId) {
  if (!['stalled', 'overdue'].includes(s.kind)) return true;
  const t = byId.get(s.target_id);
  const p = parse(s.payload, {});
  return Boolean(t && !t.deletedAt && t.version === p.task_version && !DONE.includes(t.status));
}

// ── AI generators (background via waitUntil; once per meeting version / week) ──
export async function suggestForMeeting(ctx, meeting) {
  const skip = (reason) => console.log('suggest-meeting-skip', meeting?.id, reason);
  try {
    if (!aiEnabled(ctx.env)) return skip('ai-disabled');
    if (meeting?.kind !== '회의록' || meeting.deletedAt) return skip('not-a-meeting');
    if (!(await workspaceKinds(ctx.db)).includes('meeting_tasks')) return skip('kind-off');
    const m = meeting.meeting || {};
    if (![m.decisions, m.followup, m.pending, meeting.note].some((v) => String(v || '').trim().length >= 8)) return skip('too-short');
    const key = `meeting:${meeting.id}:${meeting.version}`;
    if (await first(ctx.db, 'SELECT id FROM ai_suggestions WHERE dedupe_key = ?', key)) return skip('exists');
    const records = await loadRecords(ctx.db);
    const draft = await draftMeetingTasks(ctx, meeting, records, { throttled: false });
    const linked = new Set(meeting.relatedTasks || []);
    const items = draft.tasks.filter((t) => !linked.has(t.existing_task_id));
    if (!items.length) return skip(`no-items (model returned ${draft.tasks.length})`);
    // An older open proposal for the same meeting is superseded.
    await run(ctx.db, "UPDATE ai_suggestions SET status = 'expired' WHERE status = 'proposed' AND kind = 'meeting_tasks' AND target_id = ?", meeting.id);
    await propose(ctx.db, {
      kind: 'meeting_tasks', key, recipient: meeting.createdBy, target_type: 'record', target_id: meeting.id,
      title: `'${meeting.title}' 회의 후속 업무 ${items.length}건`,
      body: '회의록에서 찾은 실행 항목이에요. 확인하고 고친 뒤 적용해 주세요. 이미 있는 태스크와 같은 항목은 연결만 해요.',
      evidence: [{ id: meeting.id, label: meeting.title }], model: draft.model,
      payload: { meeting_id: meeting.id, items, options: [{ id: 'apply', label: '모두 적용' }] }
    }).run();
  } catch (error) {
    console.error('suggest-meeting-failed', String(error?.message || error));
  }
}

export async function suggestWeeklyBrief(ctx, week) {
  try {
    const key = `brief:${week}`;
    if (await first(ctx.db, 'SELECT id FROM ai_suggestions WHERE dedupe_key = ?', key)) return;
    // Claim the key first so concurrent requests do not call the model twice.
    const claim = { kind: 'weekly_brief', key, audience: 'managers', title: `${week} 주간 요약 초안 준비 중`, payload: { pending: true } };
    const res = await propose(ctx.db, claim).run();
    if (!res.meta?.changes) return;
    let draft;
    try {
      draft = await draftWeeklyBrief(ctx, week, { throttled: false });
    } catch (error) {
      await run(ctx.db, "UPDATE ai_suggestions SET status = 'expired' WHERE dedupe_key = ?", key);
      throw error;
    }
    await run(ctx.db, `UPDATE ai_suggestions SET title = ?, body = ?, payload = ?, model = ?, version = version + 1 WHERE dedupe_key = ?`,
      `이번 주(${week}) 주간 요약 초안`, 'AI가 이번 주 태스크·결정·이슈를 정리한 초안이에요. 고쳐서 주간 요약으로 저장할 수 있어요.',
      JSON.stringify({ week, title: draft.title, note: draft.note, options: [{ id: 'apply', label: '주간 요약으로 저장' }] }), draft.model, key);
  } catch (error) {
    console.error('suggest-brief-failed', String(error?.message || error));
  }
}

// ── Apply engine ──
const TASK_FIELDS = ['status', 'due', 'priority'];
const RECORD_KINDS = ['미해결 이슈', '주간 요약'];

async function runOps(ctx, ops) {
  const refs = await refsFor(ctx);
  const statements = [];
  const result = { created: [], updated: [], linked: [] };
  const links = new Map();
  for (const op of ops) {
    if (op.op === 'update_task') {
      const prior = refs.records.find((r) => r.id === op.id && r.kind === TASK && !r.deletedAt);
      if (!prior) notFound('업무를 찾을 수 없어요.');
      const set = Object.fromEntries(Object.entries(op.set || {}).filter(([k]) => TASK_FIELDS.includes(k)));
      const saved = await prepareSave(ctx, { ...prior, ...set, id: prior.id, version: prior.version }, refs);
      statements.push(...saved.statements);
      result.updated.push(prior.id);
    } else if (op.op === 'create_task') {
      const saved = await prepareSave(ctx, { ...op.task, kind: TASK, id: undefined, version: 0 }, refs);
      statements.push(...saved.statements);
      result.created.push(saved.item.id);
    } else if (op.op === 'create_record') {
      if (!RECORD_KINDS.includes(op.record?.kind)) fail('지원하지 않는 기록이에요.', '22023');
      const saved = await prepareSave(ctx, { ...op.record, id: undefined, version: 0 }, refs);
      statements.push(...saved.statements);
      result.created.push(saved.item.id);
    } else if (op.op === 'link_task') {
      links.set(op.record_id, [...(links.get(op.record_id) || []), op.task_id]);
    } else fail('지원하지 않는 작업이에요.', '22023');
  }
  for (const [recordId, taskIds] of links) {
    const record = refs.records.find((r) => r.id === recordId);
    const { statements: linkStatements } = prepareLink(ctx, refs, record, [...new Set(taskIds)]);
    statements.push(...linkStatements);
    result.linked.push(...taskIds);
  }
  return { statements, result };
}

// Build operations for a suggestion + chosen option (+ optional edits from "고쳐서 적용").
function opsFor(ctx, s, optionId, edits) {
  const p = parse(s.payload, {});
  if (s.kind === 'stalled' || s.kind === 'overdue') {
    const option = (p.options || []).find((o) => o.id === optionId);
    if (!option) fail('적용할 방법을 골라 주세요.', '22023');
    if (option.id === 'issue' && edits) {
      const record = { ...option.ops[0].record, title: text(edits.title ?? option.ops[0].record.title, 160, { required: true, label: '제목' }), note: text(edits.note ?? option.ops[0].record.note, 12000) };
      return [{ op: 'create_record', record }];
    }
    return option.ops;
  }
  if (s.kind === 'meeting_tasks') {
    const meeting = p.meeting_id;
    const items = (p.items || []).map((item, i) => {
      const edit = Array.isArray(edits?.items) ? edits.items[i] || {} : {};
      if (edit.include === false) return null;
      return { ...item, title: edit.title ?? item.title, note: edit.note ?? item.note, person: edit.person ?? item.person, due: edit.due ?? item.due };
    }).filter(Boolean);
    if (!items.length) fail('적용할 항목을 하나 이상 골라 주세요.', '22023');
    const week = monday(seoulDate());
    return items.map((item) => item.existing_task_id
      ? { op: 'link_task', record_id: meeting, task_id: item.existing_task_id }
      : { op: 'create_task', task: {
        title: text(item.title, 160, { required: true, label: '제목' }), note: text(item.note, 12000), person: item.person || '',
        due: isDate(item.due) ? item.due : '', week, status: '미확정', priority: '미지정', category: '개발', workType: '개발', source: meeting
      } });
  }
  if (s.kind === 'weekly_brief') {
    if (p.pending) fail('초안을 아직 만드는 중이에요. 잠시 후 다시 시도해 주세요.', '55000');
    return [{ op: 'create_record', record: {
      kind: '주간 요약', week: p.week, status: '미확정',
      title: text(edits?.title ?? p.title, 160, { required: true, label: '제목' }), note: text(edits?.note ?? p.note, 12000)
    } }];
  }
  fail('지원하지 않는 제안이에요.', '22023');
}

const visibleTo = (ctx, s) => s.recipient === ctx.me || (s.audience === 'managers' && ctx.manager);

// ── RPC ──
export async function gs_suggestions(ctx, { input = {} }) {
  const action = input.action || 'list';
  const db = ctx.db;

  if (action === 'list') {
    const [kinds, member, records] = await Promise.all([workspaceKinds(db), first(db, 'SELECT muted_suggestions FROM members WHERE id = ?', ctx.me), loadRecords(db)]);
    const muted = parse(member?.muted_suggestions, []);
    const byId = new Map(records.map((r) => [r.id, r]));
    const today = seoulDate();
    // Expire stale rule suggestions, then propose new ones for this member.
    const open = await all(db, "SELECT * FROM ai_suggestions WHERE status = 'proposed' AND recipient = ? AND kind IN ('stalled','overdue')", ctx.me);
    const expire = open.filter((s) => !stillValid(s, byId)).map((s) => stmt(db, "UPDATE ai_suggestions SET status = 'expired' WHERE id = ? AND status = 'proposed'", s.id));
    const fresh = ruleSuggestions(ctx.me, records, today).filter((s) => kinds.includes(s.kind)).map((s) => propose(db, s));
    if (expire.length || fresh.length) await db.batch([...expire, ...fresh]);
    // Managers: weekly brief from Friday (Seoul), generated in the background.
    const weekday = (new Date(today + 'T12:00:00Z').getUTCDay() + 6) % 7; // 0 = Mon
    if (ctx.manager && weekday >= 4 && kinds.includes('weekly_brief') && aiEnabled(ctx.env) && ctx.waitUntil) {
      ctx.waitUntil(suggestWeeklyBrief(ctx, monday(today)));
    }
    const rows = await all(db, `SELECT * FROM ai_suggestions WHERE status = 'proposed' AND (recipient = ? OR (audience = 'managers' AND ?))
      ORDER BY created_at DESC LIMIT 30`, ctx.me, ctx.manager ? 1 : 0);
    const items = rows.filter((s) => kinds.includes(s.kind) && !muted.includes(s.kind) && !parse(s.payload, {}).pending).map(rowJson);
    return { items, kinds, muted, ai_enabled: aiEnabled(ctx.env) };
  }

  if (action === 'apply' || action === 'dismiss') {
    const s = await first(db, 'SELECT * FROM ai_suggestions WHERE id = ?', input.id);
    if (!s) notFound('제안을 찾을 수 없어요.');
    if (!visibleTo(ctx, s)) denied('이 제안을 처리할 권한이 없어요.');
    if (s.status !== 'proposed') fail('이미 처리된 제안이에요.', '55000');
    if (Number(input.version) !== s.version) conflict();
    const now = nowIso();
    const close = (status, chosen = null, result = null) => [
      guard(db, 'ai_suggestions', s.id, s.version),
      stmt(db, 'UPDATE ai_suggestions SET status = ?, chosen = ?, result = ?, decided_by = ?, decided_at = ?, version = version + 1 WHERE id = ? AND version = ?',
        status, chosen, result ? JSON.stringify(result) : null, ctx.me, now, s.id, s.version)
    ];
    if (action === 'dismiss') {
      await commit(db, close('dismissed'));
      return { id: s.id, status: 'dismissed' };
    }
    if (['stalled', 'overdue'].includes(s.kind)) {
      const records = await loadRecords(db);
      if (!stillValid(s, new Map(records.map((r) => [r.id, r])))) {
        await run(db, "UPDATE ai_suggestions SET status = 'expired' WHERE id = ?", s.id);
        fail('그 사이 업무가 바뀌어서 이 제안은 더 이상 맞지 않아요.', '40001', 409);
      }
    }
    const edits = input.edits && typeof input.edits === 'object' ? input.edits : null;
    const ops = opsFor(ctx, s, input.option || 'apply', edits);
    const { statements, result } = await runOps(ctx, ops);
    await commit(db, [...statements, ...close(edits ? 'edited' : 'applied', input.option || 'apply', result)]);
    return { id: s.id, status: edits ? 'edited' : 'applied', result };
  }

  if (action === 'mute' || action === 'unmute') {
    if (!SUGGESTION_KINDS.includes(input.kind)) fail('제안 종류를 확인해 주세요.', '22023');
    const member = await first(db, 'SELECT muted_suggestions FROM members WHERE id = ?', ctx.me);
    const muted = new Set(parse(member?.muted_suggestions, []));
    if (action === 'mute') muted.add(input.kind); else muted.delete(input.kind);
    await run(db, 'UPDATE members SET muted_suggestions = ? WHERE id = ?', JSON.stringify([...muted]), ctx.me);
    return { muted: [...muted] };
  }

  if (action === 'settings') {
    if (!ctx.manager) denied('관리자만 바꿀 수 있어요.');
    const kinds = (Array.isArray(input.kinds) ? input.kinds : []).filter((k) => SUGGESTION_KINDS.includes(k));
    await run(db, "UPDATE workspace SET suggestion_kinds = ?, version = version + 1, updated_at = ? WHERE id = 'main'", JSON.stringify([...new Set(kinds)]), nowIso());
    return { kinds };
  }

  fail('지원하지 않는 작업이에요.', '22023');
}

// Daily cleanup: drop decided / expired suggestions older than 60 days.
export async function cleanupSuggestions(env) {
  const cutoff = new Date(Date.now() - 60 * 864e5).toISOString();
  await run(env.DB, "DELETE FROM ai_suggestions WHERE status <> 'proposed' AND created_at < ?", cutoff);
}
