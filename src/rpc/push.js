// V3.5 · web push settings (docs/PRD-v3.md F21).
// input.action: status | subscribe { endpoint, keys: { p256dh, auth }, user_agent } | unsubscribe { endpoint } | lang { endpoint }
//               | prefs { prefs: { kind: bool } } | test | digest { on } (V4.5 morning e-mail)
import { first, all, stmt, parse, nowIso, uuid, text, fail, commit } from '../lib.js';
import { PUSH_KINDS, pushConfigured, validEndpoint, notify, b64u, L } from '../push.js';
import { mailReady, sendMail } from '../mail.js';

export async function gs_push(ctx, { input = {} }) {
  const db = ctx.db;
  const env = ctx.env;
  const prefsOf = (m) => Object.fromEntries(PUSH_KINDS.map((k) => [k, parse(m.push_prefs, {})[k] !== false]));
  if (input.action === 'status') {
    const me = await first(db, 'SELECT push_prefs FROM members WHERE id = ?', ctx.me);
    const devices = await all(db, 'SELECT endpoint, user_agent, last_ok_at, created_at FROM push_subscriptions WHERE member_id = ? ORDER BY created_at DESC', ctx.me);
    const raw = parse(me.push_prefs, {});
    return { configured: pushConfigured(env), public_key: pushConfigured(env) ? env.VAPID_PUBLIC_KEY : null, prefs: prefsOf(me), devices,
      mail: mailReady(env), digest_email: raw.digest_email === true };
  }
  // V4.5: the morning e-mail digest is opt-in, per person, in the language of the app that turned it on.
  if (input.action === 'digest') {
    if (!mailReady(env)) fail('이 배포에는 메일 발송이 설정되어 있지 않아요.', '0A000', 501);
    const me = await first(db, 'SELECT push_prefs, email FROM members WHERE id = ?', ctx.me);
    if (input.on === true && !me.email) fail('내 정보에 이메일이 없어요.', '22023');
    const prefs = { ...parse(me.push_prefs, {}), digest_email: input.on === true, digest_lang: ctx.lang === 'en' ? 'en' : 'ko' };
    await commit(db, [stmt(db, 'UPDATE members SET push_prefs = ? WHERE id = ?', JSON.stringify(prefs), ctx.me)]);
    return { digest_email: prefs.digest_email };
  }
  // The app's language changed on this device: later pushes follow it.
  if (input.action === 'lang') {
    await commit(db, [stmt(db, 'UPDATE push_subscriptions SET lang = ? WHERE endpoint = ? AND member_id = ?', ctx.lang === 'en' ? 'en' : 'ko', String(input.endpoint || ''), ctx.me)]);
    const me = await first(db, 'SELECT push_prefs FROM members WHERE id = ?', ctx.me);
    const raw = parse(me?.push_prefs, {});
    if (raw.digest_email === true) await commit(db, [stmt(db, 'UPDATE members SET push_prefs = ? WHERE id = ?', JSON.stringify({ ...raw, digest_lang: ctx.lang === 'en' ? 'en' : 'ko' }), ctx.me)]);
    return { lang: ctx.lang === 'en' ? 'en' : 'ko' };
  }
  if (!pushConfigured(env)) fail('웹 푸시가 아직 설정되지 않았어요. 관리자에게 VAPID 키 설정을 요청해 주세요.', '0A000', 501);
  if (input.action === 'subscribe') {
    const endpoint = input.endpoint;
    if (!validEndpoint(env, endpoint)) fail('지원하지 않는 알림 주소예요.', '22023');
    const p256dh = String(input.keys?.p256dh || '');
    const auth = String(input.keys?.auth || '');
    let ok = false;
    try { ok = b64u.decode(p256dh).length === 65 && b64u.decode(auth).length === 16; } catch { ok = false; }
    if (!ok) fail('알림 구독 정보가 올바르지 않아요.', '22023');
    const count = await first(db, 'SELECT COUNT(*) AS n FROM push_subscriptions WHERE member_id = ? AND endpoint != ?', ctx.me, endpoint);
    if (count.n >= 10) fail('알림을 받는 기기는 10대까지예요. 쓰지 않는 기기에서 알림을 꺼 주세요.', '53400', 429);
    // An endpoint belongs to one browser; re-subscribing (or a different person signing in there) moves it.
    await commit(db, [
      stmt(db, 'DELETE FROM push_subscriptions WHERE endpoint = ?', endpoint),
      stmt(db, 'INSERT INTO push_subscriptions (id, member_id, endpoint, p256dh, auth, user_agent, lang, created_at) VALUES (?,?,?,?,?,?,?,?)',
        uuid(), ctx.me, endpoint, p256dh, auth, text(input.user_agent, 200, { label: '기기' }), ctx.lang === 'en' ? 'en' : 'ko', nowIso())
    ]);
    return { subscribed: true };
  }
  if (input.action === 'unsubscribe') {
    await commit(db, [stmt(db, 'DELETE FROM push_subscriptions WHERE endpoint = ? AND member_id = ?', String(input.endpoint || ''), ctx.me)]);
    return { subscribed: false };
  }
  if (input.action === 'prefs') {
    const prefs = Object.fromEntries(PUSH_KINDS.map((k) => [k, input.prefs?.[k] !== false]));
    const me = await first(db, 'SELECT push_prefs FROM members WHERE id = ?', ctx.me);
    const keep = parse(me?.push_prefs, {});
    await commit(db, [stmt(db, 'UPDATE members SET push_prefs = ? WHERE id = ?', JSON.stringify({ ...prefs, digest_email: keep.digest_email === true, digest_lang: keep.digest_lang || 'ko' }), ctx.me)]);
    return { prefs };
  }
  if (input.action === 'test') {
    const result = await notify(env, db, { to: [ctx.me], kind: 'test', force: true, message: { title: L('알림이 잘 와요', 'Notifications work'), body: L('이 기기로 업무 알림을 받을 수 있어요.', 'This device will get your work notifications.'), url: '/app/#home', tag: 'test' } });
    if (!result.sent && !result.failed) fail('이 계정에 알림을 켠 기기가 없어요.', '55000');
    return result;
  }
  fail('지원하지 않는 작업이에요.', '22023');
}

// Morning digest (cron): open tasks due today or tomorrow, one push per person per day.
export async function sendDueDigest(env, day, tomorrow, db = env.DB) {
  const mailed = await sendMailDigest(env, db, day, tomorrow).catch((error) => { console.error('mail-digest', String(error?.message || error)); return 0; });
  if (!pushConfigured(env)) return { sent: 0, mailed };
  const rows = await all(db, `SELECT r.id, json_extract(r.data, '$.title') AS title, json_extract(r.data, '$.due') AS due, json_extract(r.data, '$.person') AS person, json_extract(r.data, '$.coowners') AS coowners
    FROM records r WHERE r.deleted_at IS NULL AND r.kind = '태스크' AND json_extract(r.data, '$.status') NOT IN ('완료', '취소')
    AND json_extract(r.data, '$.due') IN (?, ?)`, day, tomorrow);
  const byPerson = new Map();
  for (const r of rows) {
    for (const id of [r.person, ...parse(r.coowners, [])].filter(Boolean)) {
      const list = byPerson.get(id) || [];
      if (!list.some((x) => x.id === r.id)) list.push(r);
      byPerson.set(id, list);
    }
  }
  let sent = 0;
  for (const [member, tasks] of byPerson) {
    const fresh = await db.prepare('INSERT OR IGNORE INTO push_sent (member_id, key, sent_at) VALUES (?, ?, ?)').bind(member, `due:${day}`, nowIso()).run();
    if (!fresh.meta?.changes) continue;
    const today = tasks.filter((t) => t.due === day);
    const next = tasks.filter((t) => t.due !== day);
    const counts = L([today.length && `오늘 마감 ${today.length}건`, next.length && `내일 마감 ${next.length}건`].filter(Boolean).join(', '),
      [today.length && `${today.length} due today`, next.length && `${next.length} due tomorrow`].filter(Boolean).join(', '));
    const lead = (today[0] || next[0]).title;
    const body = tasks.length > 1 ? L(`${lead} 외 ${tasks.length - 1}건`, `${lead} and ${tasks.length - 1} more`) : lead;
    const result = await notify(env, db, { to: [member], kind: 'due', message: { title: counts, body, url: '/app/#home', tag: `due-${day}` } });
    sent += result.sent;
  }
  await db.prepare("DELETE FROM push_sent WHERE sent_at < datetime('now', '-30 days')").run();
  return { sent, mailed };
}

// V4.5 · morning e-mail digest: for each person who turned it on, one mail with what needs them today —
// my open tasks overdue / due today / tomorrow, collaboration asks, decisions waiting for me, and
// comments that mention me (last 24h). Nothing to say → no mail. Once per person per day (push_sent).
const MAIL_TEXT = {
  ko: { subject: (n) => `[Sysnal Pulse] 오늘 확인할 것 ${n}건`, overdue: '마감 지남', today: '오늘 마감', tomorrow: '내일 마감', asks: '나에게 온 확인 요청', decisions: '확정을 기다리는 결정', mentions: '나를 언급한 댓글', open: '앱에서 열기', off: '이 메일은 내 정보 › 알림에서 끌 수 있어요.', hi: (name) => `${name} 님, 오늘 확인할 것을 모았어요.` },
  en: { subject: (n) => `[Sysnal Pulse] ${n} things for today`, overdue: 'Overdue', today: 'Due today', tomorrow: 'Due tomorrow', asks: 'Asked to check', decisions: 'Decisions waiting for you', mentions: 'Comments mentioning you', open: 'Open the app', off: 'Turn this e-mail off in Me › Notifications.', hi: (name) => `Hi ${name}, here's what needs you today.` }
};
export async function sendMailDigest(env, db, day, tomorrow) {
  if (!mailReady(env)) return 0;
  const people = (await all(db, "SELECT id, name, email, access_role, lead_parts, push_prefs FROM members WHERE active = 1 AND email IS NOT NULL AND email <> '' AND auth_user_id IS NOT NULL"))
    .filter((m) => parse(m.push_prefs, {}).digest_email === true);
  if (!people.length) return 0;
  const records = (await all(db, "SELECT id, kind, data, created_by FROM records WHERE deleted_at IS NULL AND kind IN ('태스크', '주요 결정', '미해결 이슈', '협업 확인')"))
    .map((r) => ({ id: r.id, kind: r.kind, createdBy: r.created_by, ...parse(r.data, {}) }));
  const since = new Date(Date.now() - 864e5).toISOString();
  const comments = await all(db, `SELECT c.author, c.body, c.mentions, json_extract(r.data, '$.title') AS title FROM record_comments c JOIN records r ON r.id = c.record_id
    WHERE c.deleted_at IS NULL AND r.deleted_at IS NULL AND c.created_at >= ?`, since).catch(() => []);
  const names = new Map((await all(db, 'SELECT id, name FROM members')).map((m) => [m.id, m.name]));
  const base = String(env.PUBLIC_URL || 'https://pulse.sysnal.com').replace(/\/$/, '');
  let mailed = 0;
  for (const m of people) {
    const lang = parse(m.push_prefs, {}).digest_lang === 'en' ? 'en' : 'ko';
    const T = MAIL_TEXT[lang];
    const mine = (r) => r.person === m.id || (r.coowners || []).includes(m.id);
    const open = (r) => !['완료', '취소', '확정'].includes(r.status);
    const tasks = records.filter((r) => r.kind === '태스크' && mine(r) && open(r) && r.due);
    const overdue = tasks.filter((r) => r.due < day);
    const dueToday = tasks.filter((r) => r.due === day);
    const dueTomorrow = tasks.filter((r) => r.due === tomorrow);
    const asks = records.filter((r) => (r.collabPeople || []).includes(m.id) && open(r) && !mine(r));
    const leads = parse(m.lead_parts, []);
    const decisions = records.filter((r) => r.kind === '주요 결정' && r.status === '미확정' && r.createdBy !== m.id && (['owner', 'admin'].includes(m.access_role) || leads.includes(r.part)));
    const mentions = comments.filter((c) => c.author !== m.id && parse(c.mentions, []).includes(m.id));
    const groups = [[T.overdue, overdue.map((r) => `${r.title} (${r.due})`)], [T.today, dueToday.map((r) => r.title)], [T.tomorrow, dueTomorrow.map((r) => r.title)],
      [T.asks, asks.map((r) => r.title)], [T.decisions, decisions.map((r) => r.title)], [T.mentions, mentions.map((c) => `${names.get(c.author) || ''}: ${String(c.body).replace(/\s+/g, ' ').slice(0, 140)} — ${c.title || ''}`)]]
      .filter(([, list]) => list.length);
    const count = groups.reduce((n, [, list]) => n + list.length, 0);
    if (!count) continue;
    const fresh = await db.prepare('INSERT OR IGNORE INTO push_sent (member_id, key, sent_at) VALUES (?, ?, ?)').bind(m.id, `mail:${day}`, nowIso()).run();
    if (!fresh.meta?.changes) continue;
    const body = [T.hi(m.name), '', ...groups.flatMap(([title, list]) => [`■ ${title} (${list.length})`, ...list.slice(0, 10).map((line) => `  · ${line}`), ...(list.length > 10 ? [`  · +${list.length - 10}`] : []), '']),
      `${T.open}: ${base}/app/#home`, '', T.off].join('\n');
    try {
      if (await sendMail(env, m.email, T.subject(count), body)) mailed++;
    } catch (error) {
      console.error('mail-digest', m.id, String(error?.message || error));
      await db.prepare('DELETE FROM push_sent WHERE member_id = ? AND key = ?').bind(m.id, `mail:${day}`).run();
    }
  }
  return mailed;
}

// V4.6 · check-in reminders (docs/PRD-v3.md F13): when the team's morning or evening check-in window
// opens (scrum settings, KST, weekdays), one push to each member who has not checked in yet. Runs from a
// 15-minute cron; push_sent makes it once per person, day and phase. Off per person with the 'checkin' kind.
export const kstClock = (now = new Date()) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false })
    .formatToParts(now).map((p) => [p.type, p.value]));
  return { day: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour === '24' ? '00' : parts.hour}:${parts.minute}`, weekend: ['Sat', 'Sun'].includes(parts.weekday) };
};
export async function sendCheckinReminders(env, db = env.DB, now = new Date()) {
  if (!pushConfigured(env)) return { sent: 0 };
  const clock = kstClock(now);
  if (clock.weekend) return { sent: 0, weekend: true };
  const cfg = await first(db, 'SELECT * FROM scrum_settings WHERE id = ?', 'main').catch(() => null);
  if (!cfg) return { sent: 0 };
  const open = (start, end) => clock.time >= String(start).slice(0, 5) && clock.time < String(end).slice(0, 5);
  const phase = open(cfg.morning_start, cfg.morning_end) ? 'morning' : open(cfg.evening_start, cfg.evening_end) ? 'evening' : null;
  if (!phase) return { sent: 0 };
  const end = String(phase === 'morning' ? cfg.morning_end : cfg.evening_end).slice(0, 5);
  // Members who can sign in and have a device; those who already checked in for this phase are skipped.
  const people = await all(db, `SELECT DISTINCT m.id FROM members m JOIN push_subscriptions s ON s.member_id = m.id
    WHERE m.active = 1 AND m.auth_user_id IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM scrum_entries e WHERE e.member_id = m.id AND e.day = ? AND e.phase = ? AND e.status = 'submitted')`, clock.day, phase);
  let sent = 0;
  for (const { id } of people) {
    const fresh = await db.prepare('INSERT OR IGNORE INTO push_sent (member_id, key, sent_at) VALUES (?, ?, ?)').bind(id, `checkin:${clock.day}:${phase}`, nowIso()).run();
    if (!fresh.meta?.changes) continue;
    const message = phase === 'morning'
      ? { title: L('오전 체크인 시간이에요', 'Time for the morning check-in'), body: L(`오늘 할 일을 한 줄로 적어 주세요. ${end}까지예요.`, `Write today's plan in a line. Open until ${end} (KST).`) }
      : { title: L('오후 체크인 시간이에요', 'Time for the evening check-in'), body: L(`오늘 한 일을 한 줄로 남겨 주세요. ${end}까지예요.`, `Note what you got done today. Open until ${end} (KST).`) };
    const r = await notify(env, db, { to: [id], kind: 'checkin', message: { ...message, url: '/app/#home', tag: `checkin-${clock.day}-${phase}` } });
    sent += r.sent;
  }
  return { sent, phase };
}
export { pushConfigured };
