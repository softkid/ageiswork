// v4 F8b launch kit smoke test (docs/PRD-v4.md F8b) against a running Worker with a mock mail API
// and a mock AI. The Worker needs in .dev.vars:
//   RESEND_API_KEY=test  MAIL_FROM=Pulse <noreply@example.com>  MAIL_API_URL=http://127.0.0.1:8795/emails
//   RAON_API_KEY=test  RAON_BASE_URL=http://127.0.0.1:8798/v1
import { createClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import http from 'node:http';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8787';
const step = (name) => console.log('✓', name);
const tag = Date.now().toString(36);
const listen = (server, port) => new Promise((r) => server.listen(port, '127.0.0.1', r));
const bodyOf = (req) => new Promise((r) => { const c = []; req.on('data', (x) => c.push(x)); req.on('end', () => r(Buffer.concat(c).toString())); });

// ── Mock mail API (Resend shape) ──
const mails = [];
const mail = http.createServer(async (req, res) => {
  mails.push(JSON.parse(await bodyOf(req) || '{}'));
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({ id: `m${mails.length}` }));
});
await listen(mail, 8795);
// ── Mock AI ──
const ai = http.createServer(async (req, res) => {
  const body = JSON.parse(await bodyOf(req) || '{}');
  const system = body.messages?.[0]?.content || '';
  let content = '{}';
  if (system.includes('cold e-mail')) content = JSON.stringify({ subject: 'BookSwap — trusted textbook swaps', body: 'Hi {{name}},\n\nBookSwap lets students swap textbooks safely, verified by school e-mail. We reached our MVP milestone.\n\nWould you be open to a 20-minute call?\n\nBest,\nOwner' });
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({ choices: [{ finish_reason: 'stop', message: { content } }] }));
});
await listen(ai, 8798);

const client = () => createClient(BASE, 'ageiswork-public', { auth: { persistSession: false, autoRefreshToken: false } });
const rpc = async (c, name, args = {}) => {
  const { data, error } = await c.rpc(name, args);
  if (error) { const e = new Error(`${name}: ${error.message}`); e.code = error.code; throw e; }
  return data;
};
const rejects = async (p, code) => { try { await p; } catch (e) { if (code) assert.equal(e.code, code, e.message); return e; } throw new Error('expected failure'); };
const launch = (c, input) => rpc(c, 'gs_launch', { input });
// With mail configured, sign-up needs the confirmation link from the (mock) e-mail.
async function account(email, password, lang) {
  const c = lang ? createClient(BASE, 'ageiswork-public', { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { 'x-pulse-lang': lang } } }) : client();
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

try {
  const ownerEmail = `owner-${tag}@example.com`;
  const owner = await account(ownerEmail, 'launch-password-1');
  const due = (days) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);
  await rpc(owner, 'gs_workspace_setup', { input: { title: 'BookSwap', brand: 'BookSwap team', owner_name: 'Owner', parts: ['Product', 'Growth'], preset: 'startup',
    members: [{ name: 'Mina Secret', email: `mina-${tag}@example.com` }], milestones: [{ title: 'MVP', due_on: due(10) }, { title: 'Public beta', due_on: due(40) }] } });
  await rpc(owner, 'gs_product', { input: { action: 'save', title: 'BookSwap', stage: 'mvp', summary: 'Textbook swaps between students, verified by school e-mail', target: 'University students', market_notes: 'Competes with campus marketplaces', direction: 'Trust first' } });
  await rpc(owner, 'gs_save_record', { input: { kind: '태스크', title: 'Secret internal task', status: '완료', evidence: 'PR #1', version: 0, coowners: [], collabPeople: [], collabParts: [], relatedTasks: [] } });

  let kit = await launch(owner, { action: 'list' });
  assert.equal(kit.final.title, 'Public beta');
  assert.equal(kit.mail_ready, true);
  assert.deepEqual(Object.values(kit.docs), [null, null, null]);
  step('kit: final milestone known, mail ready, no drafts yet');

  const email = await launch(owner, { action: 'generate', kind: 'email', lang: 'en' });
  assert.match(email.subject, /BookSwap/);
  assert.match(email.body, /^Hi \{\{name\}\},/);
  assert.match(email.body, /Milestones reached: 0 of 2/);
  const plan = await launch(owner, { action: 'generate', kind: 'plan', lang: 'en' });
  assert.match(plan.body, /## Traction/);
  assert.match(plan.body, /\(to fill in: /);
  const ir = await launch(owner, { action: 'generate', kind: 'ir', lang: 'en' });
  assert.ok(ir.slides.length >= 8);
  const all = JSON.stringify([email, plan, ir]);
  assert.ok(!all.includes('Secret internal task') && !all.includes('Mina Secret'), 'no task titles or member names');
  const ko = await launch(owner, { action: 'generate', kind: 'plan', lang: 'ko', version: plan.version });
  assert.match(ko.body, /## 성과\(트랙션\)/);
  await rejects(launch(owner, { action: 'generate', kind: 'plan', lang: 'en', version: plan.version }), '40001');
  step('drafts: e-mail, business plan, IR deck from facts (EN/KO), private details left out');

  const edited = await launch(owner, { action: 'save', kind: 'email', version: email.version, subject: 'Hello from BookSwap', body: 'Hi {{name}} at {{firm}},\n\nShort note.\n\nOwner' });
  assert.equal(edited.source, 'edited');
  const polished = await launch(owner, { action: 'generate', kind: 'email', lang: 'en', ai: true, version: edited.version });
  assert.equal(polished.source, 'ai');
  assert.match(polished.subject, /trusted textbook/);
  await launch(owner, { action: 'save', kind: 'email', version: polished.version, subject: 'Hello {{name}} from BookSwap', body: 'Hi {{name}} at {{firm}},\n\nShort note.\n\nOwner' });
  step('edit and AI polish');

  const a = await launch(owner, { action: 'investor_save', name: 'Ada Lovelace', email: 'ADA@fund.example', firm: 'Analytical Fund' });
  const b = await launch(owner, { action: 'investor_save', name: 'Grace Hopper', email: 'grace@vc.example' });
  await rejects(launch(owner, { action: 'investor_save', name: 'Ada again', email: 'ada@fund.example' }), '23505');
  await rejects(launch(owner, { action: 'investor_save', name: 'Bad', email: 'not-an-email' }), '22023');
  assert.equal(a.email, 'ada@fund.example');
  step('investors added one by one; duplicates and bad addresses refused');

  const before = mails.length;
  const sent = await launch(owner, { action: 'send', ids: [a.id, b.id], origin: BASE });
  assert.equal(sent.sent, 2);
  const out = mails.slice(before);
  assert.equal(out.length, 2);
  for (const m of out) assert.equal(m.to.length, 1, 'one recipient per e-mail');
  const toAda = out.find((m) => m.to[0] === 'ada@fund.example');
  assert.equal(toAda.subject, 'Hello Ada from BookSwap');
  assert.match(toAda.text, /^Hi Ada at Analytical Fund,/);
  assert.equal(toAda.reply_to, ownerEmail);
  assert.match(toAda.from, /^Owner · BookSwap team <noreply@example\.com>$/);
  const optout = /(http\S+\/optout\/\S+)/.exec(toAda.text)?.[1];
  assert.ok(optout && toAda.headers['List-Unsubscribe'] === `<${optout}>`);
  kit = await launch(owner, { action: 'list' });
  assert.equal(kit.investors.find((x) => x.id === a.id).stage, 'contacted');
  assert.equal(kit.sends.length, 2);
  step('send: one e-mail per investor, personalized, reply-to the sender, opt-out link and header');

  const again = await launch(owner, { action: 'send', ids: [a.id], origin: BASE });
  assert.deepEqual([again.sent, again.skipped[0].reason], [0, 'recent']);
  await rejects(launch(owner, { action: 'send', ids: Array.from({ length: 26 }, (_, i) => `x${i}`), origin: BASE }), '54000');
  step('no re-send within 3 days; no bulk sends');

  const page = await fetch(optout);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /<form method="post">/);
  kit = await launch(owner, { action: 'list' });
  assert.ok(!kit.investors.find((x) => x.id === a.id).opted_out_at, 'GET (mail scanners) does not opt out');
  const posted = await fetch(optout, { method: 'POST' });
  assert.equal(posted.status, 200);
  kit = await launch(owner, { action: 'list' });
  assert.ok(kit.investors.find((x) => x.id === a.id).opted_out_at);
  assert.equal((await fetch(optout.replace(/[^/]+$/, 'bogus-token-that-does-not-exist'))).status, 404);
  await launch(owner, { action: 'investor_remove', id: a.id });
  const readded = await launch(owner, { action: 'investor_save', name: 'Ada', email: 'ada@fund.example' });
  assert.ok(readded.opted_out_at, 'opt-out survives removing and re-adding');
  const r3 = await launch(owner, { action: 'send', ids: [readded.id], origin: BASE });
  assert.deepEqual([r3.sent, r3.skipped[0].reason], [0, 'opted_out']);
  step('opt-out: button page, POST records it, it sticks');

  assert.equal(mails.find((m) => m.to?.[0] === ownerEmail).subject, '[Sysnal Pulse] 가입 확인');
  const member = await account(`mina-${tag}@example.com`, 'launch-password-2', 'en');
  const confirmMail = mails.find((m) => m.to?.[0] === `mina-${tag}@example.com`);
  assert.equal(confirmMail.subject, '[Sysnal Pulse] Confirm your e-mail');
  assert.match(confirmMail.text, /^Open this link to confirm your sign-up/);
  step('sign-up e-mail in the app language (KO / EN)');
  await rejects(launch(member, { action: 'list' }), '42501');
  step('members cannot open the launch kit');
  console.log('\nlaunch smoke test passed');
} finally {
  mail.close();
  ai.close();
}
