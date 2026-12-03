// V4.4 · conversations in cards (docs/PRD-v3.md F11): short comments on a task, decision, issue or
// collaboration check, with @mentions. On an unconfirmed decision, "확정 요청" posts a confirm entry
// and pings the people who can confirm it. Everyone in the workspace can read and write comments;
// authors (and managers) can remove theirs.
//   gs_comments({ input: { action: 'list', record_id } })            → { comments }
//   gs_comments({ input: { action: 'add', record_id, body, confirm } }) → { comment }
//   gs_comments({ input: { action: 'delete', id } })                  → { ok }
//   gs_comments({ input: { action: 'inbox' } })  → comments of the last 14 days that mention me or sit on my records
import { all, first, stmt, commit, nowIso, uuid, text, parse, fail, denied, notFound } from '../lib.js';
import { rowToItem, assigned } from './records.js';
import { notifyLater, approverIds, L } from '../push.js';

const KINDS = ['태스크', '주요 결정', '미해결 이슈', '협업 확인', '다음 주 우선순위'];
const MAX_BODY = 2000;

const shape = (row) => ({ id: row.id, recordId: row.record_id, author: row.author, body: row.body, kind: row.kind, mentions: parse(row.mentions, []), createdAt: row.created_at });

// "@이름" → member ids. Longest names first so "@김민수" is not read as "@김민".
export function mentionsIn(body, people) {
  const found = new Set();
  const named = people.filter((p) => String(p.name || '').trim().length >= 2).sort((a, b) => b.name.length - a.name.length);
  let rest = String(body || '');
  for (const p of named) {
    const at = '@' + p.name.trim();
    if (rest.includes(at)) {
      found.add(p.id);
      rest = rest.split(at).join(' ');
    }
  }
  return [...found];
}

async function recordOf(ctx, id) {
  const row = await first(ctx.db, 'SELECT * FROM records WHERE id = ?', String(id || ''));
  if (!row || row.deleted_at) notFound();
  const item = rowToItem(row);
  if (!KINDS.includes(item.kind)) fail('이 기록에는 댓글을 달 수 없어요.', '22023');
  return item;
}

export async function gs_comments(ctx, { input = {} }) {
  const action = input.action || 'list';
  if (action === 'list') {
    const item = await recordOf(ctx, input.record_id);
    const rows = await all(ctx.db, 'SELECT * FROM record_comments WHERE record_id = ? AND deleted_at IS NULL ORDER BY created_at LIMIT 200', item.id);
    return { comments: rows.map(shape) };
  }
  if (action === 'add') {
    const item = await recordOf(ctx, input.record_id);
    const confirm = input.confirm === true;
    if (confirm && (item.kind !== '주요 결정' || item.status !== '미확정')) fail('확정을 기다리는 결정에만 요청할 수 있어요.', '22023');
    const body = text(input.body || (confirm ? '확정을 요청해요.' : ''), MAX_BODY, { required: true, label: '댓글' });
    const count = await first(ctx.db, 'SELECT COUNT(*) AS n FROM record_comments WHERE record_id = ? AND deleted_at IS NULL', item.id);
    if ((count?.n || 0) >= 500) fail('댓글이 너무 많아요. 새 기록으로 이어 주세요.', '54000');
    const people = await all(ctx.db, 'SELECT id, name FROM members WHERE active = 1');
    const mentions = mentionsIn(body, people);
    const comment = { id: uuid(), record_id: item.id, author: ctx.me, body, kind: confirm ? 'confirm' : 'comment', mentions: JSON.stringify(mentions), created_at: nowIso() };
    await commit(ctx.db, [stmt(ctx.db, 'INSERT INTO record_comments (id, record_id, author, body, kind, mentions, created_at) VALUES (?,?,?,?,?,?,?)',
      comment.id, comment.record_id, comment.author, comment.body, comment.kind, comment.mentions, comment.created_at)]);
    const actor = ctx.member?.name || '';
    const url = '/app/#inbox';
    const snippet = body.slice(0, 120);
    if (mentions.length) notifyLater(ctx, { to: mentions, kind: 'collab', message: { title: L(`${actor}님이 나를 언급했어요`, `${actor} mentioned you`), body: `${item.title} · ${snippet}`, url, tag: `comment-${comment.id}` } });
    const people2 = [item.person, ...(item.coowners || []), item.dri, item.createdBy].filter((id) => id && !mentions.includes(id));
    if (people2.length) notifyLater(ctx, { to: people2, kind: 'collab', message: { title: L(`${actor}님의 댓글`, `${actor} commented`), body: `${item.title} · ${snippet}`, url, tag: `comment-${item.id}` } });
    if (confirm) notifyLater(ctx, { to: await approverIds(ctx.db, { part: item.part }), kind: 'approval', message: { title: L(`${actor}님이 결정 확정을 요청했어요`, `${actor} asked you to confirm a decision`), body: item.title, url: '/app/#approvals', tag: `decision-${item.id}` } });
    return { comment: shape(comment) };
  }
  if (action === 'delete') {
    const row = await first(ctx.db, 'SELECT * FROM record_comments WHERE id = ? AND deleted_at IS NULL', String(input.id || ''));
    if (!row) notFound('댓글을 찾을 수 없어요.');
    if (row.author !== ctx.me && !ctx.manager) denied('내가 쓴 댓글만 지울 수 있어요.');
    await commit(ctx.db, [stmt(ctx.db, 'UPDATE record_comments SET deleted_at = ? WHERE id = ?', nowIso(), row.id)]);
    return { ok: true };
  }
  if (action === 'inbox') {
    const since = new Date(Date.now() - 14 * 864e5).toISOString();
    const rows = await all(ctx.db, `SELECT c.*, r.kind AS r_kind, r.data AS r_data, r.created_by AS r_created_by FROM record_comments c JOIN records r ON r.id = c.record_id
      WHERE c.deleted_at IS NULL AND r.deleted_at IS NULL AND c.created_at >= ? AND c.author <> ? ORDER BY c.created_at DESC LIMIT 300`, since, ctx.me);
    const out = [];
    for (const row of rows) {
      const record = { ...parse(row.r_data, {}), kind: row.r_kind, createdBy: row.r_created_by };
      const mentioned = parse(row.mentions, []).includes(ctx.me);
      const mine = assigned(record, ctx.me) || record.dri === ctx.me || record.createdBy === ctx.me;
      if (mentioned || mine) out.push({ ...shape(row), mentioned, recordTitle: record.title || '', recordKind: row.r_kind });
      if (out.length >= 40) break;
    }
    return { comments: out };
  }
  fail('알 수 없는 요청이에요.', '22023');
}
