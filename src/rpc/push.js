// V3.5 · web push settings (docs/PRD-v3.md F21).
// input.action: status | subscribe { endpoint, keys: { p256dh, auth }, user_agent } | unsubscribe { endpoint } | lang { endpoint }
//               | prefs { prefs: { kind: bool } } | test
import { first, all, stmt, parse, nowIso, uuid, text, fail, commit } from '../lib.js';
import { PUSH_KINDS, pushConfigured, validEndpoint, notify, b64u, L } from '../push.js';

export async function gs_push(ctx, { input = {} }) {
  const db = ctx.db;
  const env = ctx.env;
  const prefsOf = (m) => Object.fromEntries(PUSH_KINDS.map((k) => [k, parse(m.push_prefs, {})[k] !== false]));
  if (input.action === 'status') {
    const me = await first(db, 'SELECT push_prefs FROM members WHERE id = ?', ctx.me);
    const devices = await all(db, 'SELECT endpoint, user_agent, last_ok_at, created_at FROM push_subscriptions WHERE member_id = ? ORDER BY created_at DESC', ctx.me);
    return { configured: pushConfigured(env), public_key: pushConfigured(env) ? env.VAPID_PUBLIC_KEY : null, prefs: prefsOf(me), devices };
  }
  // The app's language changed on this device: later pushes follow it.
  if (input.action === 'lang') {
    await commit(db, [stmt(db, 'UPDATE push_subscriptions SET lang = ? WHERE endpoint = ? AND member_id = ?', ctx.lang === 'en' ? 'en' : 'ko', String(input.endpoint || ''), ctx.me)]);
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
    await commit(db, [stmt(db, 'UPDATE members SET push_prefs = ? WHERE id = ?', JSON.stringify(prefs), ctx.me)]);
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
export async function sendDueDigest(env, day, tomorrow) {
  if (!pushConfigured(env)) return { sent: 0 };
  const db = env.DB;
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
  return { sent };
}
