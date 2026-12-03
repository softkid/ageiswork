// V6 one-box capture smoke test (docs/PRD-v6.md F1) against a running Worker (base .dev.vars, fresh DB).
// Rule path only (no AI): parse → preview ops, apply → task updates, new tasks and the check-in.
// With MULTI=1 (TENANCY=multi) it runs in a Durable Object workspace. Needs a fresh DB (task titles are matched by similarity, so they carry no random tag).
import { createClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8787';
const tag = Date.now().toString(36);
const MULTI = process.env.MULTI === '1';   // Worker with TENANCY=multi: run inside a Durable Object workspace
let WORKSPACE = '';
const client = () => createClient(BASE, 'ageiswork-public', { auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: (url, init = {}) => { const h = new Headers(init.headers); if (WORKSPACE) h.set('x-workspace', WORKSPACE); return fetch(url, { ...init, headers: h }); } } });
const rpc = async (c, name, args = {}) => {
  const { data, error } = await c.rpc(name, args);
  if (error) { const e = new Error(`${name}: ${error.message}`); e.code = error.code; throw e; }
  return data;
};
const step = (name) => console.log('✓', name);
const week = (() => { const d = new Date(); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); })();

const owner = client();
const r = await owner.auth.signUp({ email: `cap-${tag}@example.com`, password: 'owner-password-123' });
assert.ifError(r.error);
if (MULTI) WORKSPACE = (await rpc(owner, 'gs_platform', { action: 'create', name: `Capture ${tag}`, owner_name: '오너' })).id;
let snap = await rpc(owner, 'gs_snapshot', { week_start: week });
if (!snap.settings.setup_done) {
  await rpc(owner, 'gs_workspace_setup', { input: { title: `캡처 ${tag}`, brand: `팀 ${tag}`, owner_name: '오너', parts: ['개발'] } });
  snap = await rpc(owner, 'gs_snapshot', { week_start: week });
}
const me = snap.viewer.id;
const part = snap.parts[0]?.id || '';
await rpc(owner, 'gs_save_record', { input: { kind: '태스크', title: "결제 페이지 오류 수정", week, status: '진행 중', priority: '보통', part, person: me, category: '개발', workType: '개발', version: 0, coowners: [], collabPeople: [], collabParts: [], relatedTasks: [] } });
step('setup + one open task');

const text = "결제 페이지 오류 고쳤고 PR 214 머지했어. 내일까지 온보딩 문구 정리";
const parsed = await rpc(owner, 'gs_capture', { input: { action: 'parse', text, hour: 18 } });
assert.equal(parsed.model, 'rule');
const update = parsed.ops.find((o) => o.op === 'update');
const create = parsed.ops.find((o) => o.op === 'create');
const checkin = parsed.ops.find((o) => o.op === 'checkin');
assert.equal(update?.changes.status, '완료');
assert.match(update.changes.evidence, /PR 214/);
assert.ok(create && create.due, 'new task with a due date');
assert.equal(checkin?.phase, 'evening');
step('parse: update to 완료 with evidence, new task with due date, evening check-in');

const out = await rpc(owner, 'gs_capture', { input: { action: 'apply', ops: parsed.ops, text } });
assert.equal(out.saved.length, 2);
assert.ok(out.checkin);
snap = await rpc(owner, 'gs_snapshot', { week_start: week });
const done = snap.items.find((t) => t.id === update.id);
assert.equal(done.status, '완료');
assert.match(done.evidence || '', /PR 214/);
assert.ok(snap.items.some((t) => t.title === create.title && t.person === me));
step('apply: one commit for the update and the new task, check-in saved');

// A stale version is refused instead of overwriting someone else's change.
await assert.rejects(rpc(owner, 'gs_capture', { input: { action: 'apply', ops: [update], text } }));
step('stale update refused');

// Side panel: text scoped to one record becomes one update (no new tasks, no check-in).
snap = await rpc(owner, 'gs_snapshot', { week_start: week });
const target = snap.items.find((t) => t.title === create.title);
const scoped = await rpc(owner, 'gs_capture', { input: { action: 'parse', text: '디자인팀 답 기다리는 중. 문서 https://example.com/doc', record_id: target.id, checkin: false } });
assert.equal(scoped.ops.length, 1);
assert.deepEqual([scoped.ops[0].op, scoped.ops[0].id, scoped.ops[0].changes.status, scoped.ops[0].changes.link], ['update', target.id, '보류', 'https://example.com/doc']);
await rpc(owner, 'gs_capture', { input: { action: 'apply', ops: scoped.ops, text: 'x' } });
snap = await rpc(owner, 'gs_snapshot', { week_start: week });
assert.equal(snap.items.find((t) => t.id === target.id).status, '보류');
step('scoped to one record: one update with status, evidence and link');

console.log('\nCapture tests passed.');
