// v4 F9 import smoke test (docs/PRD-v4.md F9) against a running Worker. Connectors are pointed at a
// local mock with .dev.vars: IMPORT_API_BASE=http://127.0.0.1:8796
import { createClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import http from 'node:http';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8787';
const step = (name) => console.log('✓', name);
const tag = Date.now().toString(36);

// ── Mock GitHub API (read-only: anything but GET fails the test) ──
const seen = [];
const mock = http.createServer((req, res) => {
  seen.push(`${req.method} ${req.url}`);
  res.setHeader('content-type', 'application/json');
  if (req.method !== 'GET') { res.statusCode = 405; return res.end('{}'); }
  if (req.url.startsWith('/api.github.com/repos/acme/missing/')) { res.statusCode = 404; return res.end('{}'); }
  if (req.url.startsWith('/api.github.com/repos/acme/app/issues')) {
    const page = Number(new URL(req.url, 'http://x').searchParams.get('page'));
    return res.end(JSON.stringify(page === 1 ? [
      { number: 1, title: 'Fix login bug', state: 'open', html_url: 'https://github.com/acme/app/issues/1', labels: [{ name: 'bug' }], assignees: [{ login: 'mina' }], body: 'Steps…', created_at: '2026-11-01T00:00:00Z', milestone: { title: 'v1.0', due_on: '2026-12-31T00:00:00Z' } },
      { number: 2, title: 'Ship onboarding', state: 'closed', html_url: 'https://github.com/acme/app/issues/2', labels: [], assignees: [], created_at: '2026-10-01T00:00:00Z', closed_at: '2026-11-20T00:00:00Z' },
      { number: 3, title: 'A pull request', state: 'open', pull_request: {}, html_url: 'https://github.com/acme/app/pull/3' }
    ] : []));
  }
  res.statusCode = 404;
  res.end('{}');
});
await new Promise((r) => mock.listen(8796, '127.0.0.1', r));

const client = () => createClient(BASE, 'ageiswork-public', { auth: { persistSession: false, autoRefreshToken: false } });
const rpc = async (c, name, args = {}) => {
  const { data, error } = await c.rpc(name, args);
  if (error) { const e = new Error(`${name}: ${error.message}`); e.code = error.code; throw e; }
  return data;
};
const rejects = async (p, code) => { try { await p; } catch (e) { if (code) assert.equal(e.code, code, e.message); return e; } throw new Error('expected failure'); };
const imp = (c, input) => rpc(c, 'gs_import', { input });
const commitAll = async (c, a, mapping = a.mapping) => {
  const r = await imp(c, { action: 'commit', id: a.id, mapping, items: a.items.filter((x) => !x.already) });
  await imp(c, { action: 'finish', id: a.id, result: r });
  return r;
};
const week = (() => { const d = new Date(); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); })();
const tasks = async (c) => (await rpc(c, 'gs_snapshot', { week_start: week })).items.filter((x) => x.kind === '태스크');

try {
  const owner = client();
  let r = await owner.auth.signUp({ email: `owner-${tag}@example.com`, password: 'import-password-1' });
  if (!r.data.session) r = await owner.auth.signInWithPassword({ email: `owner-${tag}@example.com`, password: 'import-password-1' });
  assert.ifError(r.error);
  await rpc(owner, 'gs_workspace_setup', { input: { title: 'Import', brand: 'Import team', owner_name: 'Owner', parts: ['기획'], preset: 'general', members: [{ name: 'Mina', email: `mina-${tag}@example.com` }] } });

  // 1. A Jira-like CSV (rows already decoded by the browser)
  const rows = [
    ['Summary', 'Issue key', 'Status', 'Assignee', 'Due date', 'Component/s', 'Sprint', 'Labels'],
    ['Design login screen', 'ABC-1', 'In Progress', 'Mina', '2026-12-10', 'Design', 'Sprint 1', 'ui'],
    ['Write API docs', 'ABC-2', 'Done', `kim-${tag}@example.com`, '', 'Backend', '', ''],
    ['Old idea', 'ABC-3', "Won't Do", '', '', '', '', ''],
    ['Set up CI', 'ABC-4', 'To Do', 'Unknown Person', '03/Dec/26', 'Backend', 'Sprint 1', '']
  ];
  const a = await imp(owner, { action: 'analyze', files: [{ name: 'Jira.csv', kind: 'table', rows }] });
  assert.equal(a.items.length, 4);
  assert.equal(a.mapping.statuses['In Progress'].to, '진행 중');
  assert.equal(a.mapping.statuses['Done'].to, '완료');
  assert.equal(a.mapping.statuses["Won't Do"].to, '취소');
  assert.equal(a.mapping.groups.Design.action, 'create');
  const mina = Object.values(a.mapping.people).find((p) => p.name === 'Mina');
  assert.equal(mina.action, 'match');
  assert.equal(a.mapping.milestones['Sprint 1'].due, '2026-12-10', 'sprint due proposed from its latest item');
  step(`analyze: ${a.source_name} recognized, statuses/parts/people mapped`);

  const res = await commitAll(owner, a);
  assert.equal(res.created, 3, 'canceled item skipped by default');
  let list = await tasks(owner);
  const login = list.find((x) => x.title === 'Design login screen');
  assert.equal(login.status, '진행 중');
  assert.ok(login.person, 'owner set from the matched member');
  assert.ok(list.find((x) => x.title === 'Set up CI').note.includes('Unknown Person'), 'unmatched person kept in the note');
  step('commit: records created in Pulse shape, unmatched names kept in notes');

  // 2. Re-import of the same file skips everything already imported
  const again = await imp(owner, { action: 'analyze', files: [{ name: 'Jira.csv', kind: 'table', rows }] });
  assert.ok(again.items.filter((x) => x.already).length >= 3);
  const res2 = await commitAll(owner, again);
  assert.equal(res2.created, 0);
  step('re-import is idempotent');

  // 3. Undo keeps records edited since
  const job = await imp(owner, { action: 'undo', id: a.id });
  assert.equal(job.status, 'undone');
  list = await tasks(owner);
  assert.ok(!list.find((x) => x.title === 'Design login screen'), 'untouched import removed');
  step(`undo: removed ${JSON.stringify(job.summary.undo.removed)}, kept ${JSON.stringify(job.summary.undo.kept)}`);
  await rejects(imp(owner, { action: 'commit', id: a.id, mapping: a.mapping, items: a.items }), '55000');

  // 4. Markdown meeting notes
  const md = await imp(owner, { action: 'analyze', files: [{ name: 'notes.md', kind: 'text', text: '# Weekly\n- [ ] Call the vendor @Mina\n- [x] Book the room\nDecision: launch in January\n' }] });
  assert.deepEqual(md.items.map((x) => x.type).sort(), ['decision', 'task', 'task']);
  step('markdown: checklist lines → tasks, decision lines → key decisions');

  // 5. Connector (mock GitHub): only GET requests, PRs skipped
  const gh = await imp(owner, { action: 'analyze', connect: { source: 'github', repo: 'https://github.com/acme/app' } });
  assert.equal(gh.via, 'connect');
  assert.deepEqual(gh.items.map((x) => x.title), ['Fix login bug', 'Ship onboarding']);
  assert.equal(gh.mapping.milestones['v1.0'].due, '2026-12-31');
  assert.ok(seen.every((s) => s.startsWith('GET ')));
  const ghRes = await commitAll(owner, gh);
  assert.equal(ghRes.created, 2);
  await rejects(imp(owner, { action: 'analyze', connect: { source: 'github', repo: 'acme/missing' } }), 'IM404');
  await rejects(imp(owner, { action: 'analyze', connect: { source: 'github', repo: 'not a repo' } }), '22023');
  step('connector: GitHub read with GET only, milestone due carried, errors coded');

  const hist = await imp(owner, { action: 'list' });
  assert.ok(hist.imports.some((x) => x.status === 'undone') && hist.imports.some((x) => x.status === 'done'));
  step('history lists done and undone imports');

  // 6. Members cannot import
  const member = client();
  let m = await member.auth.signUp({ email: `mina-${tag}@example.com`, password: 'import-password-2' });
  if (!m.data.session) m = await member.auth.signInWithPassword({ email: `mina-${tag}@example.com`, password: 'import-password-2' });
  assert.ifError(m.error);
  await rejects(imp(member, { action: 'list' }));
  step('members cannot import');
  console.log('\nimport smoke test passed');
} finally {
  mock.close();
}
