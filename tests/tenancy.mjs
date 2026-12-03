// Multi-tenancy smoke test (docs/PRD-pulse.md P2) against a running Worker.
// Self-serve workspaces (one Durable Object each), invite by e-mail, isolation, share links,
// receipts in R2, registry mirror and the integrated admin console.
// Needs PLATFORM_ADMINS to include ADMIN (default root@example.com) in .dev.vars.
//   node tests/e2e.mjs && node tests/tenancy.mjs
import { createClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8787';
const ADMIN = process.env.ADMIN || 'root@example.com';
const tag = Date.now().toString(36);
const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
// Like the app: one client, the selected workspace travels in the x-workspace header.
const client = () => {
  const c = { workspace: '' };
  c.sb = createClient(BASE, 'ageiswork-public', {
    auth: { persistSession: true, storage: mem(), autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (url, init = {}) => { const h = new Headers(init.headers); if (c.workspace) h.set('x-workspace', c.workspace); return fetch(url, { ...init, headers: h }); } }
  });
  return c;
};
const rpc = async (c, name, args = {}) => {
  const { data, error } = await c.sb.rpc(name, args);
  if (error) { const e = new Error(`${name}: ${error.message}`); e.code = error.code; throw e; }
  return data;
};
const rejects = async (p, code) => {
  try { await p; } catch (e) { if (code) assert.equal(e.code, code, e.message); return e; }
  throw new Error('expected failure');
};
const signUp = async (email, password = 'pulse-password-123') => {
  const c = client();
  let r = await c.sb.auth.signUp({ email, password });
  if (r.error || !r.data.session) r = await c.sb.auth.signInWithPassword({ email, password });
  assert.ifError(r.error);
  return c;
};
const week = (() => { const d = new Date(); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); })();
const step = (name) => console.log('✓', name);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// 1. A new PM signs up and creates a workspace
const pm = await signUp(`pm-${tag}@example.com`);
let me = await rpc(pm, 'gs_platform', { action: 'me' });
assert.deepEqual(me.workspaces, []);
assert.equal(me.admin, false);
await rejects(rpc(pm, 'gs_platform', { action: 'create', name: '', owner_name: 'P' }), '22023');
const ws = await rpc(pm, 'gs_platform', { action: 'create', name: `Acme ${tag}`, owner_name: 'Pat' });
assert.equal(ws.role, 'owner');
assert.equal(ws.plan, 'trial');
assert.equal(ws.setup, false);
assert.ok(Date.parse(ws.trial_ends_at) > Date.now() + 13 * 864e5);
me = await rpc(pm, 'gs_platform', { action: 'me' });
assert.deepEqual(me.workspaces.map((w) => w.id), [ws.id]);
step('self-serve workspace (trial) created for a new account');

// 2. Inside the workspace (Durable Object): setup wizard with an invite
pm.workspace = ws.id;
let snap = await rpc(pm, 'gs_snapshot', { week_start: week });
assert.equal(snap.viewer.role, 'owner');
assert.equal(snap.settings.setup_done, false);
assert.equal(snap.parts.length, 0);
const mateEmail = `mate-${tag}@example.com`;
await rpc(pm, 'gs_workspace_setup', { input: {
  title: `Launch ${tag}`, brand: `Acme ${tag}`, owner_name: 'Pat', parts: ['Product', 'Engineering'], preset: 'startup',
  members: [{ name: 'Mia', email: mateEmail, position: 'Engineer' }], milestones: [{ title: 'Beta', due_on: week }]
} });
snap = await rpc(pm, 'gs_snapshot', { week_start: week });
assert.equal(snap.settings.setup_done, true);
assert.deepEqual(snap.parts.map((p) => p.name), ['Product', 'Engineering']);
const part = snap.parts[0].id;
const task = await rpc(pm, 'gs_save_record', { input: { kind: '태스크', title: `Acme task ${tag}`, week, status: '진행 중', priority: '높음', part, person: snap.viewer.id, category: '개발', workType: '개발', version: 0, coowners: [], collabPeople: [], collabParts: [], relatedTasks: [] } });
assert.equal(task.version, 1);
step('setup wizard + records run inside the workspace Durable Object');

// 3. The invited teammate finds the workspace and links to the seat
const mate = await signUp(mateEmail);
me = await rpc(mate, 'gs_platform', { action: 'me' });
assert.deepEqual(me.workspaces.map((w) => [w.id, w.role]), [[ws.id, 'member']]);
mate.workspace = ws.id;
const mateSnap = await rpc(mate, 'gs_snapshot', { week_start: week });
assert.equal(mateSnap.viewer.name, 'Mia');
assert.ok(mateSnap.items.some((r) => r.id === task.id));
step('invited e-mail sees the workspace and joins on first open');

// 4. Isolation
const outsider = await signUp(`out-${tag}@example.com`);
outsider.workspace = ws.id;
await rejects(rpc(outsider, 'gs_snapshot', { week_start: week }), 'PT404');
const forged = client();
await rejects(rpc(forged, 'gs_platform', { action: 'me' }), '42501');
// The original team (legacy D1) never sees the new workspace's records.
pm.workspace = 'main';
await rejects(rpc(pm, 'gs_snapshot', { week_start: week }), '42501');
pm.workspace = ws.id;
// A second workspace is a separate database.
const other = await rpc(outsider, 'gs_platform', { action: 'create', name: `Other ${tag}`, owner_name: 'Oz' });
outsider.workspace = other.id;
const otherSnap = await rpc(outsider, 'gs_snapshot', { week_start: week });
assert.equal(otherSnap.items.length, 0);
assert.ok(!otherSnap.people.some((p) => p.email === mateEmail));
assert.deepEqual(await rpc(outsider, 'gs_signup_queue'), []);
step('isolation: non-members refused, legacy and other workspaces see nothing');

// 5. Investor share link from a workspace
const shared = await rpc(pm, 'gs_share_links', { input: { action: 'create', title: `Acme update ${tag}`, body: '## KPI\n- WAU 40', days: 7 } });
assert.match(shared.path, new RegExp(`^/share/w/${ws.id}/[A-Za-z0-9_-]{32}$`));
let page = await fetch(BASE + shared.path);
assert.equal(page.status, 200);
assert.ok((await page.text()).includes(`Acme update ${tag}`));
assert.equal((await fetch(BASE + `/share/w/${other.id}/` + shared.path.split('/').pop())).status, 404);
step('share links resolve to their own workspace');

// 6. Receipts (R2) through the workspace
const pid = crypto.randomUUID();
let p = await rpc(mate, 'gs_finance_create', { input: { id: pid, title: 'License', part_id: part, category: 'asset', estimate: 50000, url: 'https://example.com', purpose: 'x', notes: '' } });
p = await rpc(pm, 'gs_finance_transition', { input: { id: pid, version: p.version, action: 'approve', reason: '' } });
p = await rpc(mate, 'gs_finance_transition', { input: { id: pid, version: p.version, action: 'purchase', actual: 48000, purchased_on: week } });
const rid = crypto.randomUUID();
const res = await rpc(mate, 'gs_finance_receipt', { input: { action: 'reserve', id: rid, purchase_id: pid, filename: 'r.png', mime: 'image/png' } });
const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
const up = await mate.sb.storage.from('gs-finance-receipts').upload(res.storage_path, new Blob([png], { type: 'image/png' }), { contentType: 'image/png', upsert: false });
assert.ifError(up.error);
await rpc(mate, 'gs_finance_receipt', { input: { action: 'commit', id: rid, purchase_id: pid } });
const dl = await mate.sb.storage.from('gs-finance-receipts').download(res.storage_path);
assert.ifError(dl.error);
assert.equal((await dl.data.arrayBuffer()).byteLength, png.length);
const peek = await outsider.sb.storage.from('gs-finance-receipts').download(res.storage_path);
assert.ok(peek.error, 'another workspace cannot read the receipt');
step('receipt upload / download scoped to the workspace');

// 7. Integrated admin console
await rejects(rpc(pm, 'gs_platform', { action: 'admin_list' }), '42501');
const admin = await signUp(ADMIN);
await wait(300); // registry refresh runs after the response (waitUntil)
const list = await rpc(admin, 'gs_platform', { action: 'admin_list' });
const row = list.workspaces.find((w) => w.id === ws.id);
assert.ok(row, 'workspace listed');
assert.equal(row.owner_email, `pm-${tag}@example.com`);
assert.equal(row.name, `Launch ${tag}`);
assert.equal(row.brand, `Acme ${tag}`);
assert.equal(row.preset, 'startup');
assert.equal(row.members, 2);
assert.equal(row.setup, true);
assert.ok(row.trial_days_left >= 13);
assert.ok(list.totals.workspaces >= 2 && list.totals.trials >= 2 && list.totals.accounts >= 3);
const detail = await rpc(admin, 'gs_platform', { action: 'admin_detail', id: ws.id });
assert.deepEqual(detail.members.map((m) => [m.email, m.role, m.joined]).sort(), [[mateEmail, 'member', true], [`pm-${tag}@example.com`, 'owner', true]]);
step('admin console: who created which workspace, members, counts, trial');

// 8. Suspend / resume
await rpc(admin, 'gs_platform', { action: 'admin_status', id: ws.id, status: 'suspended' });
await rejects(rpc(mate, 'gs_snapshot', { week_start: week }), 'PT423');
me = await rpc(mate, 'gs_platform', { action: 'me' });
assert.equal(me.workspaces[0].status, 'suspended');
await rpc(admin, 'gs_platform', { action: 'admin_status', id: ws.id, status: 'active' });
await rpc(mate, 'gs_snapshot', { week_start: week });
step('admin can suspend and resume a workspace');

// 9. Morning digest cron reaches workspace Durable Objects
const cron = await fetch(`${BASE}/cdn-cgi/handler/scheduled?cron=41+23+*+*+*`).catch(() => null);
assert.ok(cron && cron.status < 500);
step('digest cron runs across workspaces');

console.log('\nAll tenancy checks passed.');
