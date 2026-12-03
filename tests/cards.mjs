// V4.4 smoke test: task dependencies (PRD-v3 F10) and conversations in cards (F11), against a
// running Worker (base .dev.vars, fresh DB). With MULTI=1 (TENANCY=multi) it runs in a Durable Object workspace.
import { createClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8787';
const tag = Date.now().toString(36);
const MULTI = process.env.MULTI === '1';
let WORKSPACE = '';
const client = () => createClient(BASE, 'ageiswork-public', { auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: (url, init = {}) => { const h = new Headers(init.headers); if (WORKSPACE) h.set('x-workspace', WORKSPACE); return fetch(url, { ...init, headers: h }); } } });
const rpc = async (c, name, args = {}) => {
  const { data, error } = await c.rpc(name, args);
  if (error) { const e = new Error(`${name}: ${error.message}`); e.code = error.code; throw e; }
  return data;
};
const rejects = async (p, code) => { try { await p; } catch (e) { if (code) assert.equal(e.code, code, e.message); return e; } throw new Error('expected failure'); };
const step = (name) => console.log('✓', name);
async function account(email) {
  const c = client();
  let r = await c.auth.signUp({ email, password: 'cards-password-1' });
  if (!r.data.session) r = await c.auth.signInWithPassword({ email, password: 'cards-password-1' });
  assert.ifError(r.error);
  return c;
}
const week = (() => { const d = new Date(); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); })();

const owner = await account(`cards-owner-${tag}@example.com`);
if (MULTI) WORKSPACE = (await rpc(owner, 'gs_platform', { action: 'create', name: `Cards ${tag}`, owner_name: '오너' })).id;
await rpc(owner, 'gs_workspace_setup', { input: { title: '카드', brand: '팀', owner_name: '오너', parts: ['개발'], members: [{ name: '민수', email: `minsu-${tag}@example.com` }] } });
const minsu = await account(`minsu-${tag}@example.com`);
let snap = await rpc(owner, 'gs_snapshot', { week_start: week });
const me = snap.viewer.id;
const ms = snap.people.find((p) => p.name === '민수').id;
const base = { week, priority: '미지정', part: '', category: '개발', workType: '개발', coowners: [], collabPeople: [], collabParts: [], relatedTasks: [], version: 0 };
const save = (c, input) => rpc(c, 'gs_save_record', { input: { ...base, ...input } });

// ── dependencies ──
const api = await save(owner, { kind: '태스크', title: 'API 만들기', status: '진행 중', person: me });
const decision = await save(owner, { kind: '주요 결정', title: '결제 방식 결정', status: '미확정', person: me });
let ui = await save(owner, { kind: '태스크', title: '화면 붙이기', status: '미확정', person: ms, blockedBy: [api.id, decision.id, 'nope'] });
assert.deepEqual(ui.blockedBy, [api.id, decision.id]);
step('blockedBy keeps tasks and decisions, drops unknown ids');
await rejects(save(owner, { ...api, ...{ blockedBy: [ui.id] } }), '22023');
step('a cycle (A waits on B waits on A) is refused');
ui = await save(owner, { ...ui, title: '화면 붙이기 v2' });
assert.deepEqual(ui.blockedBy, [api.id, decision.id], 'editing other fields keeps blockedBy');
const home = await rpc(minsu, 'gs_home');
assert.ok(home.home.records.some((r) => r.id === decision.id), 'the open decision a task waits on comes with the home data');
step('edits keep dependencies; home data includes the decisions tasks wait on');

// ── comments ──
const c1 = await rpc(minsu, 'gs_comments', { input: { action: 'add', record_id: api.id, body: '@오너 응답 포맷 확정됐나요?' } });
assert.deepEqual(c1.comment.mentions, [me]);
await rejects(rpc(minsu, 'gs_comments', { input: { action: 'add', record_id: api.id, body: '' } }), '22023');
await rejects(rpc(minsu, 'gs_comments', { input: { action: 'add', record_id: api.id, confirm: true } }), '22023');
const c2 = await rpc(owner, 'gs_comments', { input: { action: 'add', record_id: decision.id, confirm: true } });
assert.equal(c2.comment.kind, 'confirm');
let list = await rpc(owner, 'gs_comments', { input: { action: 'list', record_id: api.id } });
assert.deepEqual(list.comments.map((c) => c.body), ['@오너 응답 포맷 확정됐나요?']);
step('add with @mention, empty refused, confirm request only on an unconfirmed decision');
const inbox = await rpc(owner, 'gs_comments', { input: { action: 'inbox' } });
assert.ok(inbox.comments.some((c) => c.id === c1.comment.id && c.mentioned && c.recordTitle === 'API 만들기'));
assert.ok(!inbox.comments.some((c) => c.id === c2.comment.id), 'my own comments are not in my inbox');
step('inbox: comments that mention me or sit on my records');
await rejects(rpc(owner, 'gs_comments', { input: { action: 'delete', id: 'x' } }), 'P0002');
await rejects(rpc(minsu, 'gs_comments', { input: { action: 'delete', id: c2.comment.id } }), '42501');
await rpc(minsu, 'gs_comments', { input: { action: 'delete', id: c1.comment.id } });
list = await rpc(owner, 'gs_comments', { input: { action: 'list', record_id: api.id } });
assert.equal(list.comments.length, 0);
step('delete: author (or manager) only');

// Finishing what a task waits on (push "시작할 수 있어요" runs after the save and never fails it).
const doneApi = await save(owner, { ...api, status: '완료', evidence: 'PR 1' });
assert.equal(doneApi.status, '완료');
const confirmed = await save(owner, { ...decision, status: '확정', evidence: '회의에서 합의' });
assert.equal(confirmed.status, '확정');
step('finishing blockers saves cleanly (unblock push path)');

console.log('\nCards tests passed.');
