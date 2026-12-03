// Cloudflare Worker entry: Supabase-compatible API surface (auth in D1), workspace routing
// (legacy D1 team or one Durable Object per workspace) and static assets (/ landing, /app/ UI).
import { json } from './lib.js';
import { handleAuth, currentUser, cleanupAuth } from './auth.js';
import { CORS, handleRpc, handleStorage } from './api.js';
import * as share from './rpc/share.js';
import * as launch from './rpc/launch.js';
import * as myrecord from './rpc/myrecord.js';
import * as push from './rpc/push.js';
import { gs_platform, resolveWorkspace, afterCall, callWorkspace, platformError } from './platform.js';
import { syncOpportunities } from './opportunities.js';
import { checkAccess, handlePolarWebhook } from './billing.js';
export { WorkspaceDO } from './workspace-do.js';

// Forward a workspace API request to its Durable Object with the verified user attached.
async function forward(env, target, request, path, user) {
  const headers = new Headers(request.headers);
  headers.delete('x-pulse-user');
  const body = request.method === 'GET' || request.method === 'HEAD' ? null : await request.arrayBuffer();
  return callWorkspace(env, target.id, path + new URL(request.url).search, { user, method: request.method, body, headers });
}

async function workspaceApi(request, env, executionCtx, kind, rest) {
  let user, target;
  try {
    user = await currentUser(request, env);
    if (kind === 'rpc' && rest === 'gs_platform') {
      if (request.method !== 'POST') return json({ code: 'PGRST', message: 'POST만 지원해요.' }, 405);
      return json(await gs_platform(env, user, await request.json().catch(() => ({})), new URL(request.url).origin));
    }
    target = await resolveWorkspace(env, user, request.headers.get('x-workspace') || '');
    // Plan / trial entitlements (src/billing.js): read-only after the trial, plan features.
    const args = kind === 'rpc' ? await request.clone().json().catch(() => ({})) : {};
    checkAccess(target.row, { kind, name: rest, args, method: request.method });
  } catch (error) {
    return kind === 'rpc' ? platformError(error) : json({ statusCode: String(error.status || 500), error: error.code || 'internal', message: error.message }, error.status || 500);
  }
  let response;
  if (target.storage === 'legacy') {
    response = kind === 'rpc' ? await handleRpc(request, env, rest, executionCtx, user) : await handleStorage(request, env, rest, user);
  } else {
    response = await forward(env, target, request, kind === 'rpc' ? '/rest/v1/rpc/' + rest : '/storage/v1/' + rest, user);
  }
  if (kind === 'rpc') afterCall(env, executionCtx, target, rest, response.ok);
  return response;
}

const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'same-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'content-security-policy': "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
};

const DUE_DIGEST_CRON = '41 23 * * *';
const CHECKIN_CRON = '*/15 * * * *';   // V4.6 check-in reminders (each workspace's window, KST)

export default {
  async fetch(request, env, executionCtx) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (request.method === 'OPTIONS' && /^\/(auth|rest|storage)\/v1\//.test(path)) return new Response(null, { status: 204, headers: CORS });

    if (path.startsWith('/auth/v1/')) {
      try {
        return await handleAuth(request, env, path.slice('/auth/v1/'.length));
      } catch (error) {
        console.error(error);
        return json({ code: 500, error_code: 'unexpected_failure', msg: error.message, message: error.message }, 500);
      }
    }
    if (path.startsWith('/rest/v1/rpc/')) return workspaceApi(request, env, executionCtx, 'rpc', path.slice('/rest/v1/rpc/'.length));
    if (path.startsWith('/rest/v1/')) return json({ code: 'PGRST', message: '직접 테이블 접근은 지원하지 않아요. RPC를 사용해 주세요.' }, 404);
    if (path.startsWith('/storage/v1/')) return workspaceApi(request, env, executionCtx, 'storage', path.slice('/storage/v1/'.length));
    if (path === '/healthz') return json({ ok: true });
    if (path === '/billing/polar/webhook') return handlePolarWebhook(request, env);
    // Investor update pages (PRD-v3 F9): public, read-only, expiring.
    if (path.startsWith('/share/')) {
      try {
        // /share/w/<workspace>/<token>: a link published from a workspace Durable Object.
        const m = /^\/share\/w\/([0-9a-f-]{36})\/([A-Za-z0-9_-]{20,64})$/.exec(path);
        if (m) return await callWorkspace(env, m[1], path, { method: request.method === 'HEAD' ? 'HEAD' : 'GET' });
        return await share.handleShare(request, env, path.slice('/share/'.length));
      } catch (error) {
        console.error(error);
        return new Response('일시적인 오류예요. 잠시 후 다시 열어 주세요.', { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
    }

    // Verified work record (PRD-v5 F2): public, read-only, expiring; ?q= checks a record reference or hash.
    if (path.startsWith('/verify/')) {
      try {
        const method = request.method === 'HEAD' ? 'HEAD' : request.method === 'GET' ? 'GET' : request.method;
        const m = /^\/verify\/w\/([0-9a-f-]{36})\/([A-Za-z0-9_-]{20,64})$/.exec(path);
        if (m) return await callWorkspace(env, m[1], path + url.search, { method });
        return await myrecord.handleVerify(new Request(request.url, { method }), env, path.slice('/verify/'.length));
      } catch (error) {
        console.error(error);
        return new Response('Temporary error. Please try again.', { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
    }

    // Launch kit opt-out (PRD-v4 F8b): public, GET shows a button, POST (or one-click) opts out.
    if (path.startsWith('/optout/')) {
      try {
        const method = request.method === 'POST' ? 'POST' : request.method === 'HEAD' ? 'HEAD' : 'GET';
        const m = /^\/optout\/w\/([0-9a-f-]{36})\/([A-Za-z0-9_-]{20,64})$/.exec(path);
        if (m) return await callWorkspace(env, m[1], path, { method });
        return await launch.handleOptout(new Request(request.url, { method }), env, path.slice('/optout/'.length));
      } catch (error) {
        console.error(error);
        return new Response('Temporary error. Please try again.', { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
    }

    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v);
    if ((headers.get('content-type') || '').includes('text/html')) headers.set('cache-control', 'no-cache');
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },

  async scheduled(event, env) {
    if (event?.cron === CHECKIN_CRON) {
      if (!push.pushConfigured(env)) return;
      await push.sendCheckinReminders(env).catch((error) => console.error('checkin', error));
      const { results } = await env.DB.prepare("SELECT id FROM workspaces WHERE storage = 'do' AND status = 'active' AND archived_at IS NULL").all().catch(() => ({ results: [] }));
      for (const { id } of results) {
        await callWorkspace(env, id, '/_checkin', { method: 'GET' }).catch((error) => console.error('checkin', id, error));
      }
      return;
    }
    // 23:41 UTC = 08:41 KST: morning due-date digest (web push). Other crons: auth cleanup.
    if (event?.cron === DUE_DIGEST_CRON) {
      const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
      const tomorrow = new Date(Date.parse(`${day}T12:00:00Z`) + 864e5).toISOString().slice(0, 10);
      await push.sendDueDigest(env, day, tomorrow);
      // Each workspace Durable Object sends its own digest.
      const { results } = await env.DB.prepare("SELECT id FROM workspaces WHERE storage = 'do' AND status = 'active' AND archived_at IS NULL").all().catch(() => ({ results: [] }));
      for (const { id } of results) {
        await callWorkspace(env, id, '/_digest', { body: JSON.stringify({ day, tomorrow }) }).catch((error) => console.error('digest', id, error));
      }
      return;
    }
    await cleanupAuth(env);
    // Daily: refresh the global hackathon feed (docs/PRD-v4.md F8).
    await syncOpportunities(env).catch((error) => console.error('opportunity-sync', error));
  }
};
