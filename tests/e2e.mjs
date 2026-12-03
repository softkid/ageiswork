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
  await rejects(rpc(owner, 'gs_workspace_setup', { input: { title: 'P', brand: 'T', owner_name: 'O', parts: ['a'], preset: 'nope' } }), '22023');
  await rejects(rpc(owner, 'gs_workspace_setup', { input: { title: 'P', brand: 'T', owner_name: 'O', parts: ['a'], preset: 'startup', milestones: [{ title: 'MVP', due_on: '' }] } }), '22007');
  // V2 clients send one `milestone` and no preset → 'game' (today's behaviour).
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
  assert.equal(snap.settings.preset, 'game');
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
// V3.1 preset (F6): saved when sent, kept when not.
await rejects(rpc(owner, 'gs_save_settings', { input: { title: snap.settings.title, brand: snap.settings.brand, preset: 'nope' } }), '22023');
await rpc(owner, 'gs_save_settings', { input: { title: snap.settings.title, brand: snap.settings.brand, evidence_policy: 'strict', preset: 'startup' } });
assert.equal((await rpc(owner, 'gs_home')).settings.preset, 'startup');
await rpc(owner, 'gs_save_settings', { input: { title: snap.settings.title, brand: snap.settings.brand, evidence_policy: 'strict' } });
assert.equal((await rpc(owner, 'gs_home')).settings.preset, 'startup');
await rpc(owner, 'gs_save_settings', { input: { title: snap.settings.title, brand: snap.settings.brand, evidence_policy: 'strict', preset: 'game' } });
step('V3.1 preset in settings');
// V4.3: team UI templates were removed; the setting still reads, the save RPC is gone.
const ws = (await rpc(owner, 'gs_home')).settings;
assert.ok(typeof ws.theme === 'string');
await rejects(rpc(owner, 'gs_save_theme', { input: { theme: 'slate' } }));
step('V4.3 templates removed: gs_save_theme no longer exists');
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

// V2 · Workers AI assist (PRD F9) — only when explicitly enabled, it calls the real model
if (process.env.AI_E2E === '1') {
  const rich = await rpc(owner, 'gs_save_record', { input: { kind: '회의록', title: '스프린트 계획 회의', date: week, week, version: 0, status: '미확정', meeting: {
    type: 'planning', time: '14:00', agenda: '로그인 화면 개편, 결제 오류 대응',
    decisions: '로그인 화면은 다음 주까지 시안을 확정한다.', pending: '',
    followup: `- Bob: 결제 오류 로그 분석 후 원인 공유\n- 로그인 화면 시안 작성\n- ${loose.title} 계속 진행`, attendees: [slot.id], sharedIds: [] } } });
  // Meeting follow-ups land in the suggestion inbox (PRD-v3 F3); asking again reuses them.
  const sug = await rpc(owner, 'gs_ai_assist', { input: { action: 'meeting_tasks', record_id: rich.id } });
  assert.ok(Array.isArray(sug.suggestions) && sug.suggestions.length >= 1, 'expected AI suggestions');
  assert.ok(sug.suggestions.every((x) => x.kind === 'meeting_followup' && x.payload.title && x.payload.title.length <= 160 && x.evidence[0].id === rich.id));
  console.log('   AI suggestions:', sug.suggestions.map((x) => `${x.payload.title}${x.payload.existing_task_id ? ' (기존)' : ''}`).join(' | '));
  const again = await rpc(owner, 'gs_suggestions', { input: { action: 'meeting', record_id: rich.id } });
  assert.equal(again.cached, true);
  const brief = await rpc(owner, 'gs_ai_assist', { input: { action: 'weekly_brief', week } });
  assert.ok(brief.note.length > 0);
  assert.match(sug.model, /^(KRAFTON Raon|Workers AI) · /);
  // 펄스 핵심 변화 (PRD-v3 F4): every change cites at least one real record.
  const pulse = await rpc(owner, 'gs_ai_assist', { input: { action: 'pulse_changes' } });
  assert.ok(pulse.changes.length >= 1 && pulse.changes.length <= 3);
  assert.ok(pulse.changes.every((c) => c.text && c.ids.length && ['good', 'late', 'active'].includes(c.tone)));
  console.log('   AI pulse:', pulse.changes.map((c) => c.text).join(' | '));
  step(`V2 AI assist via ${sug.model} (${sug.suggestions.length} suggestions, brief ${brief.note.length} chars, pulse ${pulse.changes.length})`);
} else {
  await rejects(rpc(owner, 'gs_ai_assist', { input: { action: 'pulse_changes' } }), '0A000');
}
await rejects(rpc(bob, 'gs_ai_assist', { input: { action: 'pulse_changes' } }), '42501');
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

// V3 · member home in one RPC (PRD-v3 F1, §7)
const rec = (input) => rpc(owner, 'gs_save_record', { input: { week, status: '미확정', priority: '미지정', category: '개발', workType: '개발', version: 0, coowners: [], collabPeople: [], collabParts: [], relatedTasks: [], ...input } });
const homeTodo = await rec({ kind: '태스크', title: `홈 할 일 ${tag}`, person: slot.id });
const homeDone = await rec({ kind: '태스크', title: `홈 완료 ${tag}`, person: slot.id, status: '완료', evidence: 'ok' });
const homeArchived = await rec({ kind: '태스크', title: `홈 보관 ${tag}`, person: slot.id });
await rpc(owner, 'gs_archive_record', { record_id: homeArchived.id, expected: homeArchived.version, restore: false });
const homeAsk = await rec({ kind: '협업 확인', title: `홈 협업 요청 ${tag}`, collabPeople: [slot.id] });
const homeOtherDone = await rec({ kind: '태스크', title: `남의 완료 ${tag}`, status: '완료', evidence: 'ok' });
const homeOther = await rec({ kind: '미해결 이슈', title: `남의 이슈 ${tag}` });
const homeDecision = await rec({ kind: '주요 결정', title: `홈 결정 ${tag}` });
const bobHome = await rpc(bob, 'gs_home');
const idSet = (list) => new Set(list.map((x) => x.id));
assert.equal(bobHome.viewer.id, slot.id);
assert.equal(bobHome.home.today, today);
assert.ok(idSet(bobHome.home.tasks).has(homeTodo.id), 'open task assigned to me');
assert.equal(bobHome.home.tasks.find((x) => x.id === homeDone.id)?.status, '완료', 'recently changed done task stays for 알림');
assert.ok(!idSet(bobHome.home.tasks).has(homeArchived.id) && !idSet(bobHome.home.records).has(homeArchived.id), 'archived records are left out');
assert.ok(idSet(bobHome.home.records).has(homeAsk.id), 'collaboration request to me');
assert.ok(!idSet(bobHome.home.records).has(homeOther.id), 'unrelated records are left out');
assert.ok(!idSet(bobHome.home.records).has(homeDecision.id), 'members do not get the decision queue');
assert.deepEqual(bobHome.home.checkin.records.map((x) => x.phase).sort(), ['evening', 'morning']);
assert.equal(bobHome.home.checkin.settings.morning_start.slice(0, 5), '09:00');
assert.ok(bobHome.taskRefs.some((x) => x.id === homeTodo.id) && bobHome.refs.some((x) => x.id === meeting.id));
assert.ok(bobHome.people.every((p) => p.id === slot.id || p.email === ''), 'members do not see other e-mails');
assert.ok(Array.isArray(bobHome.home.milestones) && bobHome.home.milestones.length > 0);
const ownerHome = await rpc(owner, 'gs_home');
assert.ok(idSet(ownerHome.home.records).has(homeDecision.id), 'managers get decisions waiting');
assert.ok(idSet(ownerHome.home.tasks).has(homeTodo.id), 'open team tasks (duplicate check on quick add)');
assert.ok(!idSet(ownerHome.home.tasks).has(homeOtherDone.id), 'done tasks not mine are left out');
step('V3 gs_home: my open tasks, requests, decisions (managers), check-ins, pickers');

// V3 · AI 제안함 (PRD-v3 F3): suggestions are applied / dismissed by a person, with audit `via`
assert.deepEqual(ownerHome.settings.ai_kinds, { stalled: true, meeting_followup: true, checkin_carry: true });
assert.ok(Array.isArray(ownerHome.home.suggestions));
// checkin_carry: unfinished goals in a submitted evening check-in → carry to the next workday
const g1 = crypto.randomUUID(), g2 = crypto.randomUUID();
await rpc(owner, 'gs_daily_scrum_save', { input: { day: today, phase: 'morning', member_id: ownerHome.viewer.id, version: 0, status: 'submitted', content: { goals: [
  { id: g1, text: `이월할 목표 ${tag}`, schedule: '', taskId: homeTodo.id, checklist: [] }, { id: g2, text: '끝낸 목표', schedule: '', taskId: '', checklist: [] }] } } });
await rpc(owner, 'gs_daily_scrum_save', { input: { day: today, phase: 'evening', member_id: ownerHome.viewer.id, version: 0, status: 'submitted', content: {
  results: [{ goalId: g1, outcome: 'partial', note: '반쯤' }, { goalId: g2, outcome: 'met', note: '' }], additional: '', issues: '', next: [] } } });
let ownerSugs = await rpc(owner, 'gs_suggestions', { input: { action: 'list' } });
const carry = ownerSugs.find((x) => x.kind === 'checkin_carry');
assert.ok(carry, 'checkin_carry suggestion');
assert.equal(carry.model, 'rule');
assert.deepEqual(carry.payload.goals.map((g) => g.text), [`이월할 목표 ${tag}`]);
assert.ok(carry.payload.to_day > today);
await rejects(rpc(bob, 'gs_suggestions', { input: { action: 'apply', id: carry.id } }), '42501');
const applied = await rpc(owner, 'gs_suggestions', { input: { action: 'apply', id: carry.id } });
assert.equal(applied.status, 'applied');
await rejects(rpc(owner, 'gs_suggestions', { input: { action: 'apply', id: carry.id } }), '55000');
const scAfter = await rpc(owner, 'gs_scrum_snapshot');
const nextMorning = scAfter.records.find((x) => x.day === carry.payload.to_day && x.phase === 'morning' && x.member_id === ownerHome.viewer.id);
assert.equal(nextMorning.status, 'draft');
assert.ok(nextMorning.content.goals.some((g) => g.text === `이월할 목표 ${tag}` && g.taskId === homeTodo.id && g.origin.startsWith('carry:')));
assert.equal((await rpc(owner, 'gs_scrum_history', { record_topic: 'daily', record_entity: nextMorning.id }))[0].via, carry.id);
// switched off by a manager → no new suggestion; settings saves without ai_kinds keep the switches
await rpc(owner, 'gs_save_settings', { input: { title: snap.settings.title, brand: snap.settings.brand, evidence_policy: 'strict', ai_kinds: { checkin_carry: false }, ai_provider: 'workers' } });
await rpc(owner, 'gs_save_settings', { input: { title: snap.settings.title, brand: snap.settings.brand, evidence_policy: 'strict' } });
const offSettings = (await rpc(owner, 'gs_home')).settings;
assert.deepEqual([offSettings.ai_kinds.checkin_carry, offSettings.ai_kinds.stalled, offSettings.ai_provider], [false, true, 'workers']);
await rejects(rpc(owner, 'gs_save_settings', { input: { title: 'a', brand: 'b', ai_provider: 'raon-only' } }), '22023');
await rpc(owner, 'gs_save_settings', { input: { title: snap.settings.title, brand: snap.settings.brand, ai_kinds: { checkin_carry: true }, ai_provider: 'auto' } });
// meeting follow-ups need AI
if (process.env.AI_E2E !== '1') await rejects(rpc(owner, 'gs_suggestions', { input: { action: 'meeting', record_id: meeting.id } }), '0A000');
// stalled (server started with STALL_HOURS=0): issue / help / dismiss / mute
if (process.env.STALL_E2E === '1') {
  const homeNow = (await rpc(bob, 'gs_home')).home.tasks.find((x) => x.id === homeTodo.id);
  await rpc(bob, 'gs_save_record', { input: { ...homeNow, status: '진행 중' } });
  let bobSugs = (await rpc(bob, 'gs_home')).home.suggestions;
  const stalled = bobSugs.find((x) => x.kind === 'stalled' && x.target_id === homeTodo.id);
  assert.ok(stalled, 'stalled suggestion for my 진행 중 task');
  assert.equal(stalled.evidence[0].id, homeTodo.id);
  await rejects(rpc(bob, 'gs_suggestions', { input: { action: 'apply', id: stalled.id, choice: 'help', people: [] } }), '22023');
  const issue = await rpc(bob, 'gs_suggestions', { input: { action: 'apply', id: stalled.id, choice: 'issue', note: '디자인 확정 대기' } });
  assert.equal(issue.status, 'applied');
  const issueRec = await rpc(bob, 'gs_record', { record_id: issue.result.record_id });
  assert.deepEqual([issueRec.kind, issueRec.relatedTasks, issueRec.person, issueRec.history[0].via], ['미해결 이슈', [homeTodo.id], slot.id, stalled.id]);
  // the task changes → the next stalled suggestion is new; dismiss it, then mute the kind
  const t2 = (await rpc(bob, 'gs_home')).home.tasks.find((x) => x.id === homeTodo.id);
  await rpc(bob, 'gs_save_record', { input: { ...t2, note: '메모 추가' } });
  bobSugs = (await rpc(bob, 'gs_home')).home.suggestions;
  const again = bobSugs.find((x) => x.kind === 'stalled' && x.target_id === homeTodo.id);
  assert.ok(again && again.id !== stalled.id);
  await rpc(bob, 'gs_suggestions', { input: { action: 'dismiss', id: again.id } });
  assert.ok(!(await rpc(bob, 'gs_home')).home.suggestions.some((x) => x.id === again.id));
  await rpc(bob, 'gs_suggestions', { input: { action: 'mute', kind: 'stalled' } });
  assert.deepEqual((await rpc(bob, 'gs_home')).viewer.ai_muted, ['stalled']);
  await rpc(bob, 'gs_suggestions', { input: { action: 'unmute', kind: 'stalled' } });
  step('V3 AI 제안함: check-in carry, stalled (issue / dismiss / mute), switches, audit via');
} else {
  step('V3 AI 제안함: check-in carry, switches, audit via (stalled: set STALL_E2E=1 with STALL_HOURS=0)');
}

// V3 · 리드와 DRI (PRD-v3 F5): leads confirm / edit in their parts; DRI can edit; settings stay manager-only
const [leadPart, otherPart] = snap.parts.map((p) => p.id);
let bobRow = (await rpc(owner, 'gs_home')).people.find((p) => p.id === slot.id);
await rpc(owner, 'gs_save_directory', { input: { kind: 'people', id: slot.id, version: bobRow.version, name: bobRow.name, email: bobRow.email, position: bobRow.position, active: true, operations: [], development: bobRow.development, lead_parts: [leadPart, 'nope'] } });
bobRow = (await rpc(owner, 'gs_home')).people.find((p) => p.id === slot.id);
assert.deepEqual(bobRow.lead_parts, [leadPart]);
await rpc(owner, 'gs_save_directory', { input: { kind: 'people', id: slot.id, version: bobRow.version, name: bobRow.name, email: bobRow.email, position: '리드', active: true, operations: [], development: bobRow.development } });
const bobAsLead = await rpc(bob, 'gs_home');
assert.deepEqual([bobAsLead.viewer.lead_parts, bobAsLead.people.find((p) => p.id === slot.id).lead_parts], [[leadPart], [leadPart]], 'lead parts kept when not sent');
const decIn = await rec({ kind: '주요 결정', title: `리드 파트 결정 ${tag}`, part: leadPart });
const decOut = await rec({ kind: '주요 결정', title: `다른 파트 결정 ${tag}`, part: otherPart });
const bobHomeLead = await rpc(bob, 'gs_home');
assert.ok(idSet(bobHomeLead.home.records).has(decIn.id), 'lead sees decisions of their part waiting');
assert.ok(!idSet(bobHomeLead.home.records).has(decOut.id), 'not other parts');
const confirmed = await rpc(bob, 'gs_save_record', { input: { ...decIn, status: '확정', evidence: '리드 확인' } });
assert.equal(confirmed.status, '확정');
await rejects(rpc(bob, 'gs_save_record', { input: { ...decOut, status: '확정', evidence: 'x' } }), '42501');
const ownersTask = await rec({ kind: '태스크', title: `리드 파트 태스크 ${tag}`, part: leadPart, person: ownerHome.viewer.id, status: '진행 중' });
const leadEdit = await rpc(bob, 'gs_save_record', { input: { ...ownersTask, priority: '높음' } });
assert.equal(leadEdit.priority, '높음');
await rejects(rpc(bob, 'gs_milestone_save', { input: { round_no: 98, title: 'x', due_on: week, version: 0 } }), '42501');
await rejects(rpc(bob, 'gs_save_settings', { input: { title: 'x', brand: 'y' } }), '42501');
// DRI: set on tasks / decisions only; the DRI can edit and gets the record in 나에게 온 요청
const driDecision = await rec({ kind: '주요 결정', title: `DRI 결정 ${tag}`, part: otherPart, dri: slot.id });
const driIssue = await rec({ kind: '미해결 이슈', title: `DRI 없는 이슈 ${tag}`, dri: slot.id });
assert.deepEqual([driDecision.dri, driIssue.dri], [slot.id, '']);
assert.ok(idSet((await rpc(bob, 'gs_home')).home.records).has(driDecision.id));
const driEdit = await rpc(bob, 'gs_save_record', { input: { ...driDecision, note: 'DRI 메모' } });
assert.equal(driEdit.note, 'DRI 메모');
await rejects(rpc(bob, 'gs_save_record', { input: { ...driEdit, status: '확정', evidence: 'x' } }), '42501');
// V3.1 squad goals (F8): managers and the squad lead manage; tasks link with goalId
const goalA = await rpc(bob, 'gs_goals', { input: { action: 'save', part_id: leadPart, title: `리드 목표 ${tag}`, period: '2027 Q1', metrics: [{ name: 'WAU', current: 120, target: '400', unit: '명' }, { name: '' }] } });
assert.deepEqual([goalA.part_id, goalA.metrics], [leadPart, [{ name: 'WAU', current: 120, target: 400, unit: '명' }]]);
await rejects(rpc(bob, 'gs_goals', { input: { action: 'save', part_id: otherPart, title: 'x' } }), '42501');
await rejects(rpc(owner, 'gs_goals', { input: { action: 'save', part_id: otherPart, title: 'x', metrics: [1, 2, 3, 4].map((n) => ({ name: 'm' + n })) } }), '22023');
await rejects(rpc(owner, 'gs_goals', { input: { action: 'save', part_id: otherPart, title: 'x', metrics: [{ name: 'm', target: 'abc' }] } }), '22023');
await rejects(rpc(owner, 'gs_goals', { input: { action: 'save', id: goalA.id, version: goalA.version - 1, title: 'y' } }), '40001');
const goalB = await rpc(owner, 'gs_goals', { input: { action: 'save', id: goalA.id, version: goalA.version, title: `리드 목표 ${tag}`, metrics: [{ ...goalA.metrics[0], current: 150 }] } });
assert.equal(goalB.metrics[0].current, 150);
assert.ok((await rpc(bob, 'gs_home')).goals.some((g) => g.id === goalA.id), 'goals in the home header');
const goalTask = await rec({ kind: '태스크', title: `목표 태스크 ${tag}`, part: leadPart, goalId: goalA.id });
const noGoal = await rec({ kind: '주요 결정', title: `목표 없는 결정 ${tag}`, goalId: goalA.id });
const badGoal = await rec({ kind: '태스크', title: `없는 목표 ${tag}`, goalId: crypto.randomUUID() });
assert.deepEqual([goalTask.goalId, noGoal.goalId, badGoal.goalId], [goalA.id, '', '']);
const archived = await rpc(bob, 'gs_goals', { input: { action: 'archive', id: goalA.id, version: goalB.version } });
assert.equal(archived.archived, true);
assert.ok(!(await rpc(bob, 'gs_home')).goals.some((g) => g.id === goalA.id));
const keptLink = await rpc(owner, 'gs_save_record', { input: { ...goalTask, priority: '높음' } });
assert.equal(keptLink.goalId, goalA.id, 'link to an archived goal is kept');
assert.equal((await rec({ kind: '태스크', title: `보관 목표 새 연결 ${tag}`, goalId: goalA.id })).goalId, '', 'no new links to an archived goal');
step('V3.1 squad goals: lead/manager only, metrics, task link, archive keeps links');

// V3.1 investor update links (F9): manager only, public read-only page, escaped, revocable
await rejects(rpc(bob, 'gs_share_links', { input: { action: 'list' } }), '42501');
await rejects(rpc(owner, 'gs_share_links', { input: { action: 'create', title: 't', body: 'b', days: 91 } }), '22023');
await rejects(rpc(owner, 'gs_share_links', { input: { action: 'create', title: 't', body: '' } }), '22023');
const shared = await rpc(owner, 'gs_share_links', { input: { action: 'create', title: `업데이트 ${tag}`, body: '요약 <script>alert(1)</script>\n\n## 지표\n- WAU 150명', days: 7 } });
assert.match(shared.path, /^\/share\/[A-Za-z0-9_-]{32}$/);
assert.equal(shared.status, 'active');
let pageRes = await fetch(BASE + shared.path);
let html = await pageRes.text();
assert.equal(pageRes.status, 200);
assert.ok(html.includes(`업데이트 ${tag}`) && html.includes('<h2>지표</h2>') && html.includes('<li>WAU 150명</li>'));
assert.ok(!html.includes('<script>') && html.includes('&lt;script&gt;'), 'body is escaped');
assert.match(pageRes.headers.get('content-security-policy'), /default-src 'none'/);
assert.equal(pageRes.headers.get('x-robots-tag'), 'noindex, nofollow');
const listed = (await rpc(owner, 'gs_share_links', { input: { action: 'list' } })).find((l) => l.id === shared.id);
assert.equal(listed.views, 1);
assert.equal(listed.path, undefined, 'the token is not listed again');
assert.equal((await fetch(BASE + '/share/' + 'x'.repeat(32))).status, 404);
assert.ok(html.includes('<html lang="ko">') && html.includes('읽기 전용 공유 페이지'));
{ // v4: a page published from the English app has an English frame
  const ownerToken = (await owner.auth.getSession()).data.session.access_token;
  const enRes = await fetch(`${BASE}/rest/v1/rpc/gs_share_links`, { method: 'POST', headers: { authorization: `Bearer ${ownerToken}`, apikey: 'ageiswork-public', 'content-type': 'application/json', 'x-pulse-lang': 'en' },
    body: JSON.stringify({ input: { action: 'create', title: `Update ${tag}`, body: 'Summary', days: 7 } }) });
  const enLink = await enRes.json();
  const enHtml = await (await fetch(BASE + enLink.path)).text();
  assert.ok(enHtml.includes('<html lang="en">') && enHtml.includes('Read-only page, open until') && enHtml.includes('Shared '));
  await rpc(owner, 'gs_share_links', { input: { action: 'revoke', id: enLink.id } });
}
await rpc(owner, 'gs_share_links', { input: { action: 'revoke', id: shared.id } });
pageRes = await fetch(BASE + shared.path);
assert.equal(pageRes.status, 404);
assert.ok(!(await pageRes.text()).includes(`업데이트 ${tag}`));
if (process.env.AI_E2E !== '1') await rejects(rpc(owner, 'gs_ai_assist', { input: { action: 'investor_update', facts: '이번 주 3건 완료' } }), '0A000');
await rejects(rpc(bob, 'gs_ai_assist', { input: { action: 'investor_update', facts: 'x' } }), '42501');
step('V3.1 investor update links: manager only, escaped public page, views, revoke');

// V3.2 recognition: thank-you cards (validation, 3/day, delete rights) and rule badges
await rejects(rpc(bob, 'gs_recognition', { input: { action: 'kudos', to: slot.id, sticker: 'thanks', message: '나에게 칭찬' } }), '22023');
await rejects(rpc(bob, 'gs_recognition', { input: { action: 'kudos', to: ownerHome.viewer.id, sticker: 'nope', message: '고마워요 정말' } }), '22023');
await rejects(rpc(bob, 'gs_recognition', { input: { action: 'kudos', to: ownerHome.viewer.id, sticker: 'thanks', message: '고마' } }), '22023');
const kudosIds = [];
for (let i = 0; i < 3; i++) kudosIds.push((await rpc(bob, 'gs_recognition', { input: { action: 'kudos', to: ownerHome.viewer.id, sticker: 'helper', message: `리뷰 도와줘서 고마워요 ${i}`, record_id: goalTask.id } })).id);
await rejects(rpc(bob, 'gs_recognition', { input: { action: 'kudos', to: ownerHome.viewer.id, sticker: 'thanks', message: '네 번째 칭찬' } }), '53400');
const board = await rpc(owner, 'gs_recognition', { input: { action: 'board' } });
assert.ok(kudosIds.every((id) => board.kudos.some((k) => k.id === id && k.from === slot.id && k.record_id === goalTask.id)));
assert.equal((await rpc(bob, 'gs_recognition', { input: { action: 'board' } })).kudos_left_today, 0);
await rpc(owner, 'gs_recognition', { input: { action: 'kudos_delete', id: kudosIds[0] } });
const ownerKudos = await rpc(owner, 'gs_recognition', { input: { action: 'kudos', to: slot.id, sticker: 'quality', message: '꼼꼼한 마무리 고마워요' } });
await rejects(rpc(bob, 'gs_recognition', { input: { action: 'kudos_delete', id: ownerKudos.id } }), '42501');
// Badges: three tasks finished within their due date → 약속 지킴이 + 빠른 마무리 (+ 첫 완료)
const todaySeoul = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
for (let i = 0; i < 3; i++) await rec({ kind: '태스크', title: `배지 태스크 ${i} ${tag}`, person: slot.id, due: todaySeoul, status: '완료', evidence: '검수 완료' });
const bobBadges = (await rpc(bob, 'gs_home')).home.badges.filter((a) => a.member_id === slot.id).map((a) => a.badge);
for (const b of ['first_done', 'on_time', 'fast_finisher']) assert.ok(bobBadges.includes(b), `badge ${b}`);
const again = (await rpc(bob, 'gs_home')).home.badges.filter((a) => a.member_id === slot.id && a.badge === 'on_time');
assert.equal(again.length, 1, 'a badge is awarded once per period');
step('V3.2 recognition: thank-you cards (rules, daily limit, delete rights), badges once per period');
const shift = (d, n) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
// V3.2 performance rewards (F15): manager-only shares and amounts; members see team totals only.
await rejects(rpc(bob, 'gs_rewards', { input: { action: 'get' } }), '42501');
await rejects(rpc(bob, 'gs_rewards', { input: { action: 'compute', from: todaySeoul, to: todaySeoul } }), '42501');
let rw = await rpc(owner, 'gs_rewards', { input: { action: 'get' } });
assert.equal(rw.money.pool, null);
await rejects(rpc(owner, 'gs_rewards', { input: { action: 'save_settings', version: rw.settings.version, pool_percent: 120 } }), '22023');
await rejects(rpc(owner, 'gs_rewards', { input: { action: 'save_settings', version: rw.settings.version - 1, pool_percent: 10 } }), '40001');
rw = await rpc(owner, 'gs_rewards', { input: { action: 'save_settings', version: rw.settings.version, period_label: '2026 하반기', target_revenue: 1000000000, actual_revenue: 800000000, net_profit: 200000000, pool_percent: 10, equity_pool_percent: 5, valuation: 10000000000, show_team: true } });
assert.deepEqual([rw.money.achievement, rw.money.pool, rw.money.pool_at_target, rw.money.team_equity_value], [0.8, 20000000, 25000000, 500000000]);
const teamView = await rpc(bob, 'gs_rewards', { input: { action: 'summary' } });
assert.deepEqual(Object.keys(teamView).sort(), ['achievement', 'base_percent', 'next_tier', 'period_label', 'pool', 'pool_at_target', 'pool_percent_now', 'shown', 'team_equity_value', 'tiers']);
const computed = await rpc(owner, 'gs_rewards', { input: { action: 'compute', from: shift(todaySeoul, -30), to: todaySeoul } });
const bobRowScore = computed.rows.find((r) => r.member_id === slot.id);
assert.ok(bobRowScore.score > 0 && bobRowScore.detail.tasks >= 3 && bobRowScore.detail.kudos >= 1, 'auto score counts tasks and kudos');
const pctSum = computed.rows.reduce((t, r) => t + r.pct, 0);
assert.ok(Math.abs(pctSum - 100) <= 0.5);
const adjusted = computed.rows.map((r) => ({ member_id: r.member_id, final_pct: r.pct, reason: '' }));
const mover = adjusted.find((r) => r.member_id === slot.id);
const peer = adjusted.find((r) => r.member_id !== slot.id && r.final_pct >= 1);
mover.final_pct = Math.round((mover.final_pct + 1) * 10) / 10;
peer.final_pct = Math.round((peer.final_pct - 1) * 10) / 10;
await rejects(rpc(owner, 'gs_rewards', { input: { action: 'save_round', label: '하반기', from: shift(todaySeoul, -30), to: todaySeoul, rows: adjusted } }), '22023'); // reasons missing
mover.reason = '기록 밖 리뷰 지원'; peer.reason = '휴가 기간 반영';
await rejects(rpc(owner, 'gs_rewards', { input: { action: 'save_round', label: '하반기', from: shift(todaySeoul, -30), to: todaySeoul, rows: adjusted.map((r) => r === mover ? { ...r, final_pct: r.final_pct + 5 } : r) } }), '22023'); // sum ≠ 100
let round = await rpc(owner, 'gs_rewards', { input: { action: 'save_round', label: '하반기', from: shift(todaySeoul, -30), to: todaySeoul, rows: adjusted } });
assert.equal(round.status, 'draft');
round = await rpc(owner, 'gs_rewards', { input: { action: 'save_round', id: round.id, version: round.version, label: '하반기 확정', from: shift(todaySeoul, -30), to: todaySeoul, rows: adjusted, confirm: true } });
assert.equal(round.status, 'confirmed');
assert.equal(round.money.pool, 20000000);
await rejects(rpc(owner, 'gs_rewards', { input: { action: 'save_round', id: round.id, version: round.version, label: 'x', from: todaySeoul, to: todaySeoul, rows: adjusted } }), '55000');
await rejects(rpc(owner, 'gs_rewards', { input: { action: 'delete_round', id: round.id } }), '55000');
rw = await rpc(owner, 'gs_rewards', { input: { action: 'save_settings', version: rw.settings.version, pool_percent: 10, show_team: false } });
assert.deepEqual(await rpc(bob, 'gs_rewards', { input: { action: 'summary' } }), { shown: false });
step('V3.2 rewards: manager-only shares, adjust with reasons, confirm freezes, members see team totals only');
// V3.4 incentives: bonus tiers (F20), vesting (F19), perks (F17), quarterly retro (F18)
rw = await rpc(owner, 'gs_rewards', { input: { action: 'get' } });
rw = await rpc(owner, 'gs_rewards', { input: { action: 'save_settings', version: rw.settings.version, target_revenue: 1000000000, actual_revenue: 800000000, net_profit: 200000000, pool_percent: 5, show_team: true } });
await rejects(rpc(bob, 'gs_rewards', { input: { action: 'save_incentives', version: rw.settings.version } }), '42501');
await rejects(rpc(owner, 'gs_rewards', { input: { action: 'save_incentives', version: rw.settings.version, tiers: [{ at: 80, percent: 12 }, { at: 100, percent: 8 }] } }), '22023'); // must not decrease
await rejects(rpc(owner, 'gs_rewards', { input: { action: 'save_incentives', version: rw.settings.version, vest_months: 12, vest_cliff: 13 } }), '22023');
rw = await rpc(owner, 'gs_rewards', { input: { action: 'save_incentives', version: rw.settings.version, tiers: [{ at: 100, percent: 12 }, { at: 80, percent: 8 }, { at: 120, percent: 15 }],
  points_kudos: 10, points_badge: 20, vest_units: 10000, vest_unit: '주', vest_months: 12, vest_cliff: 0 } });
assert.deepEqual(rw.settings.tiers.map((t) => t.at), [80, 100, 120]);
assert.equal(rw.money.pool_percent_now, 8, 'achievement 80% → tier 8%');
assert.equal(rw.money.pool, 16000000);
assert.deepEqual([rw.money.next_tier.at, rw.money.next_tier.revenue_gap, rw.money.next_tier.pool], [100, 200000000, 30000000]);
// the confirmed round above was confirmed before vesting existed → no grants; a new round grants by share
rw = await rpc(owner, 'gs_rewards', { input: { action: 'get' } });
assert.equal(rw.vesting.length, 0);
const vestRound = await rpc(owner, 'gs_rewards', { input: { action: 'save_round', label: '베스팅 라운드', from: shift(todaySeoul, -30), to: shift(todaySeoul, -62 + 1), rows: adjusted, confirm: true } }).catch((e) => e);
assert.equal(vestRound.code, '22023', 'end before start is rejected');
await rpc(owner, 'gs_rewards', { input: { action: 'save_round', label: '베스팅 라운드', from: shift(todaySeoul, -100), to: shift(todaySeoul, -70), rows: adjusted.map((r) => ({ ...r, reason: r.reason || '이전 분기 기준' })), confirm: true } });
rw = await rpc(owner, 'gs_rewards', { input: { action: 'get' } });
const bobVest = rw.vesting.find((v) => v.member_id === slot.id);
assert.equal(bobVest.granted, Math.round(10000 * mover.final_pct / 100));
assert.equal(bobVest.vested, Math.floor(bobVest.granted * 2 / 12), 'two whole months vested');
assert.ok(bobVest.next_day > todaySeoul);
// members still see only team totals, now with the tier ladder
const teamTiers = await rpc(bob, 'gs_rewards', { input: { action: 'summary' } });
assert.deepEqual([teamTiers.pool_percent_now, teamTiers.base_percent, teamTiers.tiers.length, teamTiers.next_tier.at], [8, 5, 3, 100]);
assert.equal(teamTiers.rows, undefined);
step('V3.4 bonus tiers (ascending, effective rate, next-tier gap) and vesting from confirmed rounds');
// perks
await rejects(rpc(bob, 'gs_perks', { input: { action: 'save_perk', title: '반차', cost: 10 } }), '42501');
const perk = await rpc(owner, 'gs_perks', { input: { action: 'save_perk', title: '학습비 5만원', description: '책·강의', cost: 20 } });
const pricey = await rpc(owner, 'gs_perks', { input: { action: 'save_perk', title: '장비 예산', cost: 100000 } });
let pb = await rpc(bob, 'gs_perks', { input: { action: 'board' } });
assert.ok(pb.points.earned >= 10 && pb.points.kudos >= 1 && pb.points.badges >= 3, 'kudos and badges earn points');
assert.equal(pb.everyone, undefined, 'members do not see everyone\'s points');
await rejects(rpc(bob, 'gs_perks', { input: { action: 'request', perk_id: pricey.id } }), '55000');
const perkReq = await rpc(bob, 'gs_perks', { input: { action: 'request', perk_id: perk.id, note: '타입스크립트 책' } });
await rejects(rpc(bob, 'gs_perks', { input: { action: 'request', perk_id: perk.id } }), '55000'); // one pending per perk
pb = await rpc(bob, 'gs_perks', { input: { action: 'board' } });
assert.equal(pb.points.held, 20);
await rejects(rpc(bob, 'gs_perks', { input: { action: 'decide', id: perkReq.id, version: perkReq.version, approve: true } }), '42501');
await rejects(rpc(owner, 'gs_perks', { input: { action: 'decide', id: perkReq.id, version: perkReq.version, approve: false } }), '22023'); // reason required
const ob = await rpc(owner, 'gs_perks', { input: { action: 'board' } });
assert.ok(ob.requests.some((r) => r.id === perkReq.id && r.status === 'pending') && ob.everyone.some((p) => p.member_id === slot.id));
await rpc(owner, 'gs_perks', { input: { action: 'decide', id: perkReq.id, version: perkReq.version, approve: true } });
pb = await rpc(bob, 'gs_perks', { input: { action: 'board' } });
assert.deepEqual([pb.points.held, pb.points.spent], [0, 20]);
const req2 = await rpc(bob, 'gs_perks', { input: { action: 'request', perk_id: perk.id } });
await rejects(rpc(owner, 'gs_perks', { input: { action: 'cancel', id: req2.id } }), '42501');
await rpc(bob, 'gs_perks', { input: { action: 'cancel', id: req2.id } });
assert.equal((await rpc(bob, 'gs_perks', { input: { action: 'board' } })).points.held, 0);
await rpc(owner, 'gs_perks', { input: { action: 'save_perk', id: perk.id, version: perk.version, title: perk.title, cost: 20, active: false } });
assert.ok(!(await rpc(bob, 'gs_perks', { input: { action: 'board' } })).perks.some((p) => p.id === perk.id), 'hidden perks are not listed to members');
await rejects(rpc(bob, 'gs_perks', { input: { action: 'request', perk_id: perk.id } }), 'P0002');
step('V3.4 perks: points from kudos and badges, request holds points, approve/reject/cancel rights, hidden perks');
const retro = await rpc(bob, 'gs_recognition', { input: { action: 'retro', from: shift(todaySeoul, -90), to: todaySeoul } });
assert.ok(retro.kudos.length >= 2 && retro.awards.some((a) => a.member_id === slot.id));
await rejects(rpc(bob, 'gs_recognition', { input: { action: 'retro', from: todaySeoul, to: shift(todaySeoul, -1) } }), '22007');
step('V3.4 quarterly retro: cards and badges of a period');
// V3.5 web push (F21): a local mock push service receives, we decrypt (RFC 8291) and verify VAPID (RFC 8292).
const pushStatus = await rpc(bob, 'gs_push', { input: { action: 'status' } });
if (!pushStatus.configured) {
  await rejects(rpc(bob, 'gs_push', { input: { action: 'test' } }), '0A000');
  step('V3.5 web push: off without VAPID keys');
} else {
  const http = await import('node:http');
  const received = [];
  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      received.push({ path: req.url, headers: req.headers, body: new Uint8Array(Buffer.concat(chunks)) });
      res.writeHead(req.url.startsWith('/gone') ? 410 : 201).end();
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const subtle = globalThis.crypto.subtle;
  const b64u = (b) => Buffer.from(b).toString('base64url');
  async function device(path) {
    const keys = await subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const pub = new Uint8Array(await subtle.exportKey('raw', keys.publicKey));
    const auth = globalThis.crypto.getRandomValues(new Uint8Array(16));
    return { keys, pub, auth, endpoint: `http://127.0.0.1:${port}${path}`, sub: { endpoint: `http://127.0.0.1:${port}${path}`, keys: { p256dh: b64u(pub), auth: b64u(auth) } } };
  }
  const hm = async (k, d) => new Uint8Array(await subtle.sign('HMAC', await subtle.importKey('raw', k, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), d));
  const cat = (...p) => Uint8Array.from(p.flatMap((x) => [...x]));
  const te = new TextEncoder();
  async function open(dev, body) {
    const salt = body.slice(0, 16);
    const asPub = body.slice(21, 21 + body[20]);
    const ct = body.slice(21 + body[20]);
    const asKey = await subtle.importKey('raw', asPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const ecdh = new Uint8Array(await subtle.deriveBits({ name: 'ECDH', public: asKey }, dev.keys.privateKey, 256));
    const ikm = await hm(await hm(dev.auth, ecdh), cat(te.encode('WebPush: info\0'), dev.pub, asPub, [1]));
    const prk = await hm(salt, ikm);
    const cek = (await hm(prk, cat(te.encode('Content-Encoding: aes128gcm\0'), [1]))).slice(0, 16);
    const nonce = (await hm(prk, cat(te.encode('Content-Encoding: nonce\0'), [1]))).slice(0, 12);
    const plain = new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv: nonce }, await subtle.importKey('raw', cek, 'AES-GCM', false, ['decrypt']), ct));
    assert.equal(plain[plain.length - 1], 2, 'last-record padding delimiter');
    return JSON.parse(new TextDecoder().decode(plain.slice(0, -1)));
  }
  async function verifyVapid(headers) {
    const m = /^vapid t=([^,]+), k=(.+)$/.exec(headers.authorization || '');
    assert.ok(m, 'vapid authorization header');
    const [h, c, sig] = m[1].split('.');
    const claims = JSON.parse(Buffer.from(c, 'base64url').toString());
    assert.equal(claims.aud, `http://127.0.0.1:${port}`);
    assert.ok(claims.exp > Date.now() / 1000 && claims.sub);
    const key = await subtle.importKey('raw', Buffer.from(m[2], 'base64url'), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    assert.ok(await subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, Buffer.from(sig, 'base64url'), te.encode(`${h}.${c}`)), 'VAPID signature verifies with the public key');
    assert.equal(headers['content-encoding'], 'aes128gcm');
  }
  const waitFor = async (pred, ms = 5000) => { const end = Date.now() + ms; while (Date.now() < end) { const hit = received.find(pred); if (hit) return hit; await new Promise((r) => setTimeout(r, 100)); } return null; };
  const bobDev = await device('/bob');
  await rejects(rpc(bob, 'gs_push', { input: { action: 'subscribe', endpoint: 'https://evil.example.com/x', keys: bobDev.sub.keys } }), '22023');
  await rejects(rpc(bob, 'gs_push', { input: { action: 'subscribe', endpoint: bobDev.endpoint, keys: { p256dh: 'abc', auth: 'def' } } }), '22023');
  await rejects(rpc(bob, 'gs_push', { input: { action: 'test' } }), '55000'); // no device yet
  await rpc(bob, 'gs_push', { input: { action: 'subscribe', ...bobDev.sub, user_agent: 'e2e' } });
  assert.equal((await rpc(bob, 'gs_push', { input: { action: 'status' } })).devices.length, 1);
  assert.deepEqual(await rpc(bob, 'gs_push', { input: { action: 'test' } }), { sent: 1, failed: 0 });
  const testPush = await waitFor((r) => r.path === '/bob');
  await verifyVapid(testPush.headers);
  assert.equal((await open(bobDev, testPush.body)).kind, 'test');
  // assignment → push to the assignee (not to the actor)
  received.length = 0;
  const assigned = await rec({ kind: '태스크', title: `푸시 배정 ${tag}`, person: slot.id, due: shift(todaySeoul, 1), status: '미확정' });
  const assignPush = await waitFor((r) => r.path === '/bob');
  assert.ok(assignPush, 'assignment push arrives');
  const assignMsg = await open(bobDev, assignPush.body);
  assert.equal(assignMsg.kind, 'assign');
  assert.equal(assignMsg.body, assigned.title);
  // preferences: turning a kind off stops it
  await rpc(bob, 'gs_push', { input: { action: 'prefs', prefs: { assign: false } } });
  received.length = 0;
  await rec({ kind: '태스크', title: `푸시 끔 ${tag}`, person: slot.id, status: '미확정' });
  await new Promise((r) => setTimeout(r, 1200));
  assert.equal(received.length, 0, 'muted kind is not pushed');
  await rpc(bob, 'gs_push', { input: { action: 'prefs', prefs: {} } });
  // morning digest via the cron (wrangler dev --test-scheduled), once per day
  received.length = 0;
  const cron = await fetch(`${BASE}/cdn-cgi/handler/scheduled?cron=41+23+*+*+*`).catch(() => null);
  const digestChecked = Boolean(cron?.ok);
  if (cron?.ok) {
    const digest = await waitFor((r) => r.path === '/bob');
    assert.ok(digest, 'due digest arrives');
    const dm = await open(bobDev, digest.body);
    assert.equal(dm.kind, 'due');
    assert.match(dm.title, /마감/);
    received.length = 0;
    await fetch(`${BASE}/cdn-cgi/handler/scheduled?cron=41+23+*+*+*`);
    await new Promise((r) => setTimeout(r, 1000));
    assert.equal(received.filter((r) => r.path === '/bob').length, 0, 'digest is sent once a day');
  }
  // V4.6 check-in reminders: a 15-minute cron pushes once when the check-in window opens (weekdays, KST).
  const explorerCron = (cron) => fetch(`${BASE}/cdn-cgi/local/explorer/api/local/scheduled?worker=ageiswork`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cron }) }).then((r) => r.json()).catch(() => null);
  const kstNow = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }).formatToParts(new Date());
  const kp = Object.fromEntries(kstNow.map((p) => [p.type, p.value]));
  const minutes = (Number(kp.hour) % 24) * 60 + Number(kp.minute);
  const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  let checkinChecked = 'skipped';
  if (!['Sat', 'Sun'].includes(kp.weekday) && minutes >= 5 && minutes <= 1430) {
    const scrumNow = await rpc(owner, 'gs_scrum_snapshot');
    const settings = scrumNow.settings;
    // Open the morning window around now; put the evening window where it is not now.
    const evening = minutes < 720 ? [hhmm(1380), hhmm(1435)] : [hhmm(0), hhmm(4)];
    await rpc(owner, 'gs_scrum_settings_save', { input: { guidance: settings.guidance || '', morning_start: hhmm(minutes - 5), morning_end: hhmm(Math.min(minutes + 5, 1439)), evening_start: evening[0], evening_end: evening[1], version: settings.version } });
    // Bob already checked in this morning (above), so no reminder (tests/checkin.mjs covers the push itself).
    received.length = 0;
    const fired = await explorerCron('*/15 * * * *');
    if (fired?.result?.outcome === 'ok') {
      await new Promise((r) => setTimeout(r, 800));
      assert.equal(received.filter((r) => r.path === '/bob').length, 0, 'no reminder after checking in');
      checkinChecked = 'skipped once checked in';
    }
    const fresh = await rpc(owner, 'gs_scrum_snapshot');
    await rpc(owner, 'gs_scrum_settings_save', { input: { guidance: settings.guidance || '', morning_start: settings.morning_start, morning_end: settings.morning_end, evening_start: settings.evening_start, evening_end: settings.evening_end, version: fresh.settings.version } });
  }
  // v4: pushes follow the device's app language (x-pulse-lang on gs_push lang)
  const bobToken = (await bob.auth.getSession()).data.session.access_token;
  const langRes = await fetch(`${BASE}/rest/v1/rpc/gs_push`, { method: 'POST', headers: { authorization: `Bearer ${bobToken}`, apikey: 'ageiswork-public', 'content-type': 'application/json', 'x-pulse-lang': 'en' },
    body: JSON.stringify({ input: { action: 'lang', endpoint: bobDev.endpoint } }) });
  assert.deepEqual(await langRes.json(), { lang: 'en' });
  received.length = 0;
  await rpc(bob, 'gs_push', { input: { action: 'test' } });
  assert.equal((await open(bobDev, (await waitFor((r) => r.path === '/bob')).body)).title, 'Notifications work');
  received.length = 0;
  await rec({ kind: '태스크', title: `푸시 영어 ${tag}`, person: slot.id, status: '미확정' });
  assert.match((await open(bobDev, (await waitFor((r) => r.path === '/bob')).body)).title, / assigned you a task$/);
  // expired subscription (410) is removed
  const goneDev = await device('/gone');
  await rpc(bob, 'gs_push', { input: { action: 'subscribe', ...goneDev.sub } });
  await rpc(bob, 'gs_push', { input: { action: 'test' } });
  assert.equal((await rpc(bob, 'gs_push', { input: { action: 'status' } })).devices.length, 1, '410 removes the subscription');
  await rpc(bob, 'gs_push', { input: { action: 'unsubscribe', endpoint: bobDev.endpoint } });
  assert.equal((await rpc(bob, 'gs_push', { input: { action: 'status' } })).devices.length, 0);
  server.close();
  step(`V3.5 web push: endpoint/key validation, encrypted payload + VAPID verify, assignment push, prefs, English per device, ${digestChecked ? 'daily digest once' : 'digest skipped (no test-scheduled)'}, check-in reminder ${checkinChecked}, 410 cleanup`);
}
if (process.env.STALL_E2E === '1') {
  const escalated = (await rpc(bob, 'gs_home')).home.suggestions.find((x) => x.kind === 'stalled' && x.target_id === ownersTask.id);
  assert.ok(escalated && escalated.payload.escalated && escalated.payload.assignee === ownerHome.viewer.id, 'stalled task escalates to the part lead');
  const due = await rpc(bob, 'gs_suggestions', { input: { action: 'apply', id: escalated.id, choice: 'due', due: today } });
  assert.equal(due.status, 'applied');
}
await rpc(owner, 'gs_save_directory', { input: { kind: 'people', id: slot.id, version: (await rpc(owner, 'gs_home')).people.find((p) => p.id === slot.id).version, name: bobRow.name, email: bobRow.email, position: bobRow.position, active: true, operations: [], development: bobRow.development, lead_parts: [] } });
step('V3 leads & DRI: part-lead confirm/edit, DRI edit + requests, manager-only settings' + (process.env.STALL_E2E === '1' ? ', stalled escalation' : ''));

// finance
let fin = await rpc(owner, 'gs_finance_snapshot');
assert.equal(fin.manager, true);
await rpc(owner, 'gs_finance_save_allocations', { input: { version: fin.settings.version, total: 10000000, policy: '정산 기준', reminder_days: 14, allocations: { game_assets: 4000000, production_tools: 3000000, learning: 1000000, testing_operations: 1000000, reserve: 1000000 } } });
await rpc(owner, 'gs_finance_save_round', { input: { id: crypto.randomUUID(), version: 0, round_no: 1, amount: 5000000, scheduled_on: week, status: 'paid', received_on: week } });
// V3.1 runway inputs (F7): finance managers only, company cash hidden from members.
fin = await rpc(owner, 'gs_finance_snapshot');
assert.deepEqual(fin.runway, { cash_on_hand: null, cash_as_of: null, monthly_fixed_cost: 0 });
assert.equal((await rpc(bob, 'gs_finance_snapshot')).runway, undefined);
await rejects(rpc(bob, 'gs_finance_runway', { input: { version: fin.settings.version, cash_on_hand: 1, monthly_fixed_cost: 1 } }), '42501');
await rejects(rpc(owner, 'gs_finance_runway', { input: { version: fin.settings.version, cash_on_hand: 1, cash_as_of: '2999-01-01' } }), '22007');
await rejects(rpc(owner, 'gs_finance_runway', { input: { version: fin.settings.version - 1, cash_on_hand: 1 } }), '40001');
await rpc(owner, 'gs_finance_runway', { input: { version: fin.settings.version, cash_on_hand: 3000000000, cash_as_of: week, monthly_fixed_cost: 120000000 } });
fin = await rpc(owner, 'gs_finance_snapshot');
assert.deepEqual(fin.runway, { cash_on_hand: 3000000000, cash_as_of: week, monthly_fixed_cost: 120000000 });
step('V3.1 runway inputs (manager only, hidden from members, version guard)');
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
