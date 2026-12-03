// V3.5 · Web Push (docs/PRD-v3.md F21) without dependencies: VAPID (RFC 8292) JWT signed with ES256
// and payload encryption with aes128gcm (RFC 8291), both on Web Crypto.
// Config: VAPID_PUBLIC_KEY (var), VAPID_PRIVATE_KEY (secret), VAPID_SUBJECT (mailto: or https: URL).
// Push is off — notify() is a no-op — until both keys are set.
import { all, parse, nowIso } from './lib.js';

export const PUSH_KINDS = ['assign', 'collab', 'approval', 'due', 'kudos', 'product', 'reflection', 'checkin'];
const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/;

const enc = new TextEncoder();
export const b64u = {
  encode: (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  decode: (s) => {
    const t = String(s).replace(/-/g, '+').replace(/_/g, '/');
    return Uint8Array.from(atob(t + '='.repeat((4 - (t.length % 4)) % 4)), (c) => c.charCodeAt(0));
  }
};
const concat = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let i = 0;
  for (const p of parts) { out.set(p, i); i += p.length; }
  return out;
};
async function hmac(key, data) {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, data));
}

export const pushConfigured = (env) => Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY);

// Only real push services (plus a local prefix for tests) — the server POSTs to this URL.
export function validEndpoint(env, endpoint) {
  if (typeof endpoint !== 'string' || endpoint.length > 1000) return false;
  if (env.PUSH_TEST_ENDPOINT_PREFIX && endpoint.startsWith(env.PUSH_TEST_ENDPOINT_PREFIX)) return true;
  try {
    const url = new URL(endpoint);
    return url.protocol === 'https:' && PUSH_HOSTS.test(url.hostname);
  } catch {
    return false;
  }
}

async function vapidHeader(env, endpoint) {
  const pub = b64u.decode(env.VAPID_PUBLIC_KEY);
  const key = await crypto.subtle.importKey('jwk', {
    kty: 'EC', crv: 'P-256', d: env.VAPID_PRIVATE_KEY, x: b64u.encode(pub.slice(1, 33)), y: b64u.encode(pub.slice(33, 65)), ext: true
  }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const header = b64u.encode(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = b64u.encode(enc.encode(JSON.stringify({
    aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: env.VAPID_SUBJECT || 'https://example.com'
  })));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(`${header}.${claims}`));
  return `vapid t=${header}.${claims}.${b64u.encode(sig)}, k=${env.VAPID_PUBLIC_KEY}`;
}

// RFC 8291: one aes128gcm record.
export async function encryptPayload(p256dh, authSecret, payload) {
  const uaPub = b64u.decode(p256dh);
  const auth = b64u.decode(authSecret);
  const as = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));
  const ikm = await hmac(await hmac(auth, ecdh), concat(enc.encode('WebPush: info\0'), uaPub, asPub, [1]));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, concat(enc.encode('Content-Encoding: aes128gcm\0'), [1]))).slice(0, 16);
  const nonce = (await hmac(prk, concat(enc.encode('Content-Encoding: nonce\0'), [1]))).slice(0, 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, concat(enc.encode(payload), [2])));
  return concat(salt, [0, 0, 16, 0], [asPub.length], asPub, cipher); // record size 4096
}

// → 'ok' | 'gone' (subscription expired: delete it) | 'error'
export async function sendPush(env, sub, message, { ttl = 86400, urgency = 'normal' } = {}) {
  try {
    const body = await encryptPayload(sub.p256dh, sub.auth, JSON.stringify(message));
    const res = await fetch(sub.endpoint, {
      method: 'POST',
      headers: { authorization: await vapidHeader(env, sub.endpoint), 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: String(ttl), urgency },
      body
    });
    if (res.ok) return 'ok';
    if (res.status === 404 || res.status === 410) return 'gone';
    console.error('push failed', res.status, await res.text().catch(() => ''));
    return 'error';
  } catch (error) {
    console.error('push failed', error);
    return 'error';
  }
}

// Text in both languages; each device gets the language its app runs in (push_subscriptions.lang).
export const L = (ko, en) => ({ ko, en });
const pick = (v, lang) => (v && typeof v === 'object' ? (lang === 'en' ? v.en : v.ko) ?? v.ko ?? '' : v);
export const localize = (message, lang) => ({ ...message, title: pick(message.title, lang), body: pick(message.body, lang) });

// Send `message` ({ title, body, url, tag }; title/body may be L(ko, en)) to members' devices, honouring their push_prefs.
// `force` skips the preference (test pushes). Returns { sent, failed }.
export async function notify(env, db, { to, kind, message, force = false }) {
  const ids = [...new Set((to || []).filter(Boolean))];
  if (!pushConfigured(env) || !ids.length) return { sent: 0, failed: 0 };
  const subs = await all(db, `SELECT s.*, m.push_prefs FROM push_subscriptions s JOIN members m ON m.id = s.member_id
    WHERE m.active = 1 AND s.member_id IN (${ids.map(() => '?').join(',')})`, ...ids);
  const targets = subs.filter((s) => force || parse(s.push_prefs, {})[kind] !== false);
  let sent = 0;
  let failed = 0;
  await Promise.all(targets.map(async (s) => {
    const result = await sendPush(env, s, { ...localize(message, s.lang), kind });
    if (result === 'ok') {
      sent++;
      await db.prepare('UPDATE push_subscriptions SET failures = 0, last_ok_at = ? WHERE id = ?').bind(nowIso(), s.id).run();
    } else {
      failed++;
      if (result === 'gone' || s.failures >= 4) await db.prepare('DELETE FROM push_subscriptions WHERE id = ?').bind(s.id).run();
      else await db.prepare('UPDATE push_subscriptions SET failures = failures + 1 WHERE id = ?').bind(s.id).run();
    }
  }));
  return { sent, failed };
}

// Fire-and-forget from an RPC: never delays or fails the request.
export function notifyLater(ctx, args) {
  if (!pushConfigured(ctx.env)) return;
  const job = notify(ctx.env, ctx.db, { ...args, to: (args.to || []).filter((id) => id !== ctx.me) }).catch((e) => console.error('notify', e));
  if (ctx.waitUntil) ctx.waitUntil(job);
}

// Who approves: managers, plus part leads for a part's decisions, plus finance roles for purchases.
export async function approverIds(db, { part = null, finance = false } = {}) {
  const rows = await all(db, `SELECT id, access_role, lead_parts FROM members WHERE active = 1 AND auth_user_id IS NOT NULL`);
  const fin = finance ? new Set((await all(db, 'SELECT member_id FROM finance_roles')).map((r) => r.member_id)) : new Set();
  return rows.filter((m) => ['owner', 'admin'].includes(m.access_role) || (part && parse(m.lead_parts, []).includes(part)) || fin.has(m.id)).map((m) => m.id);
}

// After a record is saved: new assignee / co-owner, new collaboration ask, a new decision to confirm.
export async function recordPushes(ctx, prior, item) {
  if (!pushConfigured(ctx.env) || !item || item.deletedAt) return;
  const actor = ctx.member.name;
  const url = '/app/#home';
  const title = item.title || '';
  const before = (key) => new Set(prior ? [].concat(prior[key] || []) : []);
  if (item.kind === '태스크') {
    const assigned = [item.person, ...(item.coowners || [])].filter((id) => id && !before('person').has(id) && !before('coowners').has(id));
    if (assigned.length) notifyLater(ctx, { to: assigned, kind: 'assign', message: { title: L(`${actor}님이 업무를 맡겼어요`, `${actor} assigned you a task`), body: title, url, tag: `assign-${item.id}` } });
  }
  const asked = (item.collabPeople || []).filter((id) => !before('collabPeople').has(id));
  if (asked.length && !['확정', '완료', '취소'].includes(item.status)) notifyLater(ctx, { to: asked, kind: 'collab', message: { title: L(`${actor}님의 협업 요청`, `${actor} asked for your help`), body: title, url: '/app/#inbox', tag: `collab-${item.id}` } });
  // V4.4: a task or decision that just finished unblocks tasks waiting on it → "시작할 수 있어요".
  const finished = (r) => ['완료', '취소'].includes(r?.status) || (r?.kind === '주요 결정' && r?.status === '확정');
  if (prior && finished(item) && !finished(prior)) {
    const rows = await ctx.db.prepare("SELECT id, kind, data, deleted_at FROM records WHERE deleted_at IS NULL AND kind = '태스크' AND data LIKE ?").bind(`%${item.id}%`).all();
    const waiting = (rows.results || []).map((r) => ({ id: r.id, ...JSON.parse(r.data || '{}') })).filter((t) => (t.blockedBy || []).includes(item.id) && !finished(t));
    if (waiting.length) {
      const others = await ctx.db.prepare(`SELECT id, kind, data, deleted_at FROM records WHERE id IN (${[...new Set(waiting.flatMap((t) => t.blockedBy))].map(() => '?').join(',')})`).bind(...new Set(waiting.flatMap((t) => t.blockedBy))).all();
      const state = new Map((others.results || []).map((r) => [r.id, r.deleted_at ? { status: '완료' } : { kind: r.kind, ...JSON.parse(r.data || '{}') }]));
      state.set(item.id, item);
      for (const t of waiting) {
        if (!t.person || !t.blockedBy.every((id) => !state.has(id) || finished(state.get(id)))) continue;
        notifyLater(ctx, { to: [t.person], kind: 'assign', message: { title: L('시작할 수 있어요', 'Ready to start'), body: t.title || '', url: '/app/#home', tag: `ready-${t.id}` } });
      }
    }
  }
  if (item.kind === '주요 결정' && item.status === '미확정' && (!prior || prior.status !== '미확정')) {
    const to = await approverIds(ctx.db, { part: item.part });
    notifyLater(ctx, { to, kind: 'approval', message: { title: L('확정을 기다리는 결정', 'A decision is waiting for you'), body: title, url: '/app/#approvals', tag: `decision-${item.id}` } });
  }
}
