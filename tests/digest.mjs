// V4.5 smoke test: the morning e-mail digest, against a running Worker (wrangler dev) and a mock mail API. The Worker needs in .dev.vars (on top of the base ones):
//   RESEND_API_KEY=test  MAIL_FROM=Pulse <noreply@example.com>  MAIL_API_URL=http://127.0.0.1:8795/emails
// With MULTI=1 (TENANCY=multi) the workspace lives in a Durable Object.
import { createClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import http from 'node:http';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8787';
const MULTI = process.env.MULTI === '1';
const tag = Date.now().toString(36);
const step = (name) => console.log('✓', name);
let WORKSPACE = '';
const bodyOf = (req) => new Promise((r) => { const c = []; req.on('data', (x) => c.push(x)); req.on('end', () => r(Buffer.concat(c).toString())); });
const mails = [];
const mail = http.createServer(async (req, res) => {
  mails.push(JSON.parse(await bodyOf(req) || '{}'));
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({ id: `m${mails.length}` }));
});
await new Promise((r) => mail.listen(8795, '127.0.0.1', r));

const client = (lang) => createClient(BASE, 'ageiswork-public', { auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: (url, init = {}) => { const h = new Headers(init.headers); if (WORKSPACE) h.set('x-workspace', WORKSPACE); if (lang) h.set('x-pulse-lang', lang); return fetch(url, { ...init, headers: h }); } } });
const rpc = async (c, name, args = {}) => {
  const { data, error } = await c.rpc(name, args);
  if (error) { const e = new Error(`${name}: ${error.message}`); e.code = error.code; throw e; }
  return data;
};
async function account(email, lang) {
  const c = client(lang);
  const password = 'digest-password-1';
  const r = await c.auth.signUp({ email, password });
  assert.ifError(r.error);
  if (!r.data.session) {
    const m = mails.findLast((x) => x.to?.[0] === email);
    const link = /https?:\/\/\S+\/auth\/v1\/verify\S+/.exec(m?.text || '')?.[0];
    assert.ok(link, 'confirmation mail');
    await fetch(link, { redirect: 'manual' });
    const s = await c.auth.signInWithPassword({ email, password });
    assert.ifError(s.error);
  }
  return c;
}
const kst = (days = 0) => new Date(Date.parse(new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date()) + 'T12:00:00Z') + days * 864e5).toISOString().slice(0, 10);
const week = (() => { const d = new Date(); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); })();
const cron = async () => {
  const before = mails.length;
  // wrangler dev's local explorer runs the scheduled handler (GET /__scheduled is answered by the assets router).
  const r = await fetch(`${BASE}/cdn-cgi/local/explorer/api/local/scheduled?worker=ageiswork`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cron: '41 23 * * *' }) });
  assert.equal((await r.json()).result?.outcome, 'ok');
  await new Promise((res) => setTimeout(res, 500));
  return mails.slice(before);
};

try {
  const ownerEmail = `digest-owner-${tag}@example.com`;
  const minsuEmail = `minsu-${tag}@example.com`;
  const owner = await account(ownerEmail);
  if (MULTI) WORKSPACE = (await rpc(owner, 'gs_platform', { action: 'create', name: `Digest ${tag}`, owner_name: '오너' })).id;
  await rpc(owner, 'gs_workspace_setup', { input: { title: '다이제스트', brand: '팀', owner_name: '오너', parts: ['개발'], members: [{ name: 'Minsu', email: minsuEmail }] } });
  const minsu = await account(minsuEmail, 'en');
  const snap = await rpc(owner, 'gs_snapshot', { week_start: week });
  const me = snap.viewer.id;
  const ms = snap.people.find((p) => p.name === 'Minsu').id;
  const base = { week, priority: '미지정', part: '', category: '개발', workType: '개발', coowners: [], collabPeople: [], collabParts: [], relatedTasks: [], version: 0 };
  const save = (c, input) => rpc(c, 'gs_save_record', { input: { ...base, ...input } });

  // ── opt-in ──
  let status = await rpc(minsu, 'gs_push', { input: { action: 'status' } });
  assert.equal(status.mail, true);
  assert.equal(status.digest_email, false);
  assert.equal((await rpc(minsu, 'gs_push', { input: { action: 'digest', on: true } })).digest_email, true);
  await rpc(owner, 'gs_push', { input: { action: 'digest', on: true } });
  // Changing push kinds keeps the mail choice.
  await rpc(minsu, 'gs_push', { input: { action: 'prefs', prefs: { due: false } } }).catch((e) => { if (e.code !== '0A000') throw e; });
  status = await rpc(minsu, 'gs_push', { input: { action: 'status' } });
  assert.equal(status.digest_email, true);
  step('opt-in: mail ready, off by default, turned on, kept by push prefs');

  // Nothing to say → no mail.
  assert.equal((await cron()).filter((m) => [ownerEmail, minsuEmail].includes(m.to?.[0])).length, 0);
  step('nothing waiting → no mail');

  // ── what Minsu should get ──
  await save(owner, { kind: '태스크', title: `Late report ${tag}`, status: '진행 중', person: ms, due: kst(-2) });
  await save(owner, { kind: '태스크', title: `Today deck ${tag}`, status: '미확정', person: ms, due: kst(0) });
  await save(owner, { kind: '태스크', title: `Tomorrow call ${tag}`, status: '진행 중', person: ms, due: kst(1) });
  await save(owner, { kind: '태스크', title: `Later thing ${tag}`, status: '진행 중', person: ms, due: kst(6) });
  await save(owner, { kind: '태스크', title: `Owner own ${tag}`, status: '진행 중', person: me, due: kst(9) });
  const collab = await save(owner, { kind: '협업 확인', title: `Check copy ${tag}`, status: '진행 중', person: me, collabPeople: [ms] });
  await rpc(owner, 'gs_comments', { input: { action: 'add', record_id: collab.item?.id || collab.id, body: `@Minsu can you look at the headline?` } });
  // What the owner should get: a decision Minsu proposed.
  await save(minsu, { kind: '주요 결정', title: `Pricing call ${tag}`, status: '미확정', person: ms });

  let sent = await cron();
  const toMinsu = sent.filter((m) => m.to?.[0] === minsuEmail);
  const toOwner = sent.filter((m) => m.to?.[0] === ownerEmail);
  assert.equal(toMinsu.length, 1, 'one mail for Minsu');
  const m = toMinsu[0];
  assert.match(m.subject, /5 things for today/);
  for (const t of ['Overdue (1)', `Late report ${tag}`, 'Due today (1)', `Today deck ${tag}`, 'Due tomorrow (1)', `Tomorrow call ${tag}`, 'Asked to check (1)', `Check copy ${tag}`, 'Comments mentioning you (1)', 'can you look at the headline', '/app/#home', 'Me › Notifications']) assert.ok(m.text.includes(t), `mail has ${t}\n${m.text}`);
  assert.ok(!m.text.includes('Later thing'), 'not due soon');
  assert.ok(!m.text.includes('Owner own'), 'not mine');
  step('Minsu: overdue, today, tomorrow, ask and mention in one English mail');
  assert.equal(toOwner.length, 1, 'one mail for the owner');
  assert.match(toOwner[0].subject, /오늘 확인할 것 1건/);
  assert.ok(toOwner[0].text.includes('확정을 기다리는 결정 (1)') && toOwner[0].text.includes(`Pricing call ${tag}`));
  step('owner: the decision waiting for them, in Korean');

  sent = await cron();
  assert.equal(sent.filter((x) => [ownerEmail, minsuEmail].includes(x.to?.[0])).length, 0);
  step('once a day');

  assert.equal((await rpc(minsu, 'gs_push', { input: { action: 'digest', on: false } })).digest_email, false);
  assert.equal((await rpc(minsu, 'gs_push', { input: { action: 'status' } })).digest_email, false);
  step('turned off');
  console.log('digest ok');
} finally {
  mail.close();
}
