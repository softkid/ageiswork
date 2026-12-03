// v5 F1 + F3 My record smoke test (docs/PRD-v5.md) against a running Worker (base .dev.vars, fresh DB).
// With MULTI=1 (Worker with TENANCY=multi) it runs inside a Durable Object workspace instead of D1.
import { createClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8787';
const step = (name) => console.log('✓', name);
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
async function account(email, password) {
  const c = client();
  let r = await c.auth.signUp({ email, password });
  if (!r.data.session) r = await c.auth.signInWithPassword({ email, password });
  assert.ifError(r.error);
  return c;
}
const my = (c, input = { action: 'list' }) => rpc(c, 'gs_my_record', { input });

const owner = await account(`owner-${tag}@example.com`, 'record-password-1');
if (MULTI) WORKSPACE = (await rpc(owner, 'gs_platform', { action: 'create', name: `BookSwap ${tag}`, owner_name: 'Owner' })).id;
const due = (days) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);
await rpc(owner, 'gs_workspace_setup', { input: { title: 'BookSwap', brand: 'BookSwap team', owner_name: 'Owner', parts: ['Product', 'Growth'], preset: 'startup',
  members: [{ name: 'Mina', email: `mina-${tag}@example.com` }], milestones: [{ title: 'MVP', due_on: due(10) }] } });
const mina = await account(`mina-${tag}@example.com`, 'record-password-2');
const ownerHome = await rpc(owner, 'gs_home');
const minaHome = await rpc(mina, 'gs_home');
const ownerId = ownerHome.viewer.id;
const minaId = minaHome.viewer.id;
assert.ok(ownerId && minaId && ownerId !== minaId);

const week = (() => { const d = new Date(); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); })();
const base = { kind: '태스크', week, status: '진행 중', priority: '보통', category: '개발', workType: '개발', version: 0, coowners: [], collabPeople: [], collabParts: [], relatedTasks: [] };
const shared = await rpc(owner, 'gs_save_record', { input: { ...base, title: 'Build swap flow', person: minaId, coowners: [ownerId] } });
const sharedDone = await rpc(owner, 'gs_save_record', { input: { ...shared, status: '완료', evidence: 'PR #12', link: 'https://example.com/pr/12', due: due(3) } });
const secret = await rpc(mina, 'gs_save_record', { input: { ...base, title: 'Private chore', person: minaId, keepPrivate: 'on' } });
assert.equal(secret.keepPrivate, true);
await rpc(owner, 'gs_save_record', { input: { ...base, title: 'Owner only task', person: ownerId } });
const attended = await rpc(owner, 'gs_save_record', { input: { kind: '회의록', title: 'Planning meeting', date: week, week, version: 0, status: '미확정', meeting: { type: 'regular', time: '10:00', agenda: 'Scope', decisions: 'Ship MVP', pending: '', followup: 'Mina drafts', attendees: [minaId], sharedIds: [] } } });
await rpc(owner, 'gs_save_record', { input: { kind: '회의록', title: 'Investor prep meeting', date: week, week, version: 0, status: '미확정', meeting: { type: 'regular', time: '11:00', agenda: 'Deck', decisions: '', pending: '', followup: '', attendees: [ownerId], sharedIds: [] } } });
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
await rpc(mina, 'gs_daily_scrum_save', { input: { day: today, phase: 'morning', member_id: minaId, version: 0, status: 'submitted', content: { goals: [{ id: crypto.randomUUID(), text: 'Finish swap flow', schedule: '오전', taskId: shared.id, checklist: [] }] } } });
await rpc(owner, 'gs_recognition', { input: { action: 'kudos', to: minaId, sticker: 'helper', message: 'Thanks for the swap flow', record_id: shared.id } });
step('records, meeting notes, a daily scrum and a kudos card exist');

let rec = await my(mina);
assert.equal(rec.me.name, 'Mina');
assert.equal(rec.workspace.title, 'BookSwap');
assert.deepEqual(rec.policy, { meetings: 'attended', names: 'hide' });
const titles = rec.items.map((i) => i.title);
assert.ok(titles.includes('Build swap flow'));
assert.ok(!titles.includes('Private chore'), 'keep-private records are left out');
assert.ok(!titles.includes('Owner only task'));
assert.ok(titles.includes('Planning meeting'));
assert.ok(!titles.includes('Investor prep meeting'), 'meetings not attended are left out by default');
const task = rec.items.find((i) => i.id === shared.id);
assert.equal(task.role, 'assignee');
assert.equal(task.status, '완료');
assert.equal(task.evidence, 'PR #12');
assert.ok(task.done_at);
assert.equal(task.with, 1, 'other names hidden: a count only');
assert.equal(task.history.length, 2);
assert.equal(task.history[0].action, 'create');
assert.equal(task.history[0].by, 'teammate');
assert.deepEqual(task.history[1].change.status, ['진행 중', '완료']);
assert.ok(task.history[1].fields.includes('evidence'));
const meeting = rec.items.find((i) => i.id === attended.id);
assert.equal(meeting.role, 'attendee');
assert.equal(meeting.meeting.decisions, 'Ship MVP');
assert.equal(meeting.meeting.attendees, 1);
const daily = rec.items.find((i) => i.kind === 'daily');
assert.equal(daily.date, today);
assert.match(daily.note, /Finish swap flow/);
const kudos = rec.items.find((i) => i.kind === 'kudos');
assert.equal(kudos.from, 'teammate');
assert.equal(kudos.sticker, 'helper');
assert.equal(rec.milestones[0].title, 'MVP');
assert.ok(!JSON.stringify(rec).includes('Owner'), 'no teammate names while the policy hides them');
step('member list: own and shared records, history, daily, kudos; private and unattended left out; names hidden');

// The owner sees the co-owned task as co-owner and both meetings (author).
const ownerRec = await my(owner);
assert.equal(ownerRec.items.find((i) => i.id === sharedDone.id).role, 'coowner');
assert.equal(ownerRec.items.filter((i) => i.kind === '회의록').length, 2);
step('owner: co-owner role, meetings they wrote');

// F3 policy
await rejects(my(mina, { action: 'policy', meetings: 'all', names: 'show' }), '42501');
await rejects(my(mina, { action: 'exports' }), '42501');
await rejects(my(owner, { action: 'policy', meetings: 'everything', names: 'show' }), '22023');
await my(owner, { action: 'policy', meetings: 'all', names: 'show' });
rec = await my(mina);
assert.ok(rec.items.some((i) => i.title === 'Investor prep meeting' && i.role === 'team'));
assert.deepEqual(rec.items.find((i) => i.id === shared.id).with, ['Owner']);
assert.equal(rec.items.find((i) => i.id === shared.id).history[0].by, 'Owner');
assert.equal(rec.items.find((i) => i.kind === 'kudos').from, 'Owner');
await my(owner, { action: 'policy', meetings: 'none', names: 'hide' });
rec = await my(mina);
assert.ok(!rec.items.some((i) => i.kind === '회의록'));
step('policy: managers only; meetings none / attended / all; names hide / show');

// Export log
await rejects(my(mina, { action: 'log', count: 0, formats: ['md'] }), '22023');
await rejects(my(mina, { action: 'log', count: 3, formats: ['docx'] }), '22023');
await my(mina, { action: 'log', count: 3, formats: ['md', 'csv'], filters: { type: 'task' } });
const log = await my(owner, { action: 'exports' });
assert.equal(log.exports.length, 1);
assert.equal(log.exports[0].member, 'Mina');
assert.equal(log.exports[0].count, 3);
assert.deepEqual(log.exports[0].formats, ['md', 'csv']);
assert.equal(log.policy.meetings, 'none');
step('exports are logged and visible to managers');

// V5-F2 verifiable export: references + hashes computed on the server, a public verification page.
await rejects(my(mina, { action: 'seal', ids: [], formats: ['md'] }), '22023');
await rejects(my(mina, { action: 'seal', ids: [secret.id], formats: ['md'] }), '22023'); // keep-private: not hers to export
const plain = await my(mina, { action: 'seal', ids: [shared.id, 'unknown'], formats: ['csv'] });
assert.equal(plain.items.length, 1);
assert.match(plain.items[0].ref, /^PR-[0-9A-F]{10}$/);
assert.match(plain.items[0].hash, /^[0-9a-f]{64}$/);
assert.equal(plain.link, null);
const again = await my(mina, { action: 'seal', ids: [shared.id], formats: ['md'] });
assert.deepEqual(again.items, plain.items, 'same record, same reference and hash');
const sealed = await my(mina, { action: 'seal', ids: [shared.id, daily.id], formats: ['pdf'], link: true, lang: 'en' });
assert.equal(sealed.items.length, 2);
assert.ok(sealed.link.path.includes('/verify/'));
assert.equal(sealed.link.status, 'active');
const pageUrl = BASE + sealed.link.path;
let res = await fetch(pageUrl);
assert.equal(res.status, 200);
assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
let html = await res.text();
assert.match(html, /Verified work record/);
assert.match(html, /Mina/);
assert.match(html, /Build swap flow/);
assert.ok(html.includes(plain.items[0].ref) && html.includes(plain.items[0].hash));
assert.match(html, /Not confirmed by the team yet/);
assert.ok(!html.includes('Owner'), 'no teammate names on the page');
html = await (await fetch(`${pageUrl}?q=${plain.items[0].ref.toLowerCase()}`)).text();
assert.match(html, /is part of this record/);
html = await (await fetch(`${pageUrl}?q=${plain.items[0].hash.slice(0, 16)}`)).text();
assert.match(html, /is part of this record/);
html = await (await fetch(`${pageUrl}?q=PR-0000000000`)).text();
assert.match(html, /No record with this reference/);
step('seal: stable PR references and SHA-256; public verification page with lookup, noindex, no teammate names');

await rejects(my(mina, { action: 'endorse', id: sealed.link.id }), '42501');
await my(owner, { action: 'endorse', id: sealed.link.id });
html = await (await fetch(pageUrl)).text();
assert.match(html, /Confirmed by Owner on/);
let links = (await my(mina, { action: 'links' })).links;
assert.equal(links.length, 1);
assert.equal(links[0].endorsed_name, 'Owner');
assert.ok(links[0].views >= 4);
assert.equal((await my(owner, { action: 'exports' })).links.length, 1);
await my(owner, { action: 'endorse', id: sealed.link.id, on: false });
assert.match(await (await fetch(pageUrl)).text(), /Not confirmed by the team yet/);
await my(mina, { action: 'revoke', id: sealed.link.id });
res = await fetch(pageUrl);
assert.equal(res.status, 404);
assert.equal((await fetch(BASE + '/verify/not-a-real-token-at-all-xxxxxxxx')).status, 404);
links = (await my(mina, { action: 'links' })).links;
assert.equal(links[0].status, 'revoked');
assert.ok((await my(owner, { action: 'exports' })).exports.some((e) => e.link_id === sealed.link.id));
step('endorse (managers), withdraw, revoke (owner of the link) → 404; links listed and logged');

console.log('My record tests passed.');
