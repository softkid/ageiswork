// V4.6 smoke test: check-in reminders, against a running Worker (base .dev.vars with VAPID keys and
// PUSH_TEST_ENDPOINT_PREFIX=http://127.0.0.1, fresh DB). With MULTI=1 (TENANCY=multi) it runs in a
// Durable Object workspace. Opens the morning window around "now" (KST); skipped on weekends.
import { createClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import http from 'node:http';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8787';
const tag = Date.now().toString(36);
const MULTI = process.env.MULTI === '1';
let WORKSPACE = '';
const step = (name) => console.log('✓', name);
const client = () => createClient(BASE, 'ageiswork-public', { auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: (url, init = {}) => { const h = new Headers(init.headers); if (WORKSPACE) h.set('x-workspace', WORKSPACE); return fetch(url, { ...init, headers: h }); } } });
const rpc = async (c, name, args = {}) => {
  const { data, error } = await c.rpc(name, args);
  if (error) { const e = new Error(`${name}: ${error.message}`); e.code = error.code; throw e; }
  return data;
};
async function account(email) {
  const c = client();
  let r = await c.auth.signUp({ email, password: 'checkin-password-1' });
  if (!r.data.session) r = await c.auth.signInWithPassword({ email, password: 'checkin-password-1' });
  assert.ifError(r.error);
  return c;
}
const kp = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }).formatToParts(new Date()).map((p) => [p.type, p.value]));
const minutes = (Number(kp.hour) % 24) * 60 + Number(kp.minute);
if (['Sat', 'Sun'].includes(kp.weekday) || minutes < 5 || minutes > 1430) {
  console.log('checkin skipped (weekend or around midnight KST)');
  process.exit(0);
}
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());

// Mock push service: count deliveries per path (payloads are encrypted; tests/e2e.mjs checks those).
const received = [];
const server = http.createServer((req, res) => { req.resume(); req.on('end', () => { received.push(req.url); res.writeHead(201).end(); }); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const subtle = globalThis.crypto.subtle;
const b64u = (b) => Buffer.from(b).toString('base64url');
async function subscribe(c, path) {
  const keys = await subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const pub = new Uint8Array(await subtle.exportKey('raw', keys.publicKey));
  await rpc(c, 'gs_push', { input: { action: 'subscribe', endpoint: `http://127.0.0.1:${port}${path}`, keys: { p256dh: b64u(pub), auth: b64u(crypto.getRandomValues(new Uint8Array(16))) } } });
}
const cron = async () => {
  received.length = 0;
  const r = await fetch(`${BASE}/cdn-cgi/local/explorer/api/local/scheduled?worker=ageiswork`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cron: '*/15 * * * *' }) });
  assert.equal((await r.json()).result?.outcome, 'ok');
  await new Promise((r2) => setTimeout(r2, 800));
  return [...received];
};

try {
  const owner = await account(`checkin-owner-${tag}@example.com`);
  if (MULTI) WORKSPACE = (await rpc(owner, 'gs_platform', { action: 'create', name: `Checkin ${tag}`, owner_name: '오너' })).id;
  await rpc(owner, 'gs_workspace_setup', { input: { title: '체크인', brand: '팀', owner_name: '오너', parts: ['개발'], members: [{ name: '민수', email: `minsu-${tag}@example.com` }, { name: '지수', email: `jisu-${tag}@example.com` }] } });
  const minsu = await account(`minsu-${tag}@example.com`);
  const jisu = await account(`jisu-${tag}@example.com`);
  const snap = await rpc(owner, 'gs_snapshot', { week_start: today });
  const id = (name) => snap.people.find((p) => p.name === name).id;
  await subscribe(owner, '/owner');
  await subscribe(minsu, '/minsu');
  await subscribe(jisu, '/jisu');
  if (!(await rpc(owner, 'gs_push', { input: { action: 'status' } })).configured) { console.log('checkin skipped (no VAPID keys)'); process.exit(0); }

  // Window closed → nothing.
  const scrum = await rpc(owner, 'gs_scrum_snapshot');
  const later = minutes < 720 ? [hhmm(1380), hhmm(1435)] : [hhmm(0), hhmm(4)];
  const closed = minutes < 720 ? [hhmm(780), hhmm(1370)] : [hhmm(5), hhmm(10)];
  await rpc(owner, 'gs_scrum_settings_save', { input: { guidance: scrum.settings.guidance, morning_start: closed[0], morning_end: closed[1], evening_start: later[0], evening_end: later[1], version: scrum.settings.version } });
  assert.deepEqual(await cron(), []);
  step('outside the windows: no reminders');

  // Open the morning window around now. Minsu already checked in; Jisu muted check-in pushes.
  let s2 = await rpc(owner, 'gs_scrum_snapshot');
  await rpc(owner, 'gs_scrum_settings_save', { input: { guidance: s2.settings.guidance, morning_start: hhmm(minutes - 5), morning_end: hhmm(Math.min(minutes + 5, 1439)), evening_start: later[0], evening_end: later[1], version: s2.settings.version } });
  await rpc(minsu, 'gs_daily_scrum_save', { input: { day: today, phase: 'morning', member_id: id('민수'), version: 0, status: 'submitted', content: { goals: [{ text: '오늘 할 일' }] } } });
  await rpc(jisu, 'gs_push', { input: { action: 'prefs', prefs: { checkin: false } } });
  let got = await cron();
  assert.deepEqual(got.sort(), ['/owner'], got.join(','));
  step('window open: reminds who has not checked in (not Minsu who did, not Jisu who muted it)');

  assert.deepEqual(await cron(), []);
  step('once per window');
  console.log('checkin ok');
} finally {
  server.close();
}
