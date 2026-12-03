// Cloudflare Worker entry: Supabase-compatible API surface backed by D1 + R2,
// plus static assets (the workspace UI in /public).
import { json, RpcError } from './lib.js';
import { handleAuth, currentUser, cleanupAuth } from './auth.js';
import { loadContext } from './context.js';
import * as records from './rpc/records.js';
import * as workspace from './rpc/workspace.js';
import * as scrum from './rpc/scrum.js';
import * as finance from './rpc/finance.js';
import * as ai from './rpc/ai.js';
import * as home from './rpc/home.js';
import * as suggestions from './rpc/suggestions.js';
import * as goals from './rpc/goals.js';
import * as share from './rpc/share.js';
import * as recognition from './rpc/recognition.js';
import * as rewards from './rpc/rewards.js';
import * as perks from './rpc/perks.js';
import * as push from './rpc/push.js';

const RPC = {
  gs_snapshot: workspace.gs_snapshot,
  gs_home: home.gs_home,
  gs_goals: goals.gs_goals,
  gs_share_links: share.gs_share_links,
  gs_recognition: recognition.gs_recognition,
  gs_rewards: rewards.gs_rewards,
  gs_perks: perks.gs_perks,
  gs_push: push.gs_push,
  gs_suggestions: suggestions.gs_suggestions,
  gs_project_snapshot: workspace.gs_project_snapshot,
  gs_save_directory: workspace.gs_save_directory,
  gs_save_settings: workspace.gs_save_settings,
  gs_save_theme: workspace.gs_save_theme,
  gs_milestone_save: workspace.gs_milestone_save,
  gs_signup_queue: workspace.gs_signup_queue,
  gs_signup_decide: workspace.gs_signup_decide,
  gs_export: workspace.gs_export,
  gs_workspace_setup: workspace.gs_workspace_setup,
  gs_record_link_task: records.gs_record_link_task,
  gs_ai_assist: ai.gs_ai_assist,
  // Saving a new meeting / an evening check-in may queue suggestions (PRD-v3 F3).
  gs_save_record: async (ctx, args) => {
    const item = await records.gs_save_record(ctx, args);
    await suggestions.afterMeetingCreated(ctx, item).catch((error) => console.error('suggestion-hook', error));
    return item;
  },
  gs_record: records.gs_record,
  gs_archive_record: records.gs_archive_record,
  gs_link_weekly_task: records.gs_link_weekly_task,
  gs_meeting_task_create: records.gs_meeting_task_create,
  gs_task_batch: records.gs_task_batch,
  gs_scrum_snapshot: scrum.gs_scrum_snapshot,
  gs_daily_scrum_save: async (ctx, args) => {
    const result = await scrum.gs_daily_scrum_save(ctx, args);
    await suggestions.afterCheckin(ctx, args.input).catch((error) => console.error('suggestion-hook', error));
    return result;
  },
  gs_scrum_shared_save: scrum.gs_scrum_shared_save,
  gs_scrum_settings_save: scrum.gs_scrum_settings_save,
  gs_scrum_history: scrum.gs_scrum_history,
  gs_finance_snapshot: finance.gs_finance_snapshot,
  gs_finance_create: finance.gs_finance_create,
  gs_finance_transition: finance.gs_finance_transition,
  gs_finance_bulk_approve: finance.gs_finance_bulk_approve,
  gs_finance_manage: finance.gs_finance_manage,
  gs_finance_receipt: finance.gs_finance_receipt,
  gs_finance_subscription: finance.gs_finance_subscription,
  gs_finance_save_allocations: finance.gs_finance_save_allocations,
  gs_finance_save_round: finance.gs_finance_save_round,
  gs_finance_classify_purchase: finance.gs_finance_classify_purchase,
  gs_finance_runway: finance.gs_finance_runway,
  gs_finance_config: finance.gs_finance_config,
  gs_finance_history: finance.gs_finance_history,
  gs_finance_purge_log: finance.gs_finance_purge_log
};

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info, x-upsert, cache-control, x-supabase-api-version, accept-profile, content-profile, prefer',
  'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS'
};

// PostgREST-style error body (supabase-js reads .message / .code)
const rpcError = (error) => {
  if (error instanceof RpcError) return json({ code: error.code, message: error.message, details: null, hint: null }, error.status);
  console.error(error);
  return json({ code: 'XX000', message: '서버에서 요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.', details: null, hint: null }, 500);
};

async function handleRpc(request, env, name, executionCtx) {
  const fn = RPC[name];
  if (!fn) return json({ code: 'PGRST202', message: `함수 ${name}을(를) 찾을 수 없어요.`, details: null, hint: null }, 404);
  if (request.method !== 'POST') return json({ code: 'PGRST', message: 'POST만 지원해요.' }, 405);
  try {
    const args = await request.json().catch(() => ({}));
    const ctx = await loadContext(env, await currentUser(request, env));
    if (executionCtx) ctx.waitUntil = (promise) => executionCtx.waitUntil(promise);
    const result = await fn(ctx, args || {});
    return json(result === undefined ? null : result);
  } catch (error) {
    return rpcError(error);
  }
}

// /storage/v1/object/{bucket}/{path}  (+ /object/authenticated/{bucket}/{path})
async function handleStorage(request, env, rest) {
  const parts = rest.split('/');
  if (parts[0] !== 'object') return json({ statusCode: '404', error: 'not_found', message: '경로가 없어요.' }, 404);
  let i = 1;
  if (parts[i] === 'authenticated') i++;
  const bucket = parts[i];
  const path = decodeURIComponent(parts.slice(i + 1).join('/'));
  if (bucket !== finance.RECEIPT_BUCKET || !path) return json({ statusCode: '404', error: 'not_found', message: '버킷을 찾을 수 없어요.' }, 404);
  try {
    const ctx = await loadContext(env, await currentUser(request, env));
    if (request.method === 'POST' || request.method === 'PUT') {
      const receipt = await finance.receiptAccess(ctx, path, 'upload');
      const length = Number(request.headers.get('content-length') || 0);
      if (length > finance.MAX_RECEIPT + 64 * 1024) return json({ statusCode: '413', error: 'too_large', message: '10 MiB 이하의 파일을 첨부해 주세요.' }, 413);
      let body;
      const type = request.headers.get('content-type') || '';
      if (type.startsWith('multipart/form-data')) {
        body = filePart(new Uint8Array(await request.arrayBuffer()), type);
        if (!body) return json({ statusCode: '400', error: 'invalid', message: '파일이 없어요.' }, 400);
      } else {
        body = await request.arrayBuffer();
      }
      if (body.byteLength > finance.MAX_RECEIPT) return json({ statusCode: '413', error: 'too_large', message: '10 MiB 이하의 파일을 첨부해 주세요.' }, 413);
      const exists = await env.RECEIPTS.head(path);
      if (exists) return json({ statusCode: '409', error: 'Duplicate', message: '이미 업로드된 파일이에요.' }, 409);
      await env.RECEIPTS.put(path, body, { httpMetadata: { contentType: receipt.mime }, customMetadata: { receipt: receipt.id, purchase: receipt.purchase_id } });
      return json({ Key: `${bucket}/${path}`, Id: receipt.id });
    }
    if (request.method === 'GET') {
      const receipt = await finance.receiptAccess(ctx, path, 'read');
      const object = await env.RECEIPTS.get(path);
      if (!object) return json({ statusCode: '404', error: 'not_found', message: '파일을 찾을 수 없어요.' }, 404);
      return new Response(object.body, {
        headers: {
          'content-type': receipt.mime,
          'content-length': String(object.size),
          'cache-control': 'private, no-store',
          'x-content-type-options': 'nosniff',
          'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(receipt.filename)}`
        }
      });
    }
    return json({ statusCode: '405', error: 'method', message: '지원하지 않는 요청이에요.' }, 405);
  } catch (error) {
    if (error instanceof RpcError) return json({ statusCode: String(error.status), error: error.code, message: error.message }, error.status);
    console.error(error);
    return json({ statusCode: '500', error: 'internal', message: '파일을 처리하지 못했어요.' }, 500);
  }
}

// Minimal multipart parser: supabase-js appends the file with an empty field
// name, which the runtime FormData parser rejects. Returns the file part bytes.
function filePart(bytes, contentType) {
  const m = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType);
  if (!m) return null;
  const enc = new TextEncoder();
  const delimiter = enc.encode('--' + (m[1] || m[2]).trim());
  const indexOf = (needle, from) => {
    outer: for (let i = from; i <= bytes.length - needle.length; i++) {
      for (let j = 0; j < needle.length; j++) if (bytes[i + j] !== needle[j]) continue outer;
      return i;
    }
    return -1;
  };
  const crlf2 = enc.encode('\r\n\r\n');
  let pos = indexOf(delimiter, 0);
  while (pos !== -1) {
    const start = pos + delimiter.length + 2; // skip CRLF after boundary
    const next = indexOf(delimiter, start);
    if (next === -1) break;
    const headerEnd = indexOf(crlf2, start);
    if (headerEnd !== -1 && headerEnd < next) {
      const headers = new TextDecoder().decode(bytes.subarray(start, headerEnd));
      if (/filename=/i.test(headers) || /content-type:/i.test(headers)) {
        return bytes.slice(headerEnd + 4, next - 2).buffer; // strip trailing CRLF
      }
    }
    pos = next;
  }
  return null;
}

const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'same-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'content-security-policy': "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
};

const DUE_DIGEST_CRON = '41 23 * * *';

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
    if (path.startsWith('/rest/v1/rpc/')) return handleRpc(request, env, path.slice('/rest/v1/rpc/'.length), executionCtx);
    if (path.startsWith('/rest/v1/')) return json({ code: 'PGRST', message: '직접 테이블 접근은 지원하지 않아요. RPC를 사용해 주세요.' }, 404);
    if (path.startsWith('/storage/v1/')) return handleStorage(request, env, path.slice('/storage/v1/'.length));
    if (path === '/healthz') return json({ ok: true });
    // Investor update pages (PRD-v3 F9): public, read-only, expiring.
    if (path.startsWith('/share/')) {
      try {
        return await share.handleShare(request, env, path.slice('/share/'.length));
      } catch (error) {
        console.error(error);
        return new Response('일시적인 오류예요. 잠시 후 다시 열어 주세요.', { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
    }

    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v);
    if ((headers.get('content-type') || '').includes('text/html')) headers.set('cache-control', 'no-cache');
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },

  async scheduled(event, env) {
    // 23:41 UTC = 08:41 KST: morning due-date digest (web push). Other crons: auth cleanup.
    if (event?.cron === DUE_DIGEST_CRON) {
      const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
      const tomorrow = new Date(Date.parse(`${day}T12:00:00Z`) + 864e5).toISOString().slice(0, 10);
      await push.sendDueDigest(env, day, tomorrow);
      return;
    }
    await cleanupAuth(env);
  }
};
