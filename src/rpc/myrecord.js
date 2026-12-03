// v5 F1 + F3 · My record: a member's own work, ready to export (docs/PRD-v5.md).
// Returns only what the member owns or shares — tasks they are assigned / co-own / are DRI of,
// decisions and issues they own or wrote, their stand-ups (records and daily scrum entries),
// meeting notes the workspace policy allows, kudos and badges they received — with each record's
// change history. Finance, investor and launch-kit data are never part of it. Records marked
// "keep private" are left out. Exports are built in the browser and logged here.
import { all, first, run, parse, nowIso, uuid, oneOf, fail } from '../lib.js';
import { requireManager } from '../context.js';
import { loadRecords, TASK } from './records.js';

export const POLICY_DEFAULT = { meetings: 'attended', names: 'hide' };
const MEETINGS = ['none', 'attended', 'all'];
const NAMES = ['hide', 'show'];
const FORMATS = ['pdf', 'md', 'html', 'csv'];
const OWN_KINDS = ['주요 결정', '미해결 이슈', '협업 확인', '다음 주 우선순위', '주간 요약'];
const STANDUP_KINDS = ['오전 스크럼', '저녁 스크럼', '태스크 기록'];
const TRACKED = ['title', 'status', 'due', 'start', 'part', 'person', 'coowners', 'evidence', 'link', 'note', 'milestoneId', 'priority', 'dri'];
const clip = (s, n) => String(s ?? '').slice(0, n);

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
  const [policy, records, members, parts, milestones, history, entries, kudos, badges, ws] = await Promise.all([
    exportPolicy(db),
    loadRecords(db, { includeDeleted: false }),
    all(db, 'SELECT id, name FROM members'),
    all(db, 'SELECT id, name FROM parts'),
    all(db, 'SELECT id, title, due_on, completed_on, outcome FROM milestones ORDER BY due_on'),
    all(db, 'SELECT record_id, action, actor, happened_at, before_payload FROM record_history ORDER BY id'),
    all(db, "SELECT day, phase, content, updated_at FROM scrum_entries WHERE member_id = ? AND status = 'submitted' ORDER BY day, phase", me),
    all(db, 'SELECT from_member, sticker, message, record_id, created_at FROM kudos WHERE to_member = ? AND deleted_at IS NULL ORDER BY created_at', me),
    all(db, 'SELECT badge, period, awarded_at FROM badge_awards WHERE member_id = ? ORDER BY awarded_at', me),
    first(db, "SELECT title, brand FROM workspace WHERE id = 'main'")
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
  requireManager(ctx);
  if (action === 'policy') {
    const policy = { meetings: oneOf(input.meetings, MEETINGS, '회의록 범위'), names: oneOf(input.names, NAMES, '이름 표시') };
    await run(db, "UPDATE workspace SET export_policy = ?, updated_at = ? WHERE id = 'main'", JSON.stringify(policy), nowIso());
    return { policy };
  }
  if (action === 'exports') {
    const rows = await all(db, 'SELECT e.*, m.name FROM exports e LEFT JOIN members m ON m.id = e.member_id ORDER BY e.created_at DESC LIMIT 100');
    return { exports: rows.map((r) => ({ id: r.id, member: r.name || '', created_at: r.created_at, count: r.item_count, formats: r.formats.split(',') })), policy: await exportPolicy(db) };
  }
  fail('지원하지 않는 작업이에요.', '22023');
}
