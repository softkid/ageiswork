// End-to-end smoke test against a running Worker (default http://127.0.0.1:8787),
// using the same supabase-js client the UI uses.
//   npx wrangler d1 migrations apply ageiswork-db --local && npx wrangler dev
//   npm i --no-save @supabase/supabase-js && node tests/e2e.mjs
import { createClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8787';
const tag = Date.now().toString(36);
const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const client = () => createClient(BASE, 'ageiswork-public', { auth: { persistSession: true, storage: mem(), autoRefreshToken: false, detectSessionInUrl: false } });
const rpc = async (c, name, args = {}) => {
  const { data, error } = await c.rpc(name, args);
  if (error) { const e = new Error(`${name}: ${error.message}`); e.code = error.code; throw e; }
  return data;
};
const rejects = async (p, code) => {
  try { await p; } catch (e) { if (code) assert.equal(e.code, code, e.message); return e; }
  throw new Error('expected failure');
};
const week = (() => { const d = new Date(); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); })();
const step = (name) => console.log('✓', name);

const owner = client();
const ownerEmail = process.env.OWNER || `owner-${tag}@example.com`;
let r = await owner.auth.signUp({ email: ownerEmail, password: 'owner-password-123' });
if (r.error || !r.data.session) {
  r = await owner.auth.signInWithPassword({ email: ownerEmail, password: 'owner-password-123' });
  assert.ifError(r.error);
}
let snap = await rpc(owner, 'gs_snapshot', { week_start: week });
assert.equal(snap.viewer.role, 'owner');
step('owner bootstrap + snapshot');

// V2 · first-run setup wizard (PRD F1)
const carolEmail = `carol-${tag}@example.com`;
if (!snap.settings.setup_done) {
  await rejects(rpc(owner, 'gs_workspace_setup', { input: { title: '', brand: 'x', owner_name: 'o', parts: ['a'] } }), '22023');
  await rejects(rpc(owner, 'gs_workspace_setup', { input: { title: 'P', brand: 'T', owner_name: 'O', parts: ['기획', '기획'] } }), '23505');
  const setup = await rpc(owner, 'gs_workspace_setup', { input: {
    title: `프로젝트 ${tag}`, brand: `팀 ${tag}`, owner_name: '오너', owner_position: 'PM',
    parts: ['기획', '디자인', '개발', 'QA', '운영'],
    members: [{ name: 'Carol', email: carolEmail, position: '디자이너' }, { name: '', email: '' }],
    evidence_policy: 'important', members_confirm_decisions: false,
    milestone: { title: '첫 마일스톤', due_on: week }
  } });
  assert.deepEqual([setup.parts, setup.members, setup.milestone], [5, 1, true]);
  await rejects(rpc(owner, 'gs_workspace_setup', { input: { title: 'P', brand: 'T', owner_name: 'O', parts: ['a'] } }), '55000');
  snap = await rpc(owner, 'gs_snapshot', { week_start: week });
  assert.equal(snap.settings.setup_done, true);
  assert.equal(snap.settings.title, `프로젝트 ${tag}`);
  assert.equal(snap.settings.evidence_policy, 'important');
  assert.deepEqual(snap.parts.map((p) => p.name), ['기획', '디자인', '개발', 'QA', '운영']);
  assert.equal(snap.viewer.name, '오너');
  const carolSlot = snap.people.find((p) => p.email === carolEmail);
  assert.ok(carolSlot && carolSlot.active);
  // Invited e-mail links on sign-up without manual approval
  const carol = client();
  const cr = await carol.auth.signUp({ email: carolEmail, password: 'carol-password-123' });
  assert.ifError(cr.error);
  const carolSnap = await rpc(carol, 'gs_snapshot', { week_start: week });
  assert.equal(carolSnap.viewer.id, carolSlot.id);
  await rejects(rpc(carol, 'gs_workspace_setup', { input: { title: 'P', brand: 'T', owner_name: 'O', parts: ['a'] } }), '42501');
  step('V2 setup wizard: validation, parts, invites (auto-link), milestone, run-once');
} else {
  step('V2 setup wizard skipped (workspace already set up)');
}

// second user → pending
const bob = client();
const bobEmail = `bob-${tag}@example.com`;
r = await bob.auth.signUp({ email: bobEmail, password: 'bob-password-1234' });
assert.ifError(r.error);
await rejects(rpc(bob, 'gs_snapshot', { week_start: week }), '42501');
step('unapproved member gets 42501');

await rejects(bob.auth.signInWithPassword({ email: bobEmail, password: 'wrong-password-xx' }).then((x) => { if (x.error) throw Object.assign(x.error, { code: 'bad' }); }), 'bad');
step('wrong password rejected');

// owner creates slot + approves
const slot = await rpc(owner, 'gs_save_directory', { input: { kind: 'people', name: `Bob ${tag}`, email: '', position: '프로그래머', active: false, operations: [], development: ['프로그래밍'], version: 0 } });
const queue = await rpc(owner, 'gs_signup_queue');
const req = queue.find((q) => q.email === bobEmail);
assert.equal(req.status, 'pending');
snap = await rpc(owner, 'gs_snapshot', { week_start: week });
const slotRow = snap.people.find((p) => p.id === slot.id);
await rpc(owner, 'gs_signup_decide', { input: { user_id: req.id, decision: 'approve', slot: slot.id, version: slotRow.version } });
const bobSnap = await rpc(bob, 'gs_snapshot', { week_start: week });
assert.equal(bobSnap.viewer.id, slot.id);
assert.equal(bobSnap.viewer.manager, false);
step('slot + signup approval');

// records
const part = snap.parts[0].id;
const task = await rpc(owner, 'gs_save_record', { input: { kind: '태스크', title: '첫 태스크', week, status: '진행 중', priority: '높음', part, person: slot.id, category: '개발', workType: '개발', version: 0, coowners: [], collabPeople: [], collabParts: [], relatedTasks: [] } });
assert.equal(task.version, 1);
const edited = await rpc(bob, 'gs_save_record', { input: { ...task, status: '완료', evidence: 'PR #1', version: 1 } });
assert.equal(edited.version, 2);
await rejects(rpc(bob, 'gs_save_record', { input: { ...task, status: '지연', version: 1 } }), '40001');
await rejects(rpc(bob, 'gs_save_record', { input: { kind: '주요 결정', title: '결정', week, status: '확정', evidence: 'x', version: 0 } }), '42501');
step('record create/edit/conflict/permission');

// V2 · evidence policy (PRD F5)
const base = { kind: '태스크', week, status: '완료', version: 0 };
await rpc(owner, 'gs_save_settings', { input: { title: snap.settings.title, brand: snap.settings.brand, members_confirm_decisions: false, evidence_policy: 'important' } });
const plainDone = await rpc(owner, 'gs_save_record', { input: { ...base, title: '근거 없는 일반 완료', category: '개발' } });
assert.equal(plainDone.status, '완료');
await rejects(rpc(owner, 'gs_save_record', { input: { ...base, title: '근거 없는 검수 완료', category: '검수' } }), '22023');
await rejects(rpc(owner, 'gs_save_record', { input: { kind: '주요 결정', title: '근거 없는 결정', week, status: '확정', version: 0 } }), '22023');
await rpc(owner, 'gs_save_settings', { input: { title: snap.settings.title, brand: snap.settings.brand, members_confirm_decisions: false, evidence_policy: 'off' } });
await rpc(owner, 'gs_save_record', { input: { ...base, title: '정책 off 검수 완료', category: '검수' } });
await rpc(owner, 'gs_save_settings', { input: { title: snap.settings.title, brand: snap.settings.brand, members_confirm_decisions: false, evidence_policy: 'strict' } });
await rejects(rpc(owner, 'gs_save_record', { input: { ...base, title: '근거 없음', category: '개발' } }), '22023');
await rejects(rpc(owner, 'gs_save_settings', { input: { title: 'a', brand: 'b', evidence_policy: 'nope' } }), '22023');
step('V2 evidence policy: important / off / strict');

const summary = await rpc(owner, 'gs_save_record', { input: { kind: '주간 요약', title: '이번 주 목표', week, status: '미확정', version: 0 } });
const linked = await rpc(owner, 'gs_link_weekly_task', { input: { summary_id: summary.id, version: summary.version, task: { title: '요약에서 만든 태스크', status: '미확정', priority: '미지정', category: '개발', workType: '개발' } } });
snap = await rpc(owner, 'gs_snapshot', { week_start: week });
const s2 = snap.items.find((i) => i.id === summary.id);
assert.equal(s2.linkedTaskId, linked.id);
assert.equal(snap.items.find((i) => i.id === linked.id).sourceSummaryTitle, '이번 주 목표');
step('summary → task link');

const meeting = await rpc(owner, 'gs_save_record', { input: { kind: '회의록', title: '정기 회의', date: week, week, version: 0, status: '미확정', priority: '미지정', category: '회의 준비', workType: '운영', relatedTasks: [task.id], meeting: { type: 'regular', time: '10:00', agenda: 'A', decisions: 'D', pending: '', followup: 'F', attendees: [slot.id], sharedIds: [] } } });
const follow = await rpc(owner, 'gs_meeting_task_create', { input: { meeting_id: meeting.id, task: { title: '후속', note: 'F', person: slot.id, part: '', week, due: '', priority: '미지정', milestoneId: '', workType: '운영', category: '기타 운영', status: '미확정' } } });
assert.equal(follow.source, meeting.id);
step('meeting + follow-up task');

// V2 · link an existing task instead of creating a duplicate (PRD F4)
const loose = await rpc(owner, 'gs_save_record', { input: { kind: '태스크', title: '이미 있던 업무', week, status: '진행 중', version: 0 } });
const linkRes = await rpc(owner, 'gs_record_link_task', { input: { record_id: meeting.id, version: meeting.version, task_id: loose.id } });
assert.equal(linkRes.source_set, true);
await rejects(rpc(owner, 'gs_record_link_task', { input: { record_id: meeting.id, version: meeting.version, task_id: task.id } }), '40001');
const meetingNow = await rpc(owner, 'gs_record', { record_id: meeting.id });
assert.ok(meetingNow.relatedTasks.includes(loose.id));
await rejects(rpc(owner, 'gs_record_link_task', { input: { record_id: meeting.id, version: meetingNow.version, task_id: loose.id } }), '23505');
assert.equal((await rpc(owner, 'gs_record', { record_id: loose.id })).source, meeting.id);
await rejects(rpc(bob, 'gs_record_link_task', { input: { record_id: meeting.id, version: meetingNow.version, task_id: task.id } }), '42501');
step('V2 link existing task to meeting (source, conflict, duplicate, permission)');

// V3 · AI suggestions inbox (PRD v3 F3): rule-based overdue suggestions → apply / dismiss / mute / settings
{
  const seoulToday = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  const dayOffset = (n) => new Date(Date.parse(seoulToday + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const lateTask = (title) => rpc(owner, 'gs_save_record', { input: { kind: '태스크', title, week, status: '진행 중', person: slot.id, due: dayOffset(-2), version: 0 } });
  const t1 = await lateTask(`기한 지난 일 ${tag}`);
  let list = await rpc(bob, 'gs_suggestions', { input: { action: 'list' } });
  let s1 = list.items.find((s) => s.kind === 'overdue' && s.target_id === t1.id);
  assert.ok(s1, 'overdue suggestion proposed for the assignee');
  assert.deepEqual(s1.payload.options.map((o) => o.id), ['due3', 'due7']);
  assert.equal((await rpc(owner, 'gs_suggestions', { input: { action: 'list' } })).items.some((s) => s.id === s1.id), false, 'not shown to others');
  await rejects(rpc(owner, 'gs_suggestions', { input: { action: 'apply', id: s1.id, version: s1.version, option: 'due3' } }), '42501');
  await rejects(rpc(bob, 'gs_suggestions', { input: { action: 'apply', id: s1.id, version: s1.version + 1, option: 'due3' } }), '40001');
  const applied = await rpc(bob, 'gs_suggestions', { input: { action: 'apply', id: s1.id, version: s1.version, option: 'due3' } });
  assert.equal(applied.status, 'applied');
  assert.equal((await rpc(owner, 'gs_record', { record_id: t1.id })).due, dayOffset(3));
  await rejects(rpc(bob, 'gs_suggestions', { input: { action: 'apply', id: s1.id, version: s1.version + 1, option: 'due3' } }), '55000');
  const hist = await rpc(owner, 'gs_record', { record_id: t1.id });
  assert.equal(hist.history[0].actor, slot.id, 'applied as the member, with normal history');

  const t2 = await lateTask(`넘길 일 ${tag}`);
  list = await rpc(bob, 'gs_suggestions', { input: { action: 'list' } });
  const s2 = list.items.find((s) => s.target_id === t2.id);
  await rpc(bob, 'gs_suggestions', { input: { action: 'dismiss', id: s2.id, version: s2.version } });
  list = await rpc(bob, 'gs_suggestions', { input: { action: 'list' } });
  assert.equal(list.items.some((s) => s.target_id === t2.id), false, 'dismissed suggestion does not come back');

  const t3 = await lateTask(`바뀔 일 ${tag}`);
  list = await rpc(bob, 'gs_suggestions', { input: { action: 'list' } });
  const s3 = list.items.find((s) => s.target_id === t3.id);
  await rpc(owner, 'gs_save_record', { input: { ...t3, status: '보류', version: t3.version } });
  await rejects(rpc(bob, 'gs_suggestions', { input: { action: 'apply', id: s3.id, version: s3.version, option: 'due7' } }), '40001');
  list = await rpc(bob, 'gs_suggestions', { input: { action: 'list' } });
  assert.equal(list.items.some((s) => s.id === s3.id), false, 'stale suggestion expired');

  await rpc(bob, 'gs_suggestions', { input: { action: 'mute', kind: 'overdue' } });
  const t4 = await lateTask(`음소거 확인 ${tag}`);
  assert.equal((await rpc(bob, 'gs_suggestions', { input: { action: 'list' } })).items.some((s) => s.target_id === t4.id), false, 'muted kind hidden');
  await rpc(bob, 'gs_suggestions', { input: { action: 'unmute', kind: 'overdue' } });
  assert.ok((await rpc(bob, 'gs_suggestions', { input: { action: 'list' } })).items.some((s) => s.target_id === t4.id));
  await rejects(rpc(bob, 'gs_suggestions', { input: { action: 'settings', kinds: [] } }), '42501');
  await rpc(owner, 'gs_suggestions', { input: { action: 'settings', kinds: ['stalled', 'meeting_tasks', 'weekly_brief'] } });
  assert.equal((await rpc(bob, 'gs_suggestions', { input: { action: 'list' } })).items.some((s) => s.kind === 'overdue'), false, 'kind switched off by manager');
  await rpc(owner, 'gs_suggestions', { input: { action: 'settings', kinds: ['stalled', 'overdue', 'meeting_tasks', 'weekly_brief'] } });
  step('V3 AI suggestions: propose → apply (permission, conflict, history) / dismiss / expire / mute / manager settings');
}

// V3 · part leads + DRI (PRD v3 F5)
{
  const snapNow = await rpc(owner, 'gs_snapshot', { week_start: week });
  const [leadPart, otherPart] = snapNow.parts.map((p) => p.id);
  const bobRow = snapNow.people.find((p) => p.id === slot.id);
  await rejects(rpc(bob, 'gs_save_directory', { input: { kind: 'people', id: slot.id, version: bobRow.version, name: bobRow.name, lead_parts: [leadPart] } }), '42501');
  await rpc(owner, 'gs_save_directory', { input: { kind: 'people', id: slot.id, version: bobRow.version, name: bobRow.name, email: bobRow.email, position: bobRow.position, active: true, operations: [], development: [], lead_parts: [leadPart, 'not-a-part'] } });
  const bobView = await rpc(bob, 'gs_snapshot', { week_start: week });
  assert.deepEqual(bobView.viewer.lead_parts, [leadPart], 'unknown part ids are dropped');
  const decide = (title, p) => rpc(owner, 'gs_save_record', { input: { kind: '주요 결정', title, week, part: p, status: '미확정', version: 0 } });
  const mine = await decide(`리드 파트 결정 ${tag}`, leadPart);
  const theirs = await decide(`다른 파트 결정 ${tag}`, otherPart);
  const confirmed = await rpc(bob, 'gs_save_record', { input: { ...mine, status: '확정', evidence: '파트 회의 합의', dri: slot.id, version: mine.version } });
  assert.equal(confirmed.status, '확정');
  assert.equal(confirmed.dri, slot.id);
  await rejects(rpc(bob, 'gs_save_record', { input: { ...theirs, status: '확정', evidence: 'x', version: theirs.version } }), '42501');
  const ownerTask = await rpc(owner, 'gs_save_record', { input: { kind: '태스크', title: `리드가 고칠 일 ${tag}`, week, part: leadPart, status: '미확정', version: 0 } });
  const leadEdit = await rpc(bob, 'gs_save_record', { input: { ...ownerTask, priority: '높음', person: slot.id, version: ownerTask.version } });
  assert.equal(leadEdit.priority, '높음');
  const elsewhere = await rpc(owner, 'gs_save_record', { input: { kind: '태스크', title: `리드 밖의 일 ${tag}`, week, part: otherPart, status: '미확정', version: 0 } });
  await rejects(rpc(bob, 'gs_save_record', { input: { ...elsewhere, priority: '높음', version: elsewhere.version } }), '42501');
  const after = await rpc(owner, 'gs_snapshot', { week_start: week });
  const bobAfter = after.people.find((p) => p.id === slot.id);
  await rpc(owner, 'gs_save_directory', { input: { kind: 'people', id: slot.id, version: bobAfter.version, name: bobAfter.name, email: bobAfter.email, position: bobAfter.position, active: true, operations: [], development: [] } });
  assert.deepEqual((await rpc(bob, 'gs_snapshot', { week_start: week })).viewer.lead_parts, [leadPart], 'omitting lead_parts keeps them');
  step('V3 leads: set by managers only, edit/confirm within led parts, denied elsewhere, DRI saved');
}

// V2 · Workers AI assist (PRD F9) — only when explicitly enabled, it calls the real model
if (process.env.AI_E2E === '1') {
  const rich = await rpc(owner, 'gs_save_record', { input: { kind: '회의록', title: '스프린트 계획 회의', date: week, week, version: 0, status: '미확정', meeting: {
    type: 'planning', time: '14:00', agenda: '로그인 화면 개편, 결제 오류 대응',
    decisions: '로그인 화면은 다음 주까지 시안을 확정한다.', pending: '',
    followup: `- Bob: 결제 오류 로그 분석 후 원인 공유\n- 로그인 화면 시안 작성\n- ${loose.title} 계속 진행`, attendees: [slot.id], sharedIds: [] } } });
  const sug = await rpc(owner, 'gs_ai_assist', { input: { action: 'meeting_tasks', record_id: rich.id } });
  assert.ok(Array.isArray(sug.tasks) && sug.tasks.length >= 1, 'expected AI suggestions');
  assert.ok(sug.tasks.every((t) => t.title && t.title.length <= 160));
  console.log('   AI suggestions:', sug.tasks.map((t) => `${t.title}${t.person ? ' @' + t.person.slice(0, 4) : ''}${t.existing_task_id ? ' (기존)' : ''}`).join(' | '));
  const brief = await rpc(owner, 'gs_ai_assist', { input: { action: 'weekly_brief', week } });
  assert.ok(brief.note.length > 0);
  assert.match(sug.model, /^(KRAFTON Raon|Workers AI) · /);
  // Saving the meeting proposed follow-ups in the background → edit (drop one) and apply.
  let msug;
  for (let i = 0; i < 30 && !msug; i++) {
    msug = (await rpc(owner, 'gs_suggestions', { input: { action: 'list' } })).items.find((s) => s.kind === 'meeting_tasks' && s.target_id === rich.id);
    if (!msug) await new Promise((r) => setTimeout(r, 2000));
  }
  assert.ok(msug, 'meeting_tasks suggestion generated after saving the meeting');
  const keep = msug.payload.items.map((item, i) => ({ include: i === 0 || Boolean(item.existing_task_id) }));
  const done2 = await rpc(owner, 'gs_suggestions', { input: { action: 'apply', id: msug.id, version: msug.version, edits: { items: keep } } });
  assert.equal(done2.status, 'edited');
  const created = done2.result.created[0] && await rpc(owner, 'gs_record', { record_id: done2.result.created[0] });
  if (created) assert.equal(created.source, rich.id);
  console.log('   meeting suggestion:', msug.model, '·', msug.payload.items.length, 'items →', JSON.stringify(done2.result));
  step(`V2 AI assist via ${sug.model} (${sug.tasks.length} suggestions, brief ${brief.note.length} chars)`);
}
await rejects(rpc(owner, 'gs_ai_assist', { input: { action: 'nope' } }), '22023');

const batchId = crypto.randomUUID();
const created = await rpc(owner, 'gs_task_batch', { input: { action: 'create', request_id: batchId, entries: [{ title: 'B1', note: '', week, status: '미확정' }, { title: 'B2', note: 'n', week: null, status: '미확정' }] } });
assert.equal(created.length, 2);
assert.deepEqual(await rpc(owner, 'gs_task_batch', { input: { action: 'create', request_id: batchId, entries: [{ title: 'B1' }] } }), created);
let project = await rpc(owner, 'gs_project_snapshot');
const b1 = project.tasks.find((t) => t.id === created[0]);
await rpc(owner, 'gs_task_batch', { input: { action: 'update', request_id: crypto.randomUUID(), entries: [{ id: b1.id, version: b1.version, status: '진행 중', person: slot.id }] } });
step('batch create (idempotent) + update');

const nextRound = Math.max(0, ...project.milestones.map((m) => m.round_no)) + 1;
const ms = await rpc(owner, 'gs_milestone_save', { input: { round_no: nextRound, title: '알파', due_on: week, outcome: 'pending', goal: 'g', version: 0 } });
await rejects(rpc(bob, 'gs_milestone_save', { input: { round_no: nextRound + 1, title: 'x', due_on: week, version: 0 } }), '42501');
await rpc(owner, 'gs_save_record', { input: { ...(await rpc(owner, 'gs_record', { record_id: b1.id })), milestoneId: ms.id, history: undefined, version: b1.version + 1 } });
project = await rpc(owner, 'gs_project_snapshot');
assert.equal(project.tasks.find((t) => t.id === b1.id).milestoneId, ms.id);
assert.equal(project.milestoneHistory.length >= 1, true);
step('milestones');

await rpc(owner, 'gs_archive_record', { record_id: created[1], expected: 1, restore: false });
project = await rpc(owner, 'gs_project_snapshot');
assert.ok(project.archived.some((a) => a.id === created[1]));
await rpc(owner, 'gs_archive_record', { record_id: created[1], expected: 2, restore: true });
const hist = await rpc(owner, 'gs_record', { record_id: created[1] });
assert.deepEqual(hist.history.map((h) => h.action), ['restore', 'delete', 'create']);
step('archive / restore / history');

const carried = await rpc(owner, 'gs_save_record', { input: { ...task, id: undefined, version: 0, week: new Date(Date.parse(week) + 7 * 864e5).toISOString().slice(0, 10), status: '미확정', carryFrom: task.id } });
assert.equal(carried.series, task.series);
step('carry over keeps series');

// scrum
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
const goalId = crypto.randomUUID();
await rpc(bob, 'gs_daily_scrum_save', { input: { day: today, phase: 'morning', member_id: slot.id, version: 0, status: 'submitted', content: { goals: [{ id: goalId, text: '목표1', schedule: '오전', taskId: task.id, checklist: [{ text: 'c', done: false }] }] } } });
await rejects(rpc(bob, 'gs_daily_scrum_save', { input: { day: today, phase: 'morning', member_id: snap.viewer.id, version: 0, status: 'draft', content: { goals: [] } } }), '42501');
await rpc(bob, 'gs_daily_scrum_save', { input: { day: today, phase: 'evening', member_id: slot.id, version: 0, status: 'submitted', content: { next: [{ id: crypto.randomUUID(), text: '내일', schedule: '', taskId: '', checklist: [] }], additional: 'x', issues: '', results: [{ goalId, outcome: 'met', note: '완료' }] } } });
let sc = await rpc(bob, 'gs_scrum_snapshot');
const ev = sc.records.find((x) => x.phase === 'evening' && x.member_id === slot.id);
assert.equal(ev.content.results[0].text, '목표1');
const sharedId = crypto.randomUUID();
await rpc(bob, 'gs_scrum_shared_save', { input: { id: sharedId, version: 0, day: today, kind: 'agenda', action: 'save', title: '안건', note: '', url: '', task_id: '', resolved: 'false' } });
await rpc(owner, 'gs_scrum_shared_save', { input: { id: sharedId, version: 1, action: 'archive' } });
sc = await rpc(owner, 'gs_scrum_snapshot');
assert.ok(sc.archived.some((x) => x.id === sharedId));
await rpc(owner, 'gs_scrum_settings_save', { input: { guidance: '안내', morning_start: '09:00', morning_end: '10:00', evening_start: '18:00', evening_end: '19:00', version: sc.settings.version } });
const sh = await rpc(owner, 'gs_scrum_history', { record_topic: 'daily', record_entity: ev.id });
assert.equal(sh.length, 1);
step('daily scrum, shared items, settings, history');

// finance
let fin = await rpc(owner, 'gs_finance_snapshot');
assert.equal(fin.manager, true);
await rpc(owner, 'gs_finance_save_allocations', { input: { version: fin.settings.version, total: 10000000, policy: '정산 기준', reminder_days: 14, allocations: { game_assets: 4000000, production_tools: 3000000, learning: 1000000, testing_operations: 1000000, reserve: 1000000 } } });
await rpc(owner, 'gs_finance_save_round', { input: { id: crypto.randomUUID(), version: 0, round_no: 1, amount: 5000000, scheduled_on: week, status: 'paid', received_on: week } });
const pid = crypto.randomUUID();
let p = await rpc(bob, 'gs_finance_create', { input: { id: pid, title: '에셋 팩', part_id: part, category: 'asset', estimate: 50000, url: 'https://example.com', purpose: '배경', notes: '' } });
assert.equal(p.status, 'pending');
assert.equal(p.budget_category, 'game_assets');
await rejects(rpc(bob, 'gs_finance_transition', { input: { id: pid, version: p.version, action: 'approve' } }), '42501');
p = await rpc(owner, 'gs_finance_transition', { input: { id: pid, version: p.version, action: 'approve', reason: '' } });
p = await rpc(bob, 'gs_finance_transition', { input: { id: pid, version: p.version, action: 'purchase', actual: 48000, purchased_on: today } });
assert.equal(p.purchaser, slot.id);
await rejects(rpc(bob, 'gs_finance_transition', { input: { id: pid, version: p.version, action: 'submit' } }), '55000');
const rid = crypto.randomUUID();
const res = await rpc(bob, 'gs_finance_receipt', { input: { action: 'reserve', id: rid, purchase_id: pid, filename: 'r.png', mime: 'image/png' } });
const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
const up = await bob.storage.from('gs-finance-receipts').upload(res.storage_path, new Blob([png], { type: 'image/png' }), { contentType: 'image/png', upsert: false });
assert.ifError(up.error);
await rpc(bob, 'gs_finance_receipt', { input: { action: 'commit', id: rid, purchase_id: pid } });
const dl = await bob.storage.from('gs-finance-receipts').download(res.storage_path);
assert.ifError(dl.error);
assert.equal((await dl.data.arrayBuffer()).byteLength, png.length);
// bad signature upload is rejected at commit
const rid2 = crypto.randomUUID();
const res2 = await rpc(bob, 'gs_finance_receipt', { input: { action: 'reserve', id: rid2, purchase_id: pid, filename: 'fake.pdf', mime: 'application/pdf' } });
await bob.storage.from('gs-finance-receipts').upload(res2.storage_path, new Blob(['not a pdf'], { type: 'application/pdf' }), { contentType: 'application/pdf' });
await rejects(rpc(bob, 'gs_finance_receipt', { input: { action: 'commit', id: rid2, purchase_id: pid } }), '22023');
p = (await rpc(bob, 'gs_finance_snapshot')).purchases.find((x) => x.id === pid);
p = await rpc(bob, 'gs_finance_transition', { input: { id: pid, version: p.version, action: 'submit' } });
p = await rpc(owner, 'gs_finance_transition', { input: { id: pid, version: p.version, action: 'settle' } });
assert.equal(p.status, 'settled');
p = await rpc(owner, 'gs_finance_transition', { input: { id: pid, version: p.version, action: 'refund', actual: 8000, reason: '부분 환불' } });
assert.equal(p.refund, 8000);
const fh = await rpc(bob, 'gs_finance_history', { purchase: pid });
assert.ok(fh.length >= 6);
step('finance: request → approve → purchase → receipt (R2) → submit → settle → refund');

// bulk + manage + subscription
const ids = [crypto.randomUUID(), crypto.randomUUID()];
for (const id of ids) await rpc(bob, 'gs_finance_create', { input: { id, title: 'AI ' + id.slice(0, 4), category: 'ai', estimate: 20000, purpose: '도구' } });
fin = await rpc(owner, 'gs_finance_snapshot');
await rpc(owner, 'gs_finance_bulk_approve', { input: { reason: '일괄', requests: ids.map((id) => ({ id, version: fin.purchases.find((x) => x.id === id).version })) } });
fin = await rpc(owner, 'gs_finance_snapshot');
const ai = fin.purchases.find((x) => x.id === ids[0]);
const nextMonth = new Date(Date.parse(today) + 30 * 864e5).toISOString().slice(0, 10);
assert.equal(ai.status, 'approved');
await rpc(owner, 'gs_finance_subscription', { input: { purchase_id: ai.id, purchaser: slot.id, plan: 'Pro', amount: 20000, start_date: today, next_date: nextMonth, state: 'active', auto_renew: true, notes: '' } });
const cycle = await rpc(bob, 'gs_finance_create', { input: { id: crypto.randomUUID(), subscription_id: ai.id, title: 'AI 2회차', category: 'ai', vendor: 'v', estimate: 20000, assignee: slot.id, purchaser: slot.id, subscription_cycle: nextMonth, purpose: '구독', retrospective: false } });
assert.equal(cycle.subscription_id, ai.id);
const other = fin.purchases.find((x) => x.id === ids[1]);
const undone = await rpc(owner, 'gs_finance_manage', { input: { action: 'undo_approval', id: other.id, version: other.version, reason: '재검토' } });
const cancelled = await rpc(bob, 'gs_finance_transition', { input: { id: other.id, version: undone.version, action: 'cancel' } });
const deleted = await rpc(owner, 'gs_finance_manage', { input: { action: 'delete', id: other.id, version: cancelled.version, reason: '테스트' } });
assert.equal(deleted.purge_eligible, true);
await rpc(owner, 'gs_finance_manage', { input: { action: 'purge', id: other.id, version: deleted.version, reason: '테스트 데이터', basis: 'test', confirm: '영구 삭제' } });
assert.equal((await rpc(owner, 'gs_finance_purge_log')).length >= 1, true);
await rpc(owner, 'gs_finance_config', { input: { action: 'role', member_id: slot.id, enabled: true, version: (await rpc(owner, 'gs_finance_snapshot')).settings.version } });
assert.equal((await rpc(bob, 'gs_finance_snapshot')).manager, true);
step('bulk approve, subscription cycle, undo/delete/purge, finance role');

const backup = await rpc(owner, 'gs_export');
assert.ok(backup.records.length >= 5 && backup.finance.receipts.length >= 1);
await rejects(rpc(bob, 'gs_export'), '42501');
step('export (manager only)');

// session refresh + password change
const { data: sess } = await bob.auth.getSession();
const { data: refreshed, error: refErr } = await bob.auth.refreshSession({ refresh_token: sess.session.refresh_token });
assert.ifError(refErr);
assert.ok(refreshed.session.access_token);
const upd = await bob.auth.updateUser({ password: 'new-bob-password-1' });
assert.ifError(upd.error);
const relog = await client().auth.signInWithPassword({ email: bobEmail, password: 'new-bob-password-1' });
assert.ifError(relog.error);
step('refresh token + password change');

// Google sign-in endpoints (the full Google round trip needs real OAuth credentials)
const settingsRes = await (await fetch(`${BASE}/auth/v1/settings`)).json();
assert.equal(typeof settingsRes.external.google, 'boolean');
const authz = await fetch(`${BASE}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(BASE + '/')}`, { redirect: 'manual' });
const authzTo = authz.headers.get('location') || '';
if (settingsRes.external.google) {
  assert.equal(authz.status, 302);
  assert.ok(authzTo.startsWith('https://accounts.google.com/'), authzTo);
  assert.match(authz.headers.get('set-cookie') || '', /aw_oauth=.+HttpOnly/);
} else {
  assert.ok(authzTo.includes('#error=') && authzTo.startsWith(BASE + '/'), authzTo);
}
const evil = await fetch(`${BASE}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent('https://evil.example/')}`, { redirect: 'manual' });
assert.ok((evil.headers.get('location') || '').startsWith(BASE + '/'), 'redirect_to must stay on this origin');
const forged = await fetch(`${BASE}/auth/v1/callback?state=forged.state&code=x`, { redirect: 'manual' });
assert.equal(forged.status, 303);
assert.ok((forged.headers.get('location') || '').includes('error=access_denied'));
step(`Google sign-in endpoints (configured: ${settingsRes.external.google}) — safe redirects, forged state rejected`);

console.log('\nAll e2e checks passed.');
