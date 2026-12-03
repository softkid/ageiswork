// Supabase-GoTrue compatible auth endpoints backed by D1.
// The bundled supabase-js client talks to /auth/v1/* exactly as it would to Supabase.
import { json, nowIso, uuid, first, run } from './lib.js';
import { sendMail } from './mail.js';

const enc = new TextEncoder();
const ACCESS_TTL = 3600;            // 1 hour
const REFRESH_TTL = 60 * 60 * 24 * 30; // 30 days
const LINK_TTL = 60 * 60 * 24;      // 24 hours
const PBKDF2_ITER = 100000;         // Workers maximum

const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const randomToken = (n = 32) => b64url(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async (s) => b64url(await crypto.subtle.digest('SHA-256', enc.encode(s)));

function authError(status, code, message) {
  return json({ code: status, error_code: code, msg: message, message }, status);
}

// ── Password hashing ──
async function hashPassword(password, salt = crypto.getRandomValues(new Uint8Array(16))) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITER }, key, 256);
  return `pbkdf2$${PBKDF2_ITER}$${b64url(salt)}$${b64url(bits)}`;
}
async function verifyPassword(password, stored) {
  // Google-only accounts have no usable password.
  if (!String(stored || '').startsWith('pbkdf2$')) return false;
  const [, , salt] = stored.split('$');
  const candidate = await hashPassword(password, fromB64url(salt));
  if (candidate.length !== stored.length) return false;
  let diff = 0;
  for (let i = 0; i < stored.length; i++) diff |= candidate.charCodeAt(i) ^ stored.charCodeAt(i);
  return diff === 0;
}

// ── JWT (HS256) ──
async function hmacKey(secret) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
async function signJwt(payload, secret) {
  const head = b64url(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(`${head}.${body}`));
  return `${head}.${body}.${b64url(sig)}`;
}
export async function verifyJwt(token, secret) {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const ok = await crypto.subtle.verify('HMAC', await hmacKey(secret), fromB64url(parts[2]), enc.encode(`${parts[0]}.${parts[1]}`));
  if (!ok) return null;
  const payload = JSON.parse(new TextDecoder().decode(fromB64url(parts[1])));
  if (!payload.exp || payload.exp < Date.now() / 1000) return null;
  return payload;
}

function secret(env) {
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET (32자 이상) 시크릿을 설정해 주세요.');
  return env.JWT_SECRET;
}

const userJson = (u) => ({
  id: u.id,
  aud: 'authenticated',
  role: 'authenticated',
  email: u.email,
  email_confirmed_at: u.email_confirmed_at,
  confirmed_at: u.email_confirmed_at,
  created_at: u.created_at,
  updated_at: u.updated_at,
  app_metadata: { provider: 'email', providers: ['email'] },
  user_metadata: {},
  identities: [{ id: u.id, user_id: u.id, provider: 'email', identity_data: { email: u.email, sub: u.id } }]
});

async function issueSession(env, user, sessionId = uuid()) {
  const now = Math.floor(Date.now() / 1000);
  const access_token = await signJwt({
    sub: user.id, email: user.email, aud: 'authenticated', role: 'authenticated',
    session_id: sessionId, iat: now, exp: now + ACCESS_TTL
  }, secret(env));
  const refresh_token = randomToken();
  await run(env.DB, 'INSERT INTO auth_tokens (token_hash, user_id, kind, session_id, expires_at, created_at) VALUES (?,?,?,?,?,?)',
    await sha256(refresh_token), user.id, 'refresh', sessionId, now + REFRESH_TTL, now);
  return { access_token, token_type: 'bearer', expires_in: ACCESS_TTL, expires_at: now + ACCESS_TTL, refresh_token, user: userJson(user) };
}

export async function currentUser(request, env) {
  const header = request.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return null;
  const claims = await verifyJwt(token, secret(env)).catch(() => null);
  if (!claims?.sub) return null;
  const user = await first(env.DB, 'SELECT * FROM auth_users WHERE id = ?', claims.sub);
  return user ? { ...user, session_id: claims.session_id } : null;
}

const mailEnabled = (env) => Boolean(env.RESEND_API_KEY && env.MAIL_FROM);

function safeRedirect(request, target) {
  const origin = new URL(request.url).origin;
  try {
    const u = new URL(target || '/app/', origin);
    return u.origin === origin ? u.href.split('#')[0] : origin + '/app/';
  } catch {
    return origin + '/app/';
  }
}

async function throttle(env, key, limit = 10, windowSec = 900) {
  const since = Math.floor(Date.now() / 1000) - windowSec;
  const row = await first(env.DB, 'SELECT COUNT(*) AS n FROM auth_attempts WHERE key = ? AND at > ?', key, since);
  return row.n >= limit;
}
const recordAttempt = (env, key) => run(env.DB, 'INSERT INTO auth_attempts (key, at) VALUES (?, ?)', key, Math.floor(Date.now() / 1000));

async function linkEmail(env, request, user, kind, redirectTo) {
  const token = randomToken();
  const now = Math.floor(Date.now() / 1000);
  await run(env.DB, 'INSERT INTO auth_tokens (token_hash, user_id, kind, expires_at, created_at) VALUES (?,?,?,?,?)',
    await sha256(token), user.id, kind, now + LINK_TTL, now);
  const origin = new URL(request.url).origin;
  const link = `${origin}/auth/v1/verify?type=${kind === 'confirm' ? 'signup' : 'recovery'}&token=${token}&redirect_to=${encodeURIComponent(safeRedirect(request, redirectTo))}`;
  // The app sends its language (x-pulse-lang) with every request, sign-up and reset included.
  const en = request.headers.get('x-pulse-lang') === 'en';
  const subject = en
    ? (kind === 'confirm' ? '[Sysnal Pulse] Confirm your e-mail' : '[Sysnal Pulse] Reset your password')
    : (kind === 'confirm' ? '[Sysnal Pulse] 가입 확인' : '[Sysnal Pulse] 비밀번호 재설정');
  const body = en
    ? (kind === 'confirm'
      ? `Open this link to confirm your sign-up (valid for 24 hours):\n\n${link}\n\nOnce confirmed, you can sign in as soon as your team admin approves you.`
      : `Open this link to set a new password (valid for 24 hours):\n\n${link}\n\nIf you didn't ask for this, you can ignore this e-mail.`)
    : (kind === 'confirm'
      ? `아래 링크를 열어 가입을 확인해 주세요. (24시간 유효)\n\n${link}\n\n가입 확인 후 팀 관리자가 승인하면 접속할 수 있어요.`
      : `아래 링크를 열어 새 비밀번호를 설정해 주세요. (24시간 유효)\n\n${link}\n\n요청하지 않았다면 이 메일을 무시해 주세요.`);
  await sendMail(env, user.email, subject, body);
}

// New accounts join the original team's approval queue only in single-team mode.
const signupWorkspace = (env) => (env.TENANCY === 'multi' ? null : 'main');

// First account (or OWNER_EMAIL) becomes workspace owner.
async function bootstrapOwner(env, user) {
  const owner = await first(env.DB, "SELECT id FROM members WHERE access_role = 'owner' AND auth_user_id IS NOT NULL");
  if (owner) return false;
  // Multi-tenant (Sysnal Pulse): new accounts create their own workspace instead of claiming the
  // original team, unless OWNER_EMAIL names them.
  if (env.TENANCY === 'multi' && !env.OWNER_EMAIL) return false;
  if (env.OWNER_EMAIL && env.OWNER_EMAIL.toLowerCase() !== user.email.toLowerCase()) return false;
  const now = nowIso();
  const slot = await first(env.DB, "SELECT id FROM members WHERE access_role = 'owner' AND auth_user_id IS NULL");
  if (slot) {
    await run(env.DB, 'UPDATE members SET auth_user_id = ?, email = ?, active = 1, updated_at = ? WHERE id = ?', user.id, user.email, now, slot.id);
  } else {
    await run(env.DB, `INSERT INTO members (id, auth_user_id, email, name, access_role, active, created_at, updated_at)
      VALUES (?,?,?,?, 'owner', 1, ?, ?)`, uuid(), user.id, user.email, user.email.split('@')[0], now, now);
  }
  await run(env.DB, "UPDATE auth_users SET signup_status = 'active' WHERE id = ?", user.id);
  return true;
}

// ── Google sign-in (OAuth 2.0 authorization code + OIDC) ──
const GOOGLE_AUTH = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN = 'https://oauth2.googleapis.com/token';
const GOOGLE_ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];
const OAUTH_COOKIE = 'aw_oauth';
export const googleEnabled = (env) => Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
// PUBLIC_URL (optional) pins the callback origin — needed in `wrangler dev`, which rewrites the
// request host to the production route. Must match an authorized redirect URI in Google Cloud.
const callbackUrl = (request, env) => new URL('/auth/v1/callback', env.PUBLIC_URL || request.url).href;

async function signState(env, payload) {
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(secret(env)), enc.encode('oauth-state:' + body));
  return `${body}.${b64url(sig)}`;
}
async function readState(env, state) {
  const [body, sig] = String(state || '').split('.');
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify('HMAC', await hmacKey(secret(env)), fromB64url(sig), enc.encode('oauth-state:' + body));
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromB64url(body)));
    return payload.exp > Date.now() / 1000 ? payload : null;
  } catch {
    return null;
  }
}
const readCookie = (request, name) => (request.headers.get('cookie') || '').split(/;\s*/)
  .map((c) => c.split('=')).find(([k]) => k === name)?.[1] || '';
const oauthCookie = (request, value, maxAge) =>
  `${OAUTH_COOKIE}=${value}; Path=/auth/v1/callback; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`;
const redirectWith = (location, cookie) => new Response(null, { status: 303, headers: { location, 'set-cookie': cookie, 'cache-control': 'no-store' } });
const decodeJwtPayload = (token) => JSON.parse(new TextDecoder().decode(fromB64url(String(token).split('.')[1] || '')));

async function googleAuthorize(request, env, u) {
  const redirect = safeRedirect(request, u.searchParams.get('redirect_to'));
  if (u.searchParams.get('provider') !== 'google' || !googleEnabled(env)) {
    return Response.redirect(`${redirect}#error=invalid_request&error_description=${encodeURIComponent('Google 로그인이 설정되지 않았어요.')}`, 303);
  }
  const nonce = randomToken(18);
  const state = await signState(env, { n: nonce, r: redirect, exp: Math.floor(Date.now() / 1000) + 600 });
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID, redirect_uri: callbackUrl(request, env), response_type: 'code',
    scope: 'openid email profile', state, nonce, prompt: 'select_account'
  });
  return new Response(null, {
    status: 302,
    headers: { location: `${GOOGLE_AUTH}?${params}`, 'set-cookie': oauthCookie(request, nonce, 600), 'cache-control': 'no-store' }
  });
}

async function googleCallback(request, env, u) {
  const state = await readState(env, u.searchParams.get('state'));
  const back = safeRedirect(request, state?.r);
  const clear = oauthCookie(request, '', 0);
  const failTo = (message) => redirectWith(`${back}#error=access_denied&error_description=${encodeURIComponent(message)}`, clear);
  if (!state || !readCookie(request, OAUTH_COOKIE) || readCookie(request, OAUTH_COOKIE) !== state.n) return failTo('로그인 요청이 만료됐어요. 다시 시도해 주세요.');
  if (u.searchParams.get('error')) return failTo('Google 로그인이 취소됐어요.');
  if (!googleEnabled(env)) return failTo('Google 로그인이 설정되지 않았어요.');
  const code = u.searchParams.get('code');
  if (!code) return failTo('Google 인증 코드가 없어요.');
  const res = await fetch(GOOGLE_TOKEN, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: callbackUrl(request, env), grant_type: 'authorization_code' })
  });
  const tokens = await res.json().catch(() => ({}));
  if (!res.ok || !tokens.id_token) {
    console.error('google token exchange failed', res.status, tokens.error);
    return failTo('Google 인증을 완료하지 못했어요. 잠시 후 다시 시도해 주세요.');
  }
  // The ID token comes straight from Google's token endpoint over TLS with our client secret,
  // so its claims are trusted (OIDC Core 3.1.3.7); we still check audience, issuer, expiry and nonce.
  let claims;
  try { claims = decodeJwtPayload(tokens.id_token); } catch { return failTo('Google 인증 정보를 읽지 못했어요.'); }
  const now = Math.floor(Date.now() / 1000);
  if (claims.aud !== env.GOOGLE_CLIENT_ID || !GOOGLE_ISSUERS.includes(claims.iss) || !(claims.exp > now) || claims.nonce !== state.n) {
    return failTo('Google 인증 정보를 확인하지 못했어요.');
  }
  const email = String(claims.email || '').trim().toLowerCase();
  if (!email || !(claims.email_verified === true || claims.email_verified === 'true')) return failTo('이메일 인증이 끝난 Google 계정으로 로그인해 주세요.');

  const stamp = nowIso();
  let user = await first(env.DB, 'SELECT * FROM auth_users WHERE google_sub = ?', claims.sub)
    || await first(env.DB, 'SELECT * FROM auth_users WHERE email = ?', email);
  if (!user) {
    user = { id: uuid(), email, created_at: stamp, updated_at: stamp, email_confirmed_at: stamp };
    await run(env.DB, 'INSERT INTO auth_users (id, email, password_hash, email_confirmed_at, google_sub, signup_workspace, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)',
      user.id, email, 'google$' + randomToken(), stamp, claims.sub, signupWorkspace(env), stamp, stamp);
    await bootstrapOwner(env, user);
  } else {
    // Google verified the address: confirm it and remember the Google account.
    await run(env.DB, 'UPDATE auth_users SET email_confirmed_at = COALESCE(email_confirmed_at, ?), google_sub = COALESCE(google_sub, ?), updated_at = ? WHERE id = ?',
      stamp, claims.sub, stamp, user.id);
    user = await first(env.DB, 'SELECT * FROM auth_users WHERE id = ?', user.id);
    if (!user.email_confirmed_at) user.email_confirmed_at = stamp;
    await bootstrapOwner(env, user);
  }
  const s = await issueSession(env, user);
  const hash = new URLSearchParams({
    access_token: s.access_token, refresh_token: s.refresh_token, expires_in: String(s.expires_in),
    expires_at: String(s.expires_at), token_type: 'bearer', provider: 'google'
  });
  return redirectWith(`${back}#${hash}`, clear);
}

export async function handleAuth(request, env, path) {
  const u = new URL(request.url);
  const method = request.method;
  if (path === 'authorize' && method === 'GET') return googleAuthorize(request, env, u);
  if (path === 'callback' && method === 'GET') return googleCallback(request, env, u);
  const body = method === 'POST' || method === 'PUT' ? await request.json().catch(() => ({})) : {};

  if (path === 'signup' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return authError(400, 'validation_failed', '이메일 주소를 확인해 주세요.');
    if (password.length < 12 || password.length > 128) return authError(422, 'weak_password', '비밀번호는 12자 이상 128자 이하로 입력해 주세요.');
    const ip = request.headers.get('cf-connecting-ip') || 'local';
    if (await throttle(env, 'signup:' + ip, 20, 3600)) return authError(429, 'over_request_rate_limit', '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.');
    await recordAttempt(env, 'signup:' + ip);
    const existing = await first(env.DB, 'SELECT * FROM auth_users WHERE email = ?', email);
    if (existing) {
      // Do not reveal whether the address is registered.
      if (!existing.email_confirmed_at && mailEnabled(env)) await linkEmail(env, request, existing, 'confirm', u.searchParams.get('redirect_to'));
      return json({ ...userJson(existing), identities: [] });
    }
    const now = nowIso();
    const user = { id: uuid(), email, created_at: now, updated_at: now, email_confirmed_at: mailEnabled(env) ? null : now };
    await run(env.DB, 'INSERT INTO auth_users (id, email, password_hash, email_confirmed_at, signup_workspace, created_at, updated_at) VALUES (?,?,?,?,?,?,?)',
      user.id, email, await hashPassword(password), user.email_confirmed_at, signupWorkspace(env), now, now);
    await bootstrapOwner(env, user);
    if (mailEnabled(env)) {
      await linkEmail(env, request, user, 'confirm', u.searchParams.get('redirect_to'));
      return json(userJson(user));
    }
    return json(await issueSession(env, user));
  }

  if (path === 'token' && method === 'POST') {
    const grant = u.searchParams.get('grant_type');
    if (grant === 'password') {
      const email = String(body.email || '').trim().toLowerCase();
      const key = 'login:' + email;
      if (await throttle(env, key)) return authError(429, 'over_request_rate_limit', '로그인 시도가 너무 많아요. 15분 후 다시 시도해 주세요.');
      const user = await first(env.DB, 'SELECT * FROM auth_users WHERE email = ?', email);
      if (!user || !(await verifyPassword(String(body.password || ''), user.password_hash))) {
        await recordAttempt(env, key);
        return authError(400, 'invalid_credentials', '이메일 또는 비밀번호가 올바르지 않아요.');
      }
      if (!user.email_confirmed_at) return authError(400, 'email_not_confirmed', '이메일 인증을 먼저 완료해 주세요.');
      await run(env.DB, 'DELETE FROM auth_attempts WHERE key = ?', key);
      return json(await issueSession(env, user));
    }
    if (grant === 'refresh_token') {
      const hash = await sha256(String(body.refresh_token || ''));
      const now = Math.floor(Date.now() / 1000);
      const row = await first(env.DB, "SELECT * FROM auth_tokens WHERE token_hash = ? AND kind = 'refresh'", hash);
      if (!row || row.expires_at < now) return authError(400, 'refresh_token_not_found', '세션이 만료됐어요. 다시 로그인해 주세요.');
      if (row.used_at) {
        // Allow a short grace window for concurrent tabs; otherwise treat as reuse and revoke the session.
        if (now - row.used_at > 10) {
          await run(env.DB, "DELETE FROM auth_tokens WHERE session_id = ? AND kind = 'refresh'", row.session_id);
          return authError(400, 'refresh_token_already_used', '세션이 만료됐어요. 다시 로그인해 주세요.');
        }
      }
      await run(env.DB, 'UPDATE auth_tokens SET used_at = COALESCE(used_at, ?) WHERE token_hash = ?', now, hash);
      const user = await first(env.DB, 'SELECT * FROM auth_users WHERE id = ?', row.user_id);
      if (!user) return authError(400, 'user_not_found', '사용자를 찾을 수 없어요.');
      return json(await issueSession(env, user, row.session_id));
    }
    return authError(400, 'unsupported_grant_type', '지원하지 않는 로그인 방식이에요.');
  }

  if (path === 'recover' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    if (!mailEnabled(env)) return authError(400, 'email_provider_disabled', '메일 발송이 설정되지 않았어요. 워크스페이스 관리자에게 문의해 주세요.');
    const key = 'recover:' + email;
    if (await throttle(env, key, 3, 3600)) return json({});
    await recordAttempt(env, key);
    const user = await first(env.DB, 'SELECT * FROM auth_users WHERE email = ?', email);
    if (user) await linkEmail(env, request, user, 'recovery', u.searchParams.get('redirect_to'));
    return json({});
  }

  if (path === 'verify' && method === 'GET') {
    const type = u.searchParams.get('type');
    const redirect = safeRedirect(request, u.searchParams.get('redirect_to'));
    const kind = type === 'signup' ? 'confirm' : type === 'recovery' ? 'recovery' : null;
    const hash = await sha256(u.searchParams.get('token') || '');
    const now = Math.floor(Date.now() / 1000);
    const row = kind && await first(env.DB, 'SELECT * FROM auth_tokens WHERE token_hash = ? AND kind = ?', hash, kind);
    if (!row || row.used_at || row.expires_at < now) {
      return Response.redirect(`${redirect}#error=access_denied&error_code=otp_expired&error_description=${encodeURIComponent('링크가 만료됐거나 이미 사용됐어요.')}`, 303);
    }
    await run(env.DB, 'UPDATE auth_tokens SET used_at = ? WHERE token_hash = ?', now, hash);
    if (kind === 'confirm') await run(env.DB, 'UPDATE auth_users SET email_confirmed_at = COALESCE(email_confirmed_at, ?), updated_at = ? WHERE id = ?', nowIso(), nowIso(), row.user_id);
    const user = await first(env.DB, 'SELECT * FROM auth_users WHERE id = ?', row.user_id);
    const s = await issueSession(env, user);
    const hashParams = new URLSearchParams({
      access_token: s.access_token, refresh_token: s.refresh_token, expires_in: String(s.expires_in),
      expires_at: String(s.expires_at), token_type: 'bearer', type: type === 'signup' ? 'signup' : 'recovery'
    });
    return Response.redirect(`${redirect}#${hashParams}`, 303);
  }

  if (path === 'user') {
    const user = await currentUser(request, env);
    if (!user) return authError(401, 'no_authorization', '로그인이 필요해요.');
    if (method === 'GET') return json(userJson(user));
    if (method === 'PUT') {
      if (body.password != null) {
        const password = String(body.password);
        if (password.length < 12 || password.length > 128) return authError(422, 'weak_password', '비밀번호는 12자 이상 128자 이하로 입력해 주세요.');
        await run(env.DB, 'UPDATE auth_users SET password_hash = ?, updated_at = ? WHERE id = ?', await hashPassword(password), nowIso(), user.id);
        // Sign out other sessions after a password change.
        await run(env.DB, "DELETE FROM auth_tokens WHERE user_id = ? AND kind = 'refresh' AND (session_id IS NULL OR session_id <> ?)", user.id, user.session_id || '');
      }
      return json(userJson(await first(env.DB, 'SELECT * FROM auth_users WHERE id = ?', user.id)));
    }
  }

  if (path === 'logout' && method === 'POST') {
    const user = await currentUser(request, env);
    if (user) {
      if (u.searchParams.get('scope') === 'global') await run(env.DB, "DELETE FROM auth_tokens WHERE user_id = ? AND kind = 'refresh'", user.id);
      else if (user.session_id) await run(env.DB, "DELETE FROM auth_tokens WHERE session_id = ? AND kind = 'refresh'", user.session_id);
    }
    return new Response(null, { status: 204 });
  }

  if (path === 'settings') return json({ external: { email: true, google: googleEnabled(env) }, disable_signup: false, mailer_autoconfirm: !mailEnabled(env) });

  return authError(404, 'not_found', '요청한 인증 경로가 없어요.');
}

// Periodic cleanup (cron)
export async function cleanupAuth(env) {
  const now = Math.floor(Date.now() / 1000);
  await run(env.DB, 'DELETE FROM auth_tokens WHERE expires_at < ?', now);
  await run(env.DB, 'DELETE FROM auth_attempts WHERE at < ?', now - 86400);
}
