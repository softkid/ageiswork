// V4.5 smoke test: one search across records, check-ins, comments and my reflections, against a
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
  let r = await c.auth.signUp({ email, password: 'search-password-1' });
  if (!r.data.session) r = await c.auth.signInWithPassword({ email, password: 'search-password-1' });
  assert.ifError(r.error);
  return c;
}
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
const week = (() => { const d = new Date(); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); })();

const owner = await account(`search-owner-${tag}@example.com`);
if (MULTI) WORKSPACE = (await rpc(owner, 'gs_platform', { action: 'create', name: `Search ${tag}`, owner_name: '오너' })).id;
await rpc(owner, 'gs_workspace_setup', { input: { title: '검색', brand: '팀', owner_name: '오너', parts: ['개발'], members: [{ name: '민수', email: `minsu-${tag}@example.com` }] } });
const minsu = await account(`minsu-${tag}@example.com`);
let snap = await rpc(owner, 'gs_snapshot', { week_start: week });
const me = snap.viewer.id;
const ms = snap.people.find((p) => p.name === '민수').id;
const base = { week, priority: '미지정', part: '', category: '개발', workType: '개발', coowners: [], collabPeople: [], collabParts: [], relatedTasks: [], version: 0 };
const save = async (c, input) => { const r = await rpc(c, 'gs_save_record', { input: { ...base, ...input } }); return r.item || r; };
const find = (c, q, type) => rpc(c, 'gs_search', { input: { q, type } });

await rejects(find(owner, '가'), '22023');
step('needs two letters');

const task = await save(owner, { kind: '태스크', title: '결제 모듈 리팩터링', status: '진행 중', person: me, note: '환불 흐름에서 펭귄버그가 재현돼요' });
const decision = await save(owner, { kind: '주요 결정', title: '펭귄버그는 다음 스프린트로', status: '미확정', person: me });
const gone = await save(owner, { kind: '태스크', title: '지운 펭귄버그 업무', status: '진행 중', person: me });
await rpc(owner, 'gs_archive_record', { record_id: gone.id, expected: 1, restore: false });
await rpc(owner, 'gs_comments', { input: { action: 'add', record_id: task.id, body: '@민수 펭귄버그 로그 좀 봐 주세요' } });
await rpc(owner, 'gs_daily_scrum_save', { input: { day: today, phase: 'morning', member_id: me, status: 'submitted', version: 0, content: { goals: [{ text: '펭귄버그 원인 찾기' }] } } });
await rpc(minsu, 'gs_daily_scrum_save', { input: { day: today, phase: 'morning', member_id: ms, status: 'draft', version: 0, content: { goals: [{ text: '펭귄버그 비밀 메모' }] } } });
await rpc(minsu, 'gs_reflection', { input: { action: 'save', kind: 'weekly', period: week, title: '민수의 한 주', body: { finished: '펭귄버그 반쯤 잡음' }, refs: [] } });

let out = await find(owner, '펭귄버그');
const types = out.results.map((r) => `${r.type}:${r.title || r.kind}`);
assert.equal(out.results[0].id, decision.id, 'title match first');
assert.ok(out.results.some((r) => r.type === 'record' && r.id === task.id && r.snippet.includes('펭귄버그')), 'note match with snippet');
assert.ok(out.results.some((r) => r.type === 'comment' && r.recordId === task.id && r.title === '결제 모듈 리팩터링'), 'comment with its card');
assert.ok(out.results.some((r) => r.type === 'checkin' && r.person === me && r.snippet.includes('원인 찾기')), 'my submitted check-in');
assert.ok(!out.results.some((r) => r.id === gone.id), 'archived records stay out');
assert.ok(!out.results.some((r) => r.snippet?.includes('비밀 메모')), "someone else's draft stays out");
assert.ok(!out.results.some((r) => r.type === 'reflection'), "someone else's reflection stays out");
assert.equal(out.results.length, 4, types.join(', '));
step('owner: decision (title) first, task note, comment, check-in — no archived, drafts or reflections of others');

out = await find(minsu, '펭귄버그');
assert.ok(out.results.some((r) => r.type === 'reflection' && r.snippet.includes('반쯤')), 'my reflection');
assert.ok(out.results.some((r) => r.type === 'checkin' && r.draft), 'my own draft');
assert.equal(out.results.length, 6);
step('Minsu: also their own draft check-in and reflection');

out = await find(minsu, '펭귄버그', 'comments');
assert.deepEqual(out.results.map((r) => r.type), ['comment']);
out = await find(owner, '펭귄버그', 'records');
assert.equal(out.results.length, 2);
step('type filter');

assert.equal((await find(owner, '%%')).results.length, 0);
assert.equal((await find(owner, '__')).results.length, 0);
assert.equal((await find(owner, 'xyz없는말')).results.length, 0);
step('wildcards are plain text; nothing found → empty');
console.log('search ok');
