// V4.5 · one search across what the team wrote down (docs/PRD-v3.md roadmap "기록 통합 검색"):
// tasks, decisions, issues, collaboration checks, meeting notes, weekly summaries, check-ins,
// comments in cards and — only my own — reflections. Everything else is visible to the whole
// workspace already (snapshots), so search shows nothing a member could not open.
//   gs_search({ input: { q, type } }) → { q, results: [{ type, id, recordId, kind, title, snippet, date, person }], more }
//   type: '' (all) | 'records' | 'checkins' | 'comments' | 'reflections'
import { all, parse, fail, seoulDate } from '../lib.js';

const LIMIT = 60;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const like = (q) => `%${q.replace(/[\\%_]/g, (c) => '\\' + c)}%`;

// Every human-written string inside a JSON body (ids, dates and keys left out).
function texts(value, out = []) {
  if (typeof value === 'string') { if (!UUID.test(value) && !/^\d{4}-\d{2}-\d{2}/.test(value)) out.push(value); }
  else if (Array.isArray(value)) value.forEach((v) => texts(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => texts(v, out));
  return out;
}
// A short window around the first match.
function snippet(strings, q) {
  const needle = q.toLocaleLowerCase();
  for (const s of strings) {
    const flat = String(s).replace(/\s+/g, ' ').trim();
    const at = flat.toLocaleLowerCase().indexOf(needle);
    if (at < 0) continue;
    const start = Math.max(0, at - 40);
    return (start ? '…' : '') + flat.slice(start, at + needle.length + 80) + (at + needle.length + 80 < flat.length ? '…' : '');
  }
  return null;
}

export async function gs_search(ctx, { input = {} }) {
  const q = String(input.q || '').replace(/\s+/g, ' ').trim();
  if (q.length < 2) fail('두 글자 이상 입력해 주세요.', '22023');
  if (q.length > 100) fail('검색어는 100자까지예요.', '22023');
  const type = ['records', 'checkins', 'comments', 'reflections'].includes(input.type) ? input.type : '';
  const pattern = like(q);
  const want = (t) => !type || type === t;
  const results = [];

  if (want('records')) {
    const rows = await all(ctx.db, "SELECT id, kind, week, data, created_by, created_at, updated_at FROM records WHERE deleted_at IS NULL AND data LIKE ? ESCAPE '\\' ORDER BY updated_at DESC LIMIT 300", pattern);
    for (const row of rows) {
      const data = parse(row.data, {});
      const title = String(data.title || '');
      const hit = snippet([title], q) !== null ? '' : snippet(texts({ ...data, title: undefined }), q);
      if (hit === null) continue;
      results.push({ type: 'record', id: row.id, recordId: row.id, kind: row.kind, title, snippet: hit || String(data.note || data.evidence || '').replace(/\s+/g, ' ').slice(0, 120),
        date: data.meeting?.date || data.date || seoulDate(row.created_at), person: data.person || row.created_by, status: data.status || '', titleHit: hit === '' });
    }
  }
  if (want('checkins')) {
    // Submitted check-ins of everyone, plus my own drafts.
    const rows = await all(ctx.db, "SELECT id, day, member_id, phase, status, content FROM scrum_entries WHERE content LIKE ? ESCAPE '\\' AND (status = 'submitted' OR member_id = ?) ORDER BY day DESC LIMIT 200", pattern, ctx.me);
    for (const row of rows) {
      const hit = snippet(texts(parse(row.content, {})), q);
      if (hit === null) continue;
      results.push({ type: 'checkin', id: row.id, kind: row.phase === 'morning' ? '오전 스크럼' : '저녁 스크럼', title: '', snippet: hit, date: row.day, person: row.member_id, draft: row.status === 'draft' });
    }
  }
  if (want('comments')) {
    const rows = await all(ctx.db, `SELECT c.id, c.record_id, c.author, c.body, c.created_at, r.kind, json_extract(r.data, '$.title') AS title FROM record_comments c JOIN records r ON r.id = c.record_id
      WHERE c.deleted_at IS NULL AND r.deleted_at IS NULL AND c.body LIKE ? ESCAPE '\\' ORDER BY c.created_at DESC LIMIT 200`, pattern);
    for (const row of rows) {
      const hit = snippet([row.body], q);
      if (hit !== null) results.push({ type: 'comment', id: row.id, recordId: row.record_id, kind: row.kind, title: row.title || '', snippet: hit, date: seoulDate(row.created_at), person: row.author });
    }
  }
  if (want('reflections')) {
    const rows = await all(ctx.db, "SELECT id, kind, period, title, body FROM reflections WHERE member_id = ? AND deleted_at IS NULL AND (title LIKE ? ESCAPE '\\' OR body LIKE ? ESCAPE '\\') ORDER BY period DESC LIMIT 100", ctx.me, pattern, pattern);
    for (const row of rows) {
      const hit = snippet([row.title, ...texts(parse(row.body, {}))], q);
      if (hit !== null) results.push({ type: 'reflection', id: row.id, kind: row.kind === 'case' ? '마일스톤 사례' : '주간 회고', title: row.title || row.period, snippet: hit, date: row.period, person: ctx.me });
    }
  }
  // Title matches first, then newest.
  results.sort((a, b) => Number(Boolean(b.titleHit)) - Number(Boolean(a.titleHit)) || String(b.date).localeCompare(String(a.date)));
  return { q, results: results.slice(0, LIMIT).map(({ titleHit, ...r }) => r), more: results.length > LIMIT };
}
