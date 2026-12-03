// V3.2 · recognition (docs/PRD-v3.md F14): peer thank-you cards (칭찬 카드) and badges.
// Badges reward outcomes and habits the team already records — finishing on time, closing
// collaboration asks, unblocking issues, steady check-ins — not raw activity like logins or
// record counts, which are easy to game. There is no leaderboard: badges are shown per person
// in name order, and team badges celebrate shared results.
import { all, first, run, stmt, nowIso, uuid, text, seoulDate, monday, isDate, fail, denied, notFound, commit } from '../lib.js';
import { TASK } from './records.js';
import { notifyLater, L } from '../push.js';

export const STICKERS = ['thanks', 'helper', 'collab', 'fast', 'quality', 'idea', 'owner'];
export const BADGES = ['first_done', 'checkin_streak', 'on_time', 'fast_finisher', 'collaborator', 'unblocker', 'decision_owner', 'kudos_star', 'milestone_hero', 'team_checkin', 'team_milestone'];
export const TEAM = 'team';
export const KUDOS_PER_DAY = 3;
// Thresholds (per week unless noted)
const RULES = { checkins: 8, onTime: 3, fast: 3, fastDays: 3, collab: 3, kudosMonth: 3, teamCheckins: 4 };

const STATUS = `json_extract(data, '$.status')`;
const ASSIGNED = `(json_extract(data, '$.person') = ?1 OR EXISTS (SELECT 1 FROM json_each(data, '$.coowners') WHERE value = ?1))`;
// Start of a Seoul calendar day as an ISO instant (updated_at is stored in UTC).
export const seoulStart = (day) => new Date(Date.parse(`${day}T00:00:00+09:00`)).toISOString();

export const awardJson = (a) => ({ id: a.id, member_id: a.member_id, badge: a.badge, period: a.period, evidence: JSON.parse(a.evidence || '{}'), awarded_at: a.awarded_at });
export const kudosJson = (k) => ({ id: k.id, from: k.from_member, to: k.to_member, sticker: k.sticker, message: k.message, record_id: k.record_id, created_at: k.created_at });

// Pure: which of my weekly badges does this week's data earn? (Exported for tests.)
export function weeklyBadges({ doneTasks = [], checkins = 0, collab = 0, issues = 0, decisions = 0 }) {
  const out = [];
  const dueKept = doneTasks.filter((t) => t.due && t.doneDay <= t.due);
  if (dueKept.length >= RULES.onTime) out.push(['on_time', { count: dueKept.length }]);
  const quick = doneTasks.filter((t) => t.days <= RULES.fastDays && (!t.due || t.doneDay <= t.due));
  if (quick.length >= RULES.fast) out.push(['fast_finisher', { count: quick.length }]);
  if (checkins >= RULES.checkins) out.push(['checkin_streak', { count: checkins }]);
  if (collab >= RULES.collab) out.push(['collaborator', { count: collab }]);
  if (issues >= 1) out.push(['unblocker', { count: issues }]);
  if (decisions >= 1) out.push(['decision_owner', { count: decisions }]);
  return out;
}

// Award the viewer's badges (and team badges) that are earned and not stored yet. Called from gs_home.
export async function syncBadges(ctx) {
  const db = ctx.db;
  const me = ctx.me;
  const today = seoulDate();
  const week = monday(today);
  const since = seoulStart(week);
  const month = today.slice(0, 7);
  const [done, checkins, collab, issues, decisions, kudos, metTasks, teamCheckins, active, met] = await Promise.all([
    all(db, `SELECT json_extract(data, '$.due') AS due, created_at, updated_at FROM records
      WHERE deleted_at IS NULL AND kind = ?2 AND ${STATUS} = '완료' AND ${ASSIGNED} AND updated_at >= ?3`, me, TASK, since),
    first(db, `SELECT COUNT(*) AS n FROM scrum_entries WHERE member_id = ? AND status = 'submitted' AND day >= ?`, me, week),
    first(db, `SELECT COUNT(*) AS n FROM records WHERE deleted_at IS NULL AND ${STATUS} IN ('확정', '완료')
      AND EXISTS (SELECT 1 FROM json_each(data, '$.collabPeople') WHERE value = ?1) AND updated_at >= ?2`, me, since),
    first(db, `SELECT COUNT(*) AS n FROM records WHERE deleted_at IS NULL AND kind = '미해결 이슈' AND ${STATUS} IN ('확정', '완료')
      AND json_extract(data, '$.person') = ?1 AND updated_at >= ?2`, me, since),
    first(db, `SELECT COUNT(*) AS n FROM records WHERE deleted_at IS NULL AND kind = '주요 결정' AND ${STATUS} = '확정' AND updated_at >= ?2
      AND (json_extract(data, '$.dri') = ?1 OR (COALESCE(json_extract(data, '$.dri'), '') = '' AND json_extract(data, '$.person') = ?1))`, me, since),
    first(db, 'SELECT COUNT(*) AS n FROM kudos WHERE to_member = ? AND deleted_at IS NULL AND created_at >= ?', me, seoulStart(`${month}-01`)),
    all(db, `SELECT DISTINCT json_extract(r.data, '$.milestoneId') AS ms FROM records r JOIN milestones m ON m.id = json_extract(r.data, '$.milestoneId')
      WHERE r.deleted_at IS NULL AND r.kind = ?2 AND json_extract(r.data, '$.status') = '완료' AND m.outcome = 'met'
      AND (json_extract(r.data, '$.person') = ?1 OR EXISTS (SELECT 1 FROM json_each(r.data, '$.coowners') WHERE value = ?1))`, me, TASK),
    all(db, `SELECT member_id, COUNT(*) AS n FROM scrum_entries WHERE status = 'submitted' AND day >= ? GROUP BY member_id`, week),
    all(db, `SELECT id FROM members WHERE active = 1 AND auth_user_id IS NOT NULL`),
    all(db, `SELECT id, title FROM milestones WHERE outcome = 'met'`)
  ]);
  const doneTasks = done.map((t) => {
    const doneDay = seoulDate(t.updated_at);
    return { due: t.due || '', doneDay, days: (Date.parse(t.updated_at) - Date.parse(t.created_at)) / 864e5 };
  });
  const earned = weeklyBadges({ doneTasks, checkins: checkins.n, collab: collab.n, issues: issues.n, decisions: decisions.n })
    .map(([badge, evidence]) => [me, badge, week, evidence]);
  const firstDone = await first(db, `SELECT 1 AS y FROM records WHERE deleted_at IS NULL AND kind = ?2 AND ${STATUS} = '완료' AND ${ASSIGNED} LIMIT 1`, me, TASK);
  if (firstDone) earned.push([me, 'first_done', 'once', {}]);
  if (kudos.n >= RULES.kudosMonth) earned.push([me, 'kudos_star', month, { count: kudos.n }]);
  for (const row of metTasks) earned.push([me, 'milestone_hero', row.ms, { title: met.find((m) => m.id === row.ms)?.title || '' }]);
  // Team badges: everyone checked in this week (needs ≥2 people), each milestone met.
  const counts = new Map(teamCheckins.map((r) => [r.member_id, r.n]));
  if (active.length >= 2 && active.every((m) => (counts.get(m.id) || 0) >= RULES.teamCheckins)) earned.push([TEAM, 'team_checkin', week, { people: active.length }]);
  for (const m of met) earned.push([TEAM, 'team_milestone', m.id, { title: m.title }]);
  if (!earned.length) return;
  const now = nowIso();
  await db.batch(earned.map(([member, badge, period, evidence]) =>
    stmt(db, 'INSERT OR IGNORE INTO badge_awards (id, member_id, badge, period, evidence, awarded_at) VALUES (?,?,?,?,?,?)', uuid(), member, badge, period, JSON.stringify(evidence), now)));
}

// Recent awards for the home celebration card: mine and the team's, last 30 days.
export async function recentAwards(ctx) {
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  return (await all(ctx.db, 'SELECT * FROM badge_awards WHERE member_id IN (?, ?) AND awarded_at >= ? ORDER BY awarded_at DESC LIMIT 30', ctx.me, TEAM, since)).map(awardJson);
}

// input.action: board | kudos { to, sticker, message, record_id? } | kudos_delete { id }
export async function gs_recognition(ctx, { input = {} }) {
  const db = ctx.db;
  if (input.action === 'board') {
    const [kudos, awards, sentToday] = await Promise.all([
      all(db, 'SELECT * FROM kudos WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT 60'),
      all(db, 'SELECT * FROM badge_awards ORDER BY awarded_at DESC'),
      first(db, 'SELECT COUNT(*) AS n FROM kudos WHERE from_member = ? AND created_at >= ?', ctx.me, seoulStart(seoulDate()))
    ]);
    return { kudos: kudos.map(kudosJson), awards: awards.map(awardJson), kudos_left_today: Math.max(0, KUDOS_PER_DAY - sentToday.n) };
  }
  if (input.action === 'retro') {
    // F18 quarterly retro: every card and badge in a period (anyone — the board is team-visible).
    if (!isDate(input.from) || !isDate(input.to) || input.to < input.from) fail('기간을 확인해 주세요.', '22007');
    const end = new Date(Date.parse(`${input.to}T00:00:00+09:00`) + 864e5).toISOString();
    const [kudos, awards] = await Promise.all([
      all(db, 'SELECT * FROM kudos WHERE deleted_at IS NULL AND created_at >= ? AND created_at < ? ORDER BY created_at', seoulStart(input.from), end),
      all(db, 'SELECT * FROM badge_awards WHERE awarded_at >= ? AND awarded_at < ? ORDER BY awarded_at', seoulStart(input.from), end)
    ]);
    return { from: input.from, to: input.to, kudos: kudos.map(kudosJson), awards: awards.map(awardJson) };
  }
  if (input.action === 'kudos') {
    const to = await first(db, 'SELECT id FROM members WHERE id = ? AND active = 1', input.to);
    if (!to) fail('칭찬할 팀원을 골라 주세요.', '22023');
    if (to.id === ctx.me) fail('나에게는 칭찬 카드를 보낼 수 없어요.', '22023');
    if (!STICKERS.includes(input.sticker)) fail('칭찬 스티커를 골라 주세요.', '22023');
    const message = text(input.message, 200, { required: true, label: '칭찬 내용' });
    if (message.length < 4) fail('무엇이 고마웠는지 조금만 더 적어 주세요.', '22023');
    const record = input.record_id ? await first(db, 'SELECT id FROM records WHERE id = ? AND deleted_at IS NULL', input.record_id) : null;
    // A few cards a day keeps them meaningful.
    const sent = await first(db, 'SELECT COUNT(*) AS n FROM kudos WHERE from_member = ? AND created_at >= ?', ctx.me, seoulStart(seoulDate()));
    if (sent.n >= KUDOS_PER_DAY) fail(`칭찬 카드는 하루 ${KUDOS_PER_DAY}장까지 보낼 수 있어요. 내일 또 보내 주세요.`, '53400', 429);
    const row = { id: uuid(), from_member: ctx.me, to_member: to.id, sticker: input.sticker, message, record_id: record?.id || null, created_at: nowIso() };
    await commit(db, [stmt(db, 'INSERT INTO kudos (id, from_member, to_member, sticker, message, record_id, created_at) VALUES (?,?,?,?,?,?,?)',
      row.id, row.from_member, row.to_member, row.sticker, row.message, row.record_id, row.created_at)]);
    notifyLater(ctx, { to: [row.to_member], kind: 'kudos', message: { title: L(`${ctx.member.name}님이 칭찬 카드를 보냈어요`, `${ctx.member.name} sent you a kudos card`), body: message, url: '/app/#kudos', tag: `kudos-${row.id}` } });
    return kudosJson(row);
  }
  if (input.action === 'kudos_delete') {
    const row = await first(db, 'SELECT * FROM kudos WHERE id = ? AND deleted_at IS NULL', input.id);
    if (!row) notFound('칭찬 카드를 찾을 수 없어요.');
    if (row.from_member !== ctx.me && !ctx.manager) denied('보낸 사람과 관리자만 칭찬 카드를 지울 수 있어요.');
    await run(db, 'UPDATE kudos SET deleted_at = ? WHERE id = ?', nowIso(), row.id);
    return {};
  }
  fail('지원하지 않는 작업이에요.', '22023');
}
