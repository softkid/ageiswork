// Billing smoke test (docs/PRD-pulse.md P3) against a running Worker and a local mock Polar API.
// The Worker needs (in .dev.vars): POLAR_API_URL=http://127.0.0.1:8799, POLAR_ACCESS_TOKEN=…,
// POLAR_WEBHOOK_SECRET=whsec_…, POLAR_PRODUCTS='{"team":{"month":"prod_team_m",…},"growth":{"month":"prod_growth_m",…},…,"archive":{"month":"prod_archive_m","year":"prod_archive_y"}}',
// PLATFORM_ADMINS=root@example.com. Run with the same POLAR_WEBHOOK_SECRET in the environment:
//   POLAR_WEBHOOK_SECRET=whsec_… node tests/billing.mjs
import { createClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8787';
const SECRET = process.env.POLAR_WEBHOOK_SECRET;
assert.ok(SECRET, 'POLAR_WEBHOOK_SECRET is required');
const tag = Date.now().toString(36);
const step = (name) => console.log('✓', name);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Mock Polar API ──
const calls = [];
const mock = http.createServer((req, res) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : null;
    calls.push({ method: req.method, path: req.url, headers: req.headers, body });
    res.setHeader('content-type', 'application/json');
    if (req.method === 'POST' && req.url === '/v1/checkouts/') return res.end(JSON.stringify({ id: 'chk_1', url: 'https://polar.test/checkout/chk_1' }));
    if (req.method === 'POST' && req.url === '/v1/customer-sessions/') return res.end(JSON.stringify({ id: 'cs_1', token: 't', customer_portal_url: 'https://polar.test/portal/cs_1' }));
    if (req.method === 'PATCH' && req.url.startsWith('/v1/subscriptions/')) return res.end(JSON.stringify({ id: req.url.split('/').pop(), seats: body.seats }));
    res.statusCode = 404;
    res.end('{}');
  });
});
await new Promise((r) => mock.listen(8799, '127.0.0.1', r));

// ── Clients ──
const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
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

// ── Signed webhooks (Standard Webhooks, like Polar) ──
const key = Buffer.from(SECRET.replace(/^whsec_/, ''), 'base64');
const sign = (id, ts, body, k = key) => 'v1,' + crypto.createHmac('sha256', k).update(`${id}.${ts}.${body}`).digest('base64');
const hook = async (event, { id = crypto.randomUUID(), ts = Math.floor(Date.now() / 1000), signature } = {}) => {
  const body = JSON.stringify(event);
  return fetch(`${BASE}/billing/polar/webhook`, { method: 'POST', headers: { 'content-type': 'application/json', 'webhook-id': id, 'webhook-timestamp': String(ts), 'webhook-signature': signature || sign(id, ts, body) }, body });
};
const future = new Date(Date.now() + 30 * 864e5).toISOString();
const subscription = (ws, over = {}) => ({
  id: 'sub_' + tag, status: 'active', product_id: 'prod_growth_m', seats: 1, current_period_end: future, cancel_at_period_end: false,
  customer_id: 'cus_' + tag, customer: { id: 'cus_' + tag, external_id: ws }, metadata: { workspace_id: ws }, modified_at: new Date().toISOString(), ...over
});
const week = (() => { const d = new Date(); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); })();

try {
  // 1. Trial: every feature
  const pm = await signUp(`bill-${tag}@example.com`);
  const ws = await rpc(pm, 'gs_platform', { action: 'create', name: `Billing ${tag}`, owner_name: 'Bo' });
  assert.equal(ws.access, 'trial');
  assert.deepEqual(ws.features.sort(), ['ai', 'finance', 'investor', 'perks', 'rewards']);
  pm.workspace = ws.id;
  await rpc(pm, 'gs_workspace_setup', { input: { title: 'B', brand: 'B', owner_name: 'Bo', parts: ['Core'], preset: 'startup' } });
  await rpc(pm, 'gs_rewards', { input: { action: 'summary' } });
  let info = await rpc(pm, 'gs_platform', { action: 'billing', id: ws.id });
  assert.equal(info.configured, true);
  assert.equal(info.access, 'trial');
  assert.deepEqual(info.plans.map((p) => [p.id, p.available.month, p.available.year]), [['team', true, true], ['growth', true, true], ['scale', true, false]]);
  step('trial workspace: all features, plan catalogue');

  // 2. Checkout (owner only)
  const mateEmail = `mate-${tag}@example.com`;
  const mate = await signUp(mateEmail);
  await rpc(pm, 'gs_save_directory', { input: { kind: 'people', name: 'Mo', email: mateEmail, position: '', active: true, operations: [], development: [], version: 0 } });
  mate.workspace = ws.id;
  await rpc(mate, 'gs_snapshot', { week_start: week });
  await rejects(rpc(mate, 'gs_platform', { action: 'checkout', id: ws.id, plan: 'growth', interval: 'month' }), '42501');
  await rejects(rpc(pm, 'gs_platform', { action: 'checkout', id: ws.id, plan: 'scale', interval: 'year' }), '0A000');
  await rejects(rpc(pm, 'gs_platform', { action: 'checkout', id: ws.id, plan: 'gold', interval: 'month' }), '22023');
  await wait(300);
  const checkout = await rpc(pm, 'gs_platform', { action: 'checkout', id: ws.id, plan: 'growth', interval: 'month' });
  assert.equal(checkout.url, 'https://polar.test/checkout/chk_1');
  const sent = calls.find((c) => c.path === '/v1/checkouts/');
  assert.equal(sent.headers.authorization, 'Bearer test-polar-token');
  assert.equal(sent.headers['polar-version'], '2026-10');
  assert.deepEqual(sent.body.products, ['prod_growth_m']);
  assert.equal(sent.body.seats, 2);
  assert.equal(sent.body.external_customer_id, ws.id);
  assert.equal(sent.body.metadata.workspace_id, ws.id);
  assert.ok(sent.body.success_url.endsWith('/app/#billing'));
  step('owner-only checkout: product, seats = active members, workspace as external customer');

  // 3. Webhooks: signature, replay, timestamp
  const ev = { type: 'subscription.active', timestamp: new Date().toISOString(), data: subscription(ws.id, { seats: 2 }) };
  assert.equal((await hook(ev, { signature: 'v1,' + Buffer.from('nope').toString('base64') })).status, 401);
  assert.equal((await hook(ev, { ts: Math.floor(Date.now() / 1000) - 3600 })).status, 401);
  const id = crypto.randomUUID();
  let res = await hook(ev, { id });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).applied, true);
  res = await hook(ev, { id });
  assert.equal((await res.json()).duplicate, true);
  // Raw-secret signing (the SDK also accepts it) is valid too.
  const ts = Math.floor(Date.now() / 1000);
  const rawId = crypto.randomUUID();
  const ping = JSON.stringify({ type: 'order.paid', data: {} });
  res = await fetch(`${BASE}/billing/polar/webhook`, { method: 'POST', headers: { 'webhook-id': rawId, 'webhook-timestamp': String(ts), 'webhook-signature': sign(rawId, ts, ping, Buffer.from(SECRET)) }, body: ping });
  assert.equal(res.status, 200);
  step('webhook: signature + timestamp checked, replays ignored');

  // 4. Growth plan entitlements
  let me = await rpc(pm, 'gs_platform', { action: 'me' });
  let w = me.workspaces.find((x) => x.id === ws.id);
  assert.deepEqual([w.plan, w.access], ['growth', 'active']);
  assert.deepEqual(w.features.sort(), ['ai', 'finance', 'investor']);
  await rpc(pm, 'gs_finance_snapshot');
  await rejects(rpc(pm, 'gs_rewards', { input: { action: 'summary' } }), 'PT403');
  await rejects(rpc(mate, 'gs_perks', { input: { action: 'board' } }), 'PT403');
  await rejects(rpc(pm, 'gs_platform', { action: 'checkout', id: ws.id, plan: 'team', interval: 'month' }), '55000');
  info = await rpc(pm, 'gs_platform', { action: 'billing', id: ws.id });
  assert.deepEqual([info.plan, info.interval, info.status, info.seats, info.subscribed], ['growth', 'month', 'active', 2, true]);
  step('growth plan: finance on, rewards / perks gated (PT403)');

  // 5. Stale event ignored; seat sync on new member
  res = await hook({ type: 'subscription.updated', data: subscription(ws.id, { status: 'past_due', modified_at: new Date(Date.now() - 864e5).toISOString() }) });
  assert.equal((await res.json()).reason, 'stale');
  calls.length = 0;
  await rpc(pm, 'gs_save_directory', { input: { kind: 'people', name: 'Third', email: `third-${tag}@example.com`, position: '', active: true, operations: [], development: [], version: 0 } });
  await wait(800);
  const patch = calls.find((c) => c.method === 'PATCH');
  assert.ok(patch, 'seat update sent');
  assert.equal(patch.path, `/v1/subscriptions/sub_${tag}`);
  assert.deepEqual(patch.body, { seats: 3, proration_behavior: 'prorate' });
  step('out-of-order events ignored; seats follow active members (prorated)');

  // 6. Customer portal
  const portal = await rpc(pm, 'gs_platform', { action: 'portal', id: ws.id });
  assert.equal(portal.url, 'https://polar.test/portal/cs_1');
  assert.equal(calls.find((c) => c.path === '/v1/customer-sessions/').body.external_customer_id, ws.id);
  step('customer portal session for the workspace');

  // 7. Subscription ends (trial already over) → read-only, export allowed
  const admin = await signUp('root@example.com');
  // Move the trial into the past through a canceled subscription whose period has ended.
  await hook({ type: 'subscription.revoked', data: subscription(ws.id, { status: 'canceled', current_period_end: new Date(Date.now() - 864e5).toISOString(), modified_at: new Date(Date.now() + 1000).toISOString() }) });
  me = await rpc(pm, 'gs_platform', { action: 'me' });
  w = me.workspaces.find((x) => x.id === ws.id);
  // Still inside the 14-day trial: falls back to trial access.
  assert.equal(w.access, 'trial');
  step('ended subscription inside the trial window falls back to the trial');

  // 8. Trial over, no subscription → read-only (reads and export still work)
  const late = await rpc(pm, 'gs_platform', { action: 'create', name: `Late ${tag}`, owner_name: 'Bo' });
  pm.workspace = late.id;
  await rpc(pm, 'gs_workspace_setup', { input: { title: 'L', brand: 'L', owner_name: 'Bo', parts: ['Core'] } });
  const snap = await rpc(pm, 'gs_snapshot', { week_start: week });
  const task = (title) => ({ kind: '태스크', title, week, status: '진행 중', priority: '보통', part: snap.parts[0].id, person: snap.viewer.id, category: '개발', workType: '개발', version: 0, coowners: [], collabPeople: [], collabParts: [], relatedTasks: [] });
  await rpc(pm, 'gs_save_record', { input: task('before') });
  await rejects(rpc(pm, 'gs_platform', { action: 'admin_trial', id: late.id, end: true }), '42501');
  await rpc(admin, 'gs_platform', { action: 'admin_trial', id: late.id, end: true });
  me = await rpc(pm, 'gs_platform', { action: 'me' });
  assert.equal(me.workspaces.find((x) => x.id === late.id).access, 'read_only');
  assert.ok((await rpc(pm, 'gs_snapshot', { week_start: week })).items.some((i) => i.title === 'before'));
  assert.ok((await rpc(pm, 'gs_export')).records.length >= 1);
  await rpc(pm, 'gs_recognition', { input: { action: 'board' } });
  // v5 F1: members keep reading and exporting their own record; policy changes are writes.
  assert.ok((await rpc(pm, 'gs_my_record', { input: { action: 'list' } })).items.some((i) => i.title === 'before'));
  const mine = await rpc(pm, 'gs_my_record', { input: { action: 'list' } });
  await rpc(pm, 'gs_my_record', { input: { action: 'log', count: 1, formats: ['md'] } });
  assert.equal((await rpc(pm, 'gs_my_record', { input: { action: 'seal', ids: [mine.items[0].id], formats: ['md'] } })).items.length, 1);
  await rejects(rpc(pm, 'gs_my_record', { input: { action: 'seal', ids: [mine.items[0].id], formats: ['md'], link: true } }), 'PT402');
  await rpc(pm, 'gs_reflection', { input: { action: 'list' } });
  await rpc(pm, 'gs_reflection', { input: { action: 'draft', kind: 'weekly' } });
  await rejects(rpc(pm, 'gs_reflection', { input: { action: 'save', kind: 'weekly', period: week, body: { finished: 'x' } } }), 'PT402');
  await rejects(rpc(pm, 'gs_my_record', { input: { action: 'policy', meetings: 'all', names: 'show' } }), 'PT402');
  await rejects(rpc(pm, 'gs_save_record', { input: task('after') }), 'PT402');
  await rejects(rpc(pm, 'gs_recognition', { input: { action: 'kudos', to: snap.viewer.id, sticker: 'thanks', message: 'x' } }), 'PT402');
  const up = await pm.sb.storage.from('gs-finance-receipts').upload(`x/${crypto.randomUUID()}.png`, new Blob([new Uint8Array([1])]), { contentType: 'image/png' });
  assert.ok(up.error, 'uploads are blocked while read-only');
  // Billing still works so the owner can subscribe.
  assert.equal((await rpc(pm, 'gs_platform', { action: 'billing', id: late.id })).access, 'read_only');
  await rpc(pm, 'gs_platform', { action: 'checkout', id: late.id, plan: 'team', interval: 'year' });
  step('trial over: read-only (reads, export, my record, board ok; writes and uploads PT402), checkout still possible');

  // 9. Subscribing again restores writing; admin console shows plan, MRR, trial extension
  await hook({ type: 'subscription.created', data: subscription(late.id, { id: 'sub_late_' + tag, product_id: 'prod_team_y', seats: 1 }) });
  me = await rpc(pm, 'gs_platform', { action: 'me' });
  w = me.workspaces.find((x) => x.id === late.id);
  assert.deepEqual([w.plan, w.access, w.features], ['team', 'active', []]);
  await rpc(pm, 'gs_save_record', { input: task('after') });
  await rejects(rpc(pm, 'gs_finance_snapshot'), 'PT403');
  const list = await rpc(admin, 'gs_platform', { action: 'admin_list' });
  const row = list.workspaces.find((x) => x.id === late.id);
  assert.deepEqual([row.plan, row.interval, row.access, row.subscription_status], ['team', 'year', 'active', 'active']);
  assert.ok(list.totals.paid >= 1 && list.totals.mrr >= 6);
  await rejects(rpc(admin, 'gs_platform', { action: 'admin_trial', id: late.id, days: 0 }), '22023');
  const ext = await rpc(admin, 'gs_platform', { action: 'admin_trial', id: ws.id, days: 7 });
  assert.ok(Date.parse(ext.trial_ends_at) > Date.now() + 20 * 864e5);
  step('resubscribe restores writes (team plan, finance gated); admin console plan / MRR / trial extension');

  // 10. v5 F5: end the project → archive mode; Archive plan keeps it online; reopen.
  const lateName = me.workspaces.find((x) => x.id === late.id).name;
  await rejects(rpc(pm, 'gs_platform', { action: 'reopen', id: late.id }), '55000');
  await rejects(rpc(pm, 'gs_platform', { action: 'end_project', id: late.id, confirm: 'wrong' }), '22023');
  const ended = await rpc(pm, 'gs_platform', { action: 'end_project', id: late.id, confirm: lateName });
  assert.ok(ended.archived_at);
  assert.ok(Date.parse(ended.archive_until) > Date.now() + 89 * 864e5);
  await rejects(rpc(pm, 'gs_platform', { action: 'end_project', id: late.id, confirm: lateName }), '55000');
  me = await rpc(pm, 'gs_platform', { action: 'me' });
  w = me.workspaces.find((x) => x.id === late.id);
  assert.deepEqual([w.access, w.features], ['archived', []]);
  assert.ok(w.archived_at && w.archive_until);
  assert.ok((await rpc(pm, 'gs_snapshot', { week_start: week })).items.some((i) => i.title === 'after'));
  assert.ok((await rpc(pm, 'gs_export')).records.length >= 2);
  const rec = await rpc(pm, 'gs_my_record', { input: { action: 'list' } });
  await rpc(pm, 'gs_my_record', { input: { action: 'seal', ids: [rec.items[0].id], formats: ['pdf'] } });
  await rejects(rpc(pm, 'gs_save_record', { input: task('archived') }), 'PT402');
  await rejects(rpc(pm, 'gs_my_record', { input: { action: 'seal', ids: [rec.items[0].id], formats: ['pdf'], link: true } }), 'PT402');
  // Still on Team: Archive checkout waits until that subscription ends.
  await rejects(rpc(pm, 'gs_platform', { action: 'checkout', id: late.id, plan: 'archive', interval: 'year' }), '55000');
  await rejects(rpc(pm, 'gs_platform', { action: 'checkout', id: ws.id, plan: 'archive', interval: 'year' }), '22023'); // not archived
  await hook({ type: 'subscription.canceled', data: subscription(late.id, { id: 'sub_late_' + tag, product_id: 'prod_team_y', seats: 1, status: 'canceled', current_period_end: new Date(Date.now() - 864e5).toISOString(), modified_at: new Date().toISOString() }) });
  const archiveCheckout = await rpc(pm, 'gs_platform', { action: 'checkout', id: late.id, plan: 'archive', interval: 'year' });
  assert.ok(archiveCheckout.url);
  const archCall = calls.findLast((c) => c.path === '/v1/checkouts/');
  assert.deepEqual([archCall.body.products, archCall.body.seats], [['prod_archive_y'], 1]);
  await hook({ type: 'subscription.created', data: subscription(late.id, { id: 'sub_arch_' + tag, product_id: 'prod_archive_y', seats: 1, modified_at: new Date(Date.now() + 1000).toISOString() }) });
  me = await rpc(pm, 'gs_platform', { action: 'me' });
  w = me.workspaces.find((x) => x.id === late.id);
  assert.deepEqual([w.plan, w.access, w.archive_until], ['archive', 'archived', null]);
  const archInfo = await rpc(pm, 'gs_platform', { action: 'billing', id: late.id });
  assert.equal(archInfo.archive.year, 48);
  assert.equal(archInfo.archive.available.year, true);
  await rpc(pm, 'gs_platform', { action: 'reopen', id: late.id });
  me = await rpc(pm, 'gs_platform', { action: 'me' });
  w = me.workspaces.find((x) => x.id === late.id);
  assert.equal(w.access, 'read_only', 'the Archive plan alone does not reopen writing');
  assert.equal(w.archived_at, null);
  // After 90 days without the Archive plan the workspace is closed: the owner keeps the backup only.
  const { entitlement, checkAccess } = await import('../src/billing.js');
  const old = { id: 'x', storage: 'do', plan: 'team', archived_at: new Date(Date.now() - 91 * 864e5).toISOString() };
  assert.equal(entitlement(old).state, 'closed');
  assert.equal(entitlement({ ...old, archived_at: new Date(Date.now() - 89 * 864e5).toISOString() }).state, 'archived');
  checkAccess({ ...old, role: 'owner' }, { kind: 'rpc', name: 'gs_export' });
  assert.throws(() => checkAccess({ ...old, role: 'member' }, { kind: 'rpc', name: 'gs_export' }), (e) => e.code === 'PT410');
  assert.throws(() => checkAccess({ ...old, role: 'owner' }, { kind: 'rpc', name: 'gs_save_record' }), (e) => e.code === 'PT410');
  step('project end: archive mode (reads, exports ok; writes PT402), Archive plan (flat, 1 seat), reopen, closed after 90 days');

  console.log('\nAll billing checks passed.');
} finally {
  mock.close();
}
