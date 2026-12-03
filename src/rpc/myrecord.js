// v5 F1 + F3 · My record: a member's own work, ready to export (docs/PRD-v5.md).
// Returns only what the member owns or shares — tasks they are assigned / co-own / are DRI of,
// decisions and issues they own or wrote, their stand-ups (records and daily scrum entries),
// meeting notes the workspace policy allows, kudos and badges they received — with each record's
// change history. Finance, investor and launch-kit data are never part of it. Records marked
// "keep private" are left out. Exports are built in the browser and logged here.
import { all, first, run, parse, nowIso, uuid, oneOf, fail, notFound, seoulDate as seoulDay } from '../lib.js';
import { requireManager } from '../context.js';
import { loadRecords, TASK } from './records.js';
import { PAGE_HEADERS, STYLE } from './share.js';

export const POLICY_DEFAULT = { meetings: 'attended', names: 'hide' };
const MEETINGS = ['none', 'attended', 'all'];
const NAMES = ['hide', 'show'];
const FORMATS = ['pdf', 'md', 'html', 'csv'];
const OWN_KINDS = ['주요 결정', '미해결 이슈', '협업 확인', '다음 주 우선순위', '주간 요약'];
const STANDUP_KINDS = ['오전 스크럼', '저녁 스크럼', '태스크 기록'];
const TRACKED = ['title', 'status', 'due', 'start', 'part', 'person', 'coowners', 'evidence', 'link', 'note', 'milestoneId', 'priority', 'dri'];
const clip = (s, n) => String(s ?? '').slice(0, n);
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const sha256hex = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const tokenHash = async (s) => b64url(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const LINK_DAYS = { min: 7, max: 365, default: 180 };
// v5 F2: the fields a record's hash covers, in a fixed order (format version first).
export const SEALED = ['id', 'kind', 'role', 'title', 'status', 'start', 'due', 'done_at', 'date', 'evidence', 'link'];
export const sealOf = async (item) => sha256hex(JSON.stringify(['pulse-record-1', ...SEALED.map((k) => String(item[k] ?? ''))]));
export const refOf = async (id) => `PR-${(await sha256hex(`ref:${id}`)).slice(0, 10).toUpperCase()}`;

export async function exportPolicy(db) {
  const row = await first(db, "SELECT export_policy FROM workspace WHERE id = 'main'");
  const p = { ...POLICY_DEFAULT, ...parse(row?.export_policy, {}) };
  return { meetings: MEETINGS.includes(p.meetings) ? p.meetings : POLICY_DEFAULT.meetings, names: NAMES.includes(p.names) ? p.names : POLICY_DEFAULT.names };
}

// Change history of one record: who (me / a teammate / a name), when, which fields changed.
function historyOf(events, current, me, nameOf) {
  const states = events.map((e) => parse(e.before_payload, null));
  return events.map((e, i) => {
    const before = states[i];
    const after = i + 1 < events.length ? states[i + 1] : current;
    const fields = before && after ? TRACKED.filter((k) => JSON.stringify(before[k] ?? '') !== JSON.stringify(after[k] ?? '')) : [];
    const change = {};
    if (before && after && fields.includes('status')) change.status = [before.status || '', after.status || ''];
    if (before && after && fields.includes('due')) change.due = [before.due || '', after.due || ''];
    return { at: e.happened_at, action: e.action, by: e.actor === me ? 'me' : nameOf(e.actor), fields, change };
  });
}

async function myRecord(ctx) {
  const db = ctx.db;
  const me = ctx.me;
  const [policy, records, members, parts, milestones, history, entries, kudos, badges, ws, reflections] = await Promise.all([
    exportPolicy(db),
    loadRecords(db, { includeDeleted: false }),
    all(db, 'SELECT id, name FROM members'),
    all(db, 'SELECT id, name FROM parts'),
    all(db, 'SELECT id, title, due_on, completed_on, outcome FROM milestones ORDER BY due_on'),
    all(db, 'SELECT record_id, action, actor, happened_at, before_payload FROM record_history ORDER BY id'),
    all(db, "SELECT day, phase, content, updated_at FROM scrum_entries WHERE member_id = ? AND status = 'submitted' ORDER BY day, phase", me),
    all(db, 'SELECT from_member, sticker, message, record_id, created_at FROM kudos WHERE to_member = ? AND deleted_at IS NULL ORDER BY created_at', me),
    all(db, 'SELECT badge, period, awarded_at FROM badge_awards WHERE member_id = ? ORDER BY awarded_at', me),
    first(db, "SELECT title, brand FROM workspace WHERE id = 'main'"),
    all(db, 'SELECT * FROM reflections WHERE member_id = ? AND deleted_at IS NULL ORDER BY period', me)
  ]);
  const showNames = policy.names === 'show';
  const memberName = (id) => members.find((m) => m.id === id)?.name || '';
  const nameOf = (id) => (id === me ? 'me' : showNames ? memberName(id) || 'teammate' : 'teammate');
  const byRecord = new Map();
  for (const h of history) {
    if (!byRecord.has(h.record_id)) byRecord.set(h.record_id, []);
    byRecord.get(h.record_id).push(h);
  }
  const role = (r) => {
    if (r.kind === TASK) return r.person === me ? 'assignee' : (r.coowners || []).includes(me) ? 'coowner' : r.dri === me ? 'dri' : '';
    if (r.kind === '회의록') return r.createdBy === me ? 'author' : (r.meeting?.attendees || []).includes(me) ? 'attendee' : policy.meetings === 'all' ? 'team' : '';
    if (STANDUP_KINDS.includes(r.kind)) return r.person === me ? 'author' : '';
    if (OWN_KINDS.includes(r.kind)) return r.dri === me ? 'dri' : r.person === me ? 'owner' : r.createdBy === me ? 'author' : (r.collabPeople || []).includes(me) ? 'collaborator' : '';
    return '';
  };
  const items = [];
  for (const r of records) {
    if (r.keepPrivate) continue;
    if (r.kind === '회의록' && policy.meetings === 'none') continue;
    if (r.kind === '회의록' && policy.meetings === 'attended' && !['author', 'attendee'].includes(role(r))) continue;
    const how = role(r);
    if (!how) continue;
    const others = r.kind === TASK ? [r.person, ...(r.coowners || [])].filter((id) => id && id !== me) : [];
    const doneAt = r.status === '완료' ? (byRecord.get(r.id) || []).concat().reverse().find((e) => parse(e.before_payload, {})?.status !== '완료')?.happened_at || r.updatedAt : '';
    items.push({
      id: r.id, kind: r.kind, role: how, title: clip(r.title, 300), status: r.status || '', priority: r.priority || '',
      part: r.part || '', milestoneId: r.milestoneId || '', start: r.start || '', due: r.due || '', date: r.date || '',
      week: r.week || '', created_at: r.createdAt, updated_at: r.updatedAt, done_at: r.status === '완료' ? (doneAt > r.updatedAt ? r.updatedAt : doneAt) : '',
      evidence: clip(r.evidence, 500), link: r.link || '', note: clip(r.note, 4000),
      with: showNames ? others.map(memberName).filter(Boolean) : others.length,
      fields: STANDUP_KINDS.includes(r.kind) ? Object.fromEntries(['goal', 'planned', 'schedule', 'coordination', 'done', 'ongoing', 'delayReason', 'incidents', 'nextPlan'].filter((k) => r[k]).map((k) => [k, clip(r[k], 2000)])) : undefined,
      meeting: r.kind === '회의록' && r.meeting ? { type: r.meeting.type, time: r.meeting.time, agenda: clip(r.meeting.agenda, 4000), decisions: clip(r.meeting.decisions, 4000), pending: clip(r.meeting.pending, 4000), followup: clip(r.meeting.followup, 4000), attendees: (r.meeting.attendees || []).length } : undefined,
      history: historyOf(byRecord.get(r.id) || [], r, me, nameOf)
    });
  }
  // Daily scrum (the stand-up screen): one item per submitted entry.
  for (const e of entries) {
    const c = parse(e.content, {});
    const lines = e.phase === 'morning'
      ? (c.goals || []).map((g) => `- ${clip(g.text, 300)}`)
      : [...(c.results || []).map((r) => `- [${r.outcome}] ${clip(r.text, 300)}${r.note ? ` — ${clip(r.note, 600)}` : ''}`), ...c.additional ? [`+ ${clip(c.additional, 2000)}`] : [], ...c.issues ? [`! ${clip(c.issues, 2000)}`] : [], ...(c.next || []).map((g) => `> ${clip(g.text, 300)}`)];
    items.push({ id: `daily:${e.day}:${e.phase}`, kind: 'daily', role: 'author', phase: e.phase, title: '', status: '', part: '', milestoneId: '', date: e.day,
      created_at: e.updated_at, updated_at: e.updated_at, note: lines.join('\n'), outcomes: e.phase === 'evening' ? (c.results || []).map((r) => r.outcome) : [], history: [] });
  }
  for (const k of kudos) items.push({ id: `kudos:${k.created_at}:${k.from_member}`, kind: 'kudos', role: 'received', sticker: k.sticker, title: '', note: clip(k.message, 500),
    from: nameOf(k.from_member), record_id: k.record_id || '', date: k.created_at.slice(0, 10), created_at: k.created_at, updated_at: k.created_at, part: '', milestoneId: '', status: '', history: [] });
  for (const b of badges) items.push({ id: `badge:${b.badge}:${b.period}`, kind: 'badge', role: 'received', badge: b.badge, period: b.period, title: '', date: b.awarded_at.slice(0, 10),
    created_at: b.awarded_at, updated_at: b.awarded_at, part: '', milestoneId: '', status: '', history: [] });
  // v5 F4: the member's own reflections (weekly 3 lines, milestone cases).
  for (const r of reflections) {
    const body = parse(r.body, {});
    const parts_ = r.kind === 'weekly' ? ['finished', 'learned', 'blocked'] : ['problem', 'actions', 'result'];
    items.push({ id: `reflection:${r.id}`, kind: 'reflection', role: 'author', reflection: r.kind, title: clip(r.title, 300), status: '', part: '',
      milestoneId: r.kind === 'case' ? r.period : '', date: r.kind === 'weekly' ? r.period : seoulDay(r.created_at), created_at: r.created_at, updated_at: r.updated_at,
      sections: Object.fromEntries(parts_.filter((k) => body[k]).map((k) => [k, clip(body[k], 4000)])), refs: parse(r.refs, []), source: r.source, history: [] });
  }
  const usedParts = new Set(items.map((i) => i.part).filter(Boolean));
  return {
    me: { id: me, name: ctx.member.name, position: ctx.member.position || '' },
    workspace: { title: ws?.title || '', brand: ws?.brand || '' },
    policy,
    parts: parts.filter((p) => usedParts.has(p.id)),
    milestones: milestones.map((m) => ({ id: m.id, title: m.title, due_on: m.due_on, reached: Boolean(m.completed_on || m.outcome === 'met') })),
    items,
    generated_at: nowIso()
  };
}

// input.action: list | log { count, formats, filters } | policy { meetings, names } (admins) | exports (admins)
export async function gs_my_record(ctx, { input = {} }) {
  const db = ctx.db;
  const action = input.action || 'list';
  if (action === 'list') return myRecord(ctx);
  if (action === 'log') {
    const count = Math.max(0, Math.min(100000, Number(input.count) || 0));
    if (!count) fail('내보낼 기록을 골라 주세요.', '22023');
    const formats = (Array.isArray(input.formats) ? input.formats : [input.formats]).filter((f) => FORMATS.includes(f));
    if (!formats.length) fail('내보내기 형식을 골라 주세요.', '22023');
    const id = uuid();
    await run(db, 'INSERT INTO exports (id, member_id, created_at, item_count, formats, filters) VALUES (?,?,?,?,?,?)',
      id, ctx.me, nowIso(), count, formats.join(','), clip(JSON.stringify(input.filters || {}), 2000));
    return { id };
  }
  if (action === 'seal') return seal(ctx, input);
  if (action === 'links') {
    const rows = await all(db, 'SELECT * FROM verify_links WHERE member_id = ? ORDER BY created_at DESC LIMIT 100', ctx.me);
    return { links: rows.map((r) => linkJson(r)) };
  }
  if (action === 'revoke') {
    const row = await first(db, 'SELECT * FROM verify_links WHERE id = ?', String(input.id || ''));
    if (!row) notFound('검증 링크를 찾을 수 없어요.');
    if (row.member_id !== ctx.me) requireManager(ctx);
    await run(db, 'UPDATE verify_links SET revoked_at = COALESCE(revoked_at, ?) WHERE id = ?', nowIso(), row.id);
    return { ok: true };
  }
  requireManager(ctx);
  if (action === 'endorse') {
    const row = await first(db, 'SELECT * FROM verify_links WHERE id = ?', String(input.id || ''));
    if (!row) notFound('검증 링크를 찾을 수 없어요.');
    if (input.on === false) await run(db, 'UPDATE verify_links SET endorsed_by = NULL, endorsed_name = NULL, endorsed_at = NULL WHERE id = ?', row.id);
    else await run(db, 'UPDATE verify_links SET endorsed_by = ?, endorsed_name = ?, endorsed_at = ? WHERE id = ?', ctx.me, ctx.member.name, nowIso(), row.id);
    return { ok: true };
  }
  if (action === 'policy') {
    const policy = { meetings: oneOf(input.meetings, MEETINGS, '회의록 범위'), names: oneOf(input.names, NAMES, '이름 표시') };
    await run(db, "UPDATE workspace SET export_policy = ?, updated_at = ? WHERE id = 'main'", JSON.stringify(policy), nowIso());
    return { policy };
  }
  if (action === 'exports') {
    const rows = await all(db, 'SELECT e.*, m.name FROM exports e LEFT JOIN members m ON m.id = e.member_id ORDER BY e.created_at DESC LIMIT 100');
    const links = await all(db, 'SELECT * FROM verify_links ORDER BY created_at DESC LIMIT 100');
    return { exports: rows.map((r) => ({ id: r.id, member: r.name || '', created_at: r.created_at, count: r.item_count, formats: r.formats.split(','), link_id: r.link_id || null })),
      links: links.map((r) => linkJson(r)), policy: await exportPolicy(db) };
  }
  fail('지원하지 않는 작업이에요.', '22023');
}

// ── v5 F2 · verifiable export ──
const linkJson = (row, now = nowIso()) => ({
  id: row.id, member: row.member_name, created_at: row.created_at, expires_at: row.expires_at, revoked_at: row.revoked_at,
  count: parse(row.items, []).length, period: row.period, views: row.views, last_viewed_at: row.last_viewed_at,
  endorsed_name: row.endorsed_name || null, endorsed_at: row.endorsed_at || null,
  status: row.revoked_at ? 'revoked' : row.expires_at <= now ? 'expired' : 'active'
});

// input: { ids, formats, filters, link?: boolean, days?, lang? } → each picked record's reference and
// SHA-256 (computed here from the stored records, so a reader can trust them), the export logged,
// and optionally a public verification page.
async function seal(ctx, input) {
  const db = ctx.db;
  const ids = new Set((Array.isArray(input.ids) ? input.ids : []).map(String).slice(0, 5000));
  if (!ids.size) fail('내보낼 기록을 골라 주세요.', '22023');
  const formats = (Array.isArray(input.formats) ? input.formats : [input.formats]).filter((f) => FORMATS.includes(f));
  if (!formats.length) fail('내보내기 형식을 골라 주세요.', '22023');
  const rec = await myRecord(ctx);
  const picked = rec.items.filter((i) => ids.has(i.id));
  if (!picked.length) fail('내보낼 기록을 찾을 수 없어요. 새로고침 후 다시 골라 주세요.', '22023');
  const sealed = await Promise.all(picked.map(async (i) => ({ id: i.id, ref: await refOf(i.id), hash: await sealOf(i) })));
  const now = nowIso();
  let link = null;
  if (input.link) {
    const days = Math.max(LINK_DAYS.min, Math.min(LINK_DAYS.max, Number(input.days) || LINK_DAYS.default));
    const token = b64url(crypto.getRandomValues(new Uint8Array(24)));
    const days_ = picked.map((i) => String(i.done_at || i.date || i.due || i.created_at || '').slice(0, 10)).filter(Boolean).sort();
    const row = {
      id: uuid(), token_hash: await tokenHash(token), member_id: ctx.me, member_name: ctx.member.name, position: ctx.member.position || '',
      period: days_.length ? `${days_[0]} – ${days_[days_.length - 1]}` : '', lang: input.lang === 'ko' ? 'ko' : 'en',
      items: JSON.stringify(picked.map((i, n) => ({ ref: sealed[n].ref, hash: sealed[n].hash, kind: i.kind, title: i.kind === 'daily' || i.kind === 'kudos' || i.kind === 'badge' ? '' : clip(i.title, 200),
        status: i.status || '', date: String(i.done_at || i.date || i.due || '').slice(0, 10), phase: i.phase || '', badge: i.badge || '', sticker: i.sticker || '' }))),
      created_at: now, expires_at: new Date(Date.now() + days * 864e5).toISOString()
    };
    await run(db, 'INSERT INTO verify_links (id, token_hash, member_id, member_name, position, period, items, lang, created_at, expires_at) VALUES (?,?,?,?,?,?,?,?,?,?)',
      row.id, row.token_hash, row.member_id, row.member_name, row.position, row.period, row.items, row.lang, row.created_at, row.expires_at);
    link = { ...linkJson(row, now), path: `${ctx.env.VERIFY_PREFIX || '/verify/'}${token}` };
  }
  const id = uuid();
  await run(db, 'INSERT INTO exports (id, member_id, created_at, item_count, formats, filters, link_id) VALUES (?,?,?,?,?,?,?)',
    id, ctx.me, now, picked.length, formats.join(','), clip(JSON.stringify(input.filters || {}), 2000), link?.id || null);
  return { export_id: id, items: sealed, link, generated_at: now };
}

// GET /verify/<token>[?q=PR-… or hash]: the exported records' references and hashes as they were at
// export time, the workspace, the member, and the endorsement. No login, noindex, expiring.
const VERIFY_WORDS = {
  en: {
    kicker: 'Verified work record', team: 'Team', period: 'Period', exported: 'Exported', records: 'Records', expires: 'Open until',
    endorsed: (n, d) => `Confirmed by ${n} on ${d}`, notEndorsed: 'Not confirmed by the team yet', check: 'Check a record', checkBtn: 'Check',
    placeholder: 'PR-… reference or SHA-256', found: (r) => `${r} is part of this record.`, missing: 'No record with this reference or hash in this export.',
    ref: 'Reference', title: 'Record', status: 'Status', date: 'Date', hash: 'SHA-256',
    foot: (d) => `Records as they were when exported from Sysnal Pulse. The SHA-256 covers each record's exported fields; compare it with the exported file. This page is open until ${d}.`,
    kinds: { 태스크: 'Task', '주요 결정': 'Key decision', '미해결 이슈': 'Open issue', 회의록: 'Meeting notes', daily: 'Daily scrum', kudos: 'Kudos', badge: 'Badge', '오전 스크럼': 'Morning stand-up', '저녁 스크럼': 'Evening stand-up', '태스크 기록': 'Task log', '협업 확인': 'Collaboration check', '다음 주 우선순위': "Next week's priority", '주간 요약': 'Weekly summary' },
    statuses: { 미확정: 'Unconfirmed', 확정: 'Confirmed', '진행 중': 'In progress', 완료: 'Done', 지연: 'Delayed', 보류: 'On hold', 취소: 'Canceled' },
    fmt: (iso) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Seoul' })
  },
  ko: {
    kicker: '검증된 업무 기록', team: '팀', period: '기간', exported: '내보낸 날', records: '기록', expires: '열람 기한',
    endorsed: (n, d) => `${n} 님이 ${d}에 확인했어요`, notEndorsed: '아직 팀의 확인을 받지 않았어요', check: '기록 확인하기', checkBtn: '확인',
    placeholder: 'PR-… 참조 번호 또는 SHA-256', found: (r) => `${r} 기록이 이 내보내기에 있어요.`, missing: '이 참조 번호나 해시를 가진 기록이 이 내보내기에 없어요.',
    ref: '참조 번호', title: '기록', status: '상태', date: '날짜', hash: 'SHA-256',
    foot: (d) => `Sysnal Pulse에서 내보낼 때의 기록이에요. SHA-256은 각 기록의 내보낸 항목으로 계산했어요. 내보낸 파일의 값과 비교해 보세요. ${d}까지 열 수 있어요.`,
    kinds: { daily: '데일리 스크럼', kudos: '칭찬 카드', badge: '배지' }, statuses: {},
    fmt: (iso) => iso.slice(0, 10).replaceAll('-', '.')
  }
};
const vesc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const VERIFY_HEADERS = { ...PAGE_HEADERS, 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'" };
const VERIFY_STYLE = `${STYLE}
table{width:100%;border-collapse:collapse;font-size:.9rem;margin-top:8px}th,td{text-align:left;padding:8px 6px;border-bottom:1px solid #3D363C;vertical-align:top}
th{color:#B4A8AD;font-weight:600}code{font:12px ui-monospace,monospace;overflow-wrap:anywhere}.ok{color:#7CC79A}.no{color:#E39A9A}.badge{display:inline-block;padding:4px 10px;border-radius:999px;border:1px solid currentColor;font-size:.85rem;margin:0 0 16px}
dl{display:grid;grid-template-columns:max-content 1fr;gap:4px 14px;margin:0 0 16px}dt{color:#B4A8AD}dd{margin:0}form{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 4px}input{flex:1 1 220px;padding:8px;border-radius:6px;border:1px solid #3D363C;background:transparent;color:inherit;font:inherit}
button{padding:8px 14px;border-radius:6px;border:0;background:#C58A91;color:#191719;font:inherit;font-weight:600}tr.hit td{background:rgba(124,199,154,.12)}
@media (prefers-color-scheme: light){th,dt{color:#6B5F65}td,th{border-color:#E3DDD8}input{border-color:#D8D0CA}.ok{color:#1F7A44}.no{color:#A33}button{background:#7B3339;color:#fff}}
@media (max-width:600px){table,thead,tbody,tr,td,th{display:block}thead{display:none}tr{padding:8px 0;border-bottom:1px solid #3D363C}td{border:0;padding:2px 0}}`;
const vpage = (title, inner, status = 200, lang = 'en') => new Response(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${vesc(title)}</title><style>${VERIFY_STYLE}</style></head><body><main>${inner}</main></body></html>`, { status, headers: VERIFY_HEADERS });

export async function handleVerify(request, env, token) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return vpage('Not supported', '<h1>Not supported.</h1>', 405);
  const gone = vpage('Link unavailable · 열 수 없는 링크', '<h1>This verification link is no longer available</h1><p>It has expired or was revoked. Ask the person for a new link.</p><p>검증 링크가 만료되었거나 해지되었어요. 보낸 분께 새 링크를 요청해 주세요.</p>', 404);
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return gone;
  const row = await first(env.DB, 'SELECT * FROM verify_links WHERE token_hash = ?', await tokenHash(token));
  const now = nowIso();
  if (!row || row.revoked_at || row.expires_at <= now) return gone;
  if (request.method === 'GET') await run(env.DB, 'UPDATE verify_links SET views = views + 1, last_viewed_at = ? WHERE id = ?', now, row.id);
  const ws = await first(env.DB, "SELECT title, brand FROM workspace WHERE id = 'main'");
  const lang = row.lang === 'ko' ? 'ko' : 'en';
  const W = VERIFY_WORDS[lang];
  const items = parse(row.items, []);
  const q = String(new URL(request.url).searchParams.get('q') || '').trim().slice(0, 80);
  const qn = q.toLowerCase();
  const match = (i) => qn && (i.ref.toLowerCase() === qn || (qn.length >= 12 && i.hash.startsWith(qn)));
  const hit = q ? items.find(match) : null;
  const titleOf = (i) => i.title || (W.kinds[i.kind] || i.kind);
  const team = ws?.brand || ws?.title || '';
  const result = q ? `<p class="${hit ? 'ok' : 'no'}" role="status">${vesc(hit ? W.found(hit.ref) : W.missing)}</p>` : '';
  const rows = items.map((i) => `<tr${match(i) ? ' class="hit"' : ''}><td><code>${vesc(i.ref)}</code></td><td>${vesc(titleOf(i))}<br><small>${vesc(W.kinds[i.kind] || i.kind)}</small></td><td>${vesc(W.statuses[i.status] || i.status)}</td><td>${vesc(i.date)}</td><td><code title="${vesc(i.hash)}">${vesc(i.hash.slice(0, 16))}…</code></td></tr>`).join('');
  return vpage(`${row.member_name} · ${W.kicker}`, `<p class="kicker">${vesc(W.kicker)} · Sysnal Pulse</p><h1>${vesc(row.member_name)}${row.position ? ` <small>· ${vesc(row.position)}</small>` : ''}</h1>
    <p class="badge ${row.endorsed_at ? 'ok' : ''}">${vesc(row.endorsed_at ? W.endorsed(row.endorsed_name, W.fmt(row.endorsed_at)) : W.notEndorsed)}</p>
    <dl><dt>${vesc(W.team)}</dt><dd>${vesc(team)}</dd>${row.period ? `<dt>${vesc(W.period)}</dt><dd>${vesc(row.period)}</dd>` : ''}<dt>${vesc(W.exported)}</dt><dd>${vesc(W.fmt(row.created_at))}</dd><dt>${vesc(W.records)}</dt><dd>${items.length}</dd></dl>
    <h2>${vesc(W.check)}</h2><form method="get"><input name="q" value="${vesc(q)}" placeholder="${vesc(W.placeholder)}" aria-label="${vesc(W.placeholder)}"><button type="submit">${vesc(W.checkBtn)}</button></form>${result}
    <table><thead><tr><th>${vesc(W.ref)}</th><th>${vesc(W.title)}</th><th>${vesc(W.status)}</th><th>${vesc(W.date)}</th><th>${vesc(W.hash)}</th></tr></thead><tbody>${rows}</tbody></table>
    <footer>${vesc(W.foot(W.fmt(row.expires_at)))}</footer>`, 200, lang);
}
