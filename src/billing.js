// Sysnal Pulse billing with Polar (docs/PRD-pulse.md P3).
// Polar is the merchant of record. One Polar customer per workspace (external_customer_id =
// workspace id); seat-based subscription (seats = active members). API version 2026-10.
//
// Config: POLAR_ACCESS_TOKEN (secret), POLAR_WEBHOOK_SECRET (secret), POLAR_SERVER
// ('sandbox' | 'production'), POLAR_PRODUCTS (JSON {"team":{"month":"<product id>","year":"…"},…}).
import { json, nowIso, first, run, fail, parse, RpcError } from './lib.js';

const API = { production: 'https://api.polar.sh', sandbox: 'https://sandbox-api.polar.sh' };
const API_VERSION = '2026-10';
const WEBHOOK_TOLERANCE = 300; // seconds

// Plan catalogue (USD per member per month; annual = billed yearly). Keep in sync with the landing page.
export const PLANS = {
  team: { name: 'Team', month: 8, year: 6, features: [] },
  growth: { name: 'Growth', month: 15, year: 12, features: ['finance', 'investor', 'ai'] },
  scale: { name: 'Scale', month: 22, year: 18, features: ['finance', 'investor', 'ai', 'rewards', 'perks'] }
};
export const ALL_FEATURES = ['finance', 'investor', 'ai', 'rewards', 'perks'];
// v5 F5: a flat price (per workspace, not per member) that keeps an ended project online, read-only.
export const ARCHIVE_PLAN = { name: 'Archive', month: 5, year: 48 };
export const ARCHIVE_GRACE_DAYS = 90;
const FEATURE_PLAN = { finance: 'Growth', investor: 'Growth', ai: 'Growth', rewards: 'Scale', perks: 'Scale' };

export const products = (env) => parse(env.POLAR_PRODUCTS || '', {}) || {};
export const billingConfigured = (env) => Boolean(env.POLAR_ACCESS_TOKEN && Object.keys(products(env)).length);
const productOf = (env, plan, interval) => products(env)?.[plan]?.[interval] || '';
function planOfProduct(env, productId) {
  for (const [plan, byInterval] of Object.entries(products(env))) {
    for (const [interval, id] of Object.entries(byInterval || {})) if (id === productId && (PLANS[plan] || plan === 'archive')) return { plan, interval };
  }
  return null;
}

// Local tests only: POLAR_API_URL may point at a mock server on this machine.
const apiBase = (env) => {
  const override = String(env.POLAR_API_URL || '');
  if (/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(override)) return override;
  return API[env.POLAR_SERVER === 'production' ? 'production' : 'sandbox'];
};

async function polar(env, method, path, body) {
  let res;
  try {
    res = await fetch(apiBase(env) + path, {
      method,
      headers: { authorization: `Bearer ${env.POLAR_ACCESS_TOKEN}`, 'polar-version': API_VERSION, 'content-type': 'application/json', accept: 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (error) {
    console.error('polar', method, path, error);
    fail('결제 서비스에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.', 'PT502', 502);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    console.error('polar', method, path, res.status, JSON.stringify(data)?.slice(0, 500));
    fail('결제 서비스에서 요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.', 'PT502', 502);
  }
  return data;
}

// ── Entitlements ──
// state: 'active' (paid) | 'past_due' (paid, payment retrying) | 'trial' | 'read_only'
export function entitlement(row, now = Date.now()) {
  if (!row || row.storage === 'legacy' || row.plan === 'legacy') return { state: 'active', plan: 'legacy', features: ALL_FEATURES };
  const status = row.subscription_status;
  const paidUntil = row.current_period_end ? Date.parse(row.current_period_end) : 0;
  // v5 F5: an ended project is archived (read-only) for 90 days or while the Archive plan is paid; then closed.
  if (row.archived_at) {
    const archivePaid = row.plan === 'archive' && row.polar_subscription_id && (['active', 'trialing', 'past_due'].includes(status) || (status === 'canceled' && paidUntil > now));
    const until = Date.parse(row.archived_at) + ARCHIVE_GRACE_DAYS * 864e5;
    if (archivePaid || now < until) return { state: 'archived', plan: row.plan, features: [], archive_until: archivePaid ? null : new Date(until).toISOString() };
    return { state: 'closed', plan: row.plan, features: [], archive_until: new Date(until).toISOString() };
  }
  if (row.polar_subscription_id && PLANS[row.plan] && (['active', 'trialing', 'past_due'].includes(status) || (status === 'canceled' && paidUntil > now))) {
    return { state: status === 'past_due' ? 'past_due' : 'active', plan: row.plan, features: PLANS[row.plan].features };
  }
  if (row.trial_ends_at && Date.parse(row.trial_ends_at) > now) return { state: 'trial', plan: 'trial', features: ALL_FEATURES };
  return { state: 'read_only', plan: row.plan, features: [] };
}

// Which plan feature an API call needs (null = every plan).
function featureOf(kind, name, args = {}) {
  if (kind === 'storage') return 'finance';
  if (name === 'gs_product') return (args?.input?.action ?? args?.action) === 'feedback' ? 'ai' : null;
  if (name === 'gs_presentation' || name === 'gs_opportunity' || name === 'gs_import' || name === 'gs_launch' || name === 'gs_reflection' || name === 'gs_capture') return args?.input?.ai ? 'ai' : null;
  if (name.startsWith('gs_finance_')) return 'finance';
  return { gs_share_links: 'investor', gs_ai_assist: 'ai', gs_rewards: 'rewards', gs_perks: 'perks' }[name] || null;
}
// Calls allowed while a workspace is read-only (trial ended / subscription ended): reads and export.
const READ_RPC = new Set(['gs_snapshot', 'gs_home', 'gs_project_snapshot', 'gs_scrum_snapshot', 'gs_scrum_history', 'gs_finance_snapshot',
  'gs_finance_history', 'gs_record', 'gs_export', 'gs_signup_queue', 'gs_search']);
const READ_ACTIONS = new Set(['list', 'board', 'get', 'summary', 'retro', 'status', 'lang']);  // gs_product board is a read too; gs_push lang only records a device's language
function isRead(kind, name, args, method) {
  if (kind === 'storage') return method === 'GET' || method === 'HEAD';
  if (READ_RPC.has(name)) return true;
  // My record (v5): reading and logging an export stay open, like the backup export.
  if (name === 'gs_my_record') {
    const a = args?.input?.action;
    return ['list', 'log', 'links', undefined].includes(a) || (a === 'seal' && !args?.input?.link);
  }
  // Composer (v6): parsing saves nothing.
  if (name === 'gs_capture') return args?.input?.action !== 'apply';
  if (name === 'gs_comments') return ['list', 'inbox', undefined].includes(args?.input?.action);
  // Reflections: reading and facts-only drafts (nothing is saved) stay open.
  if (name === 'gs_reflection') return ['list', undefined].includes(args?.input?.action) || (args?.input?.action === 'draft' && !args?.input?.ai);
  const action = args?.input?.action ?? args?.action;
  return ['gs_goals', 'gs_share_links', 'gs_recognition', 'gs_rewards', 'gs_perks', 'gs_push', 'gs_suggestions', 'gs_import', 'gs_launch'].includes(name) && READ_ACTIONS.has(action);
}

// Throws when the workspace's plan does not allow this call.
export function checkAccess(row, { kind, name = '', args = {}, method = 'POST' }) {
  if (!row) return;
  const ent = entitlement(row);
  if (ent.state === 'archived') {
    if (isRead(kind, name, args, method)) return;
    fail('프로젝트가 끝나 보관 중이에요. 읽기와 내보내기만 할 수 있어요.', 'PT402', 402);
  }
  if (ent.state === 'closed') {
    if (row.role === 'owner' && isRead(kind, name, args, method)) return;
    fail('보관 기간이 끝났어요. 워크스페이스 소유자만 백업을 받을 수 있어요.', 'PT410', 403);
  }
  if (ent.state === 'read_only') {
    if (isRead(kind, name, args, method)) return;
    fail(row.polar_subscription_id
      ? '구독이 끝나 읽기 전용이에요. 워크스페이스 소유자가 요금제를 다시 선택하면 기록할 수 있어요.'
      : '무료 체험이 끝나 읽기 전용이에요. 워크스페이스 소유자가 요금제를 선택하면 다시 기록할 수 있어요.', 'PT402', 402);
  }
  // Files already uploaded stay downloadable on every plan.
  const feature = kind === 'storage' && isRead(kind, name, args, method) ? null : featureOf(kind, name, args);
  if (feature && !ent.features.includes(feature)) fail(`${FEATURE_PLAN[feature]} 요금제부터 쓸 수 있는 기능이에요. 워크스페이스 소유자가 요금제를 바꿀 수 있어요.`, 'PT403', 403);
}

const seatsFor = (row) => Math.max(1, Number(row.member_count) || 0);
const subscribed = (row) => Boolean(row.polar_subscription_id) && ['active', 'trialing', 'past_due'].includes(row.subscription_status);

// ── Owner actions (gs_platform billing / checkout / portal) ──
export function billingInfo(env, row) {
  const ent = entitlement(row);
  return {
    configured: billingConfigured(env),
    access: ent.state,
    plan: ent.plan === 'trial' ? row.plan : ent.plan,
    interval: row.plan_interval || null,
    status: row.subscription_status || null,
    trial_ends_at: row.trial_ends_at,
    seats: row.seats || null,
    members: row.member_count,
    current_period_end: row.current_period_end || null,
    cancel_at_period_end: Boolean(row.cancel_at_period_end),
    subscribed: subscribed(row),
    archived_at: row.archived_at || null,
    archive_until: ent.archive_until || null,
    archive: { ...ARCHIVE_PLAN, available: { month: Boolean(productOf(env, 'archive', 'month')), year: Boolean(productOf(env, 'archive', 'year')) } },
    plans: Object.entries(PLANS).map(([id, p]) => ({ id, name: p.name, month: p.month, year: p.year, features: p.features,
      available: { month: Boolean(productOf(env, id, 'month')), year: Boolean(productOf(env, id, 'year')) } }))
  };
}

export async function createCheckout(env, row, user, { plan, interval, origin }) {
  if (!billingConfigured(env)) fail('아직 결제가 설정되지 않았어요.', '0A000');
  if (!(PLANS[plan] || (plan === 'archive' && row.archived_at)) || !['month', 'year'].includes(interval)) fail('요금제를 다시 선택해 주세요.', '22023');
  const product = productOf(env, plan, interval);
  if (!product) fail('이 요금제는 아직 판매하지 않아요.', '0A000');
  if (subscribed(row)) fail('이미 구독 중이에요. 결제 관리에서 요금제를 바꿀 수 있어요.', '55000');
  const back = `${origin}/app/#billing`;
  const checkout = await polar(env, 'POST', '/v1/checkouts/', {
    products: [product],
    seats: plan === 'archive' ? 1 : seatsFor(row),
    external_customer_id: row.id,
    customer_email: user.email,
    metadata: { workspace_id: row.id, plan, interval },
    success_url: back,
    return_url: back
  });
  if (!checkout?.url) fail('결제 페이지를 만들지 못했어요.', 'PT502', 502);
  return { url: checkout.url };
}

export async function customerPortal(env, row, { origin }) {
  if (!billingConfigured(env)) fail('아직 결제가 설정되지 않았어요.', '0A000');
  if (!row.polar_customer_id && !row.polar_subscription_id) fail('결제 내역이 없어요. 먼저 요금제를 선택해 주세요.', '55000');
  const session = await polar(env, 'POST', '/v1/customer-sessions/', { external_customer_id: row.id, return_url: `${origin}/app/#billing` });
  if (!session?.customer_portal_url) fail('결제 관리 페이지를 열지 못했어요.', 'PT502', 502);
  return { url: session.customer_portal_url };
}

// Keep the subscription's seat count equal to the active members (prorated).
export async function syncSeats(env, id) {
  if (!billingConfigured(env)) return;
  const row = await first(env.DB, 'SELECT * FROM workspaces WHERE id = ?', id);
  if (!row || row.storage !== 'do' || !subscribed(row) || row.plan === 'archive') return;
  const seats = seatsFor(row);
  if (seats === row.seats) return;
  await polar(env, 'PATCH', `/v1/subscriptions/${encodeURIComponent(row.polar_subscription_id)}`, { seats, proration_behavior: 'prorate' });
  await run(env.DB, 'UPDATE workspaces SET seats = ?, updated_at = ? WHERE id = ?', seats, nowIso(), id);
}

// ── Webhook: POST /billing/polar/webhook (Standard Webhooks signature) ──
const enc = new TextEncoder();
function b64decode(value) {
  try {
    return Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}
export async function verifyWebhook(secret, headers, body, now = Date.now() / 1000) {
  const id = headers.get('webhook-id');
  const ts = Number(headers.get('webhook-timestamp'));
  const signatures = headers.get('webhook-signature') || '';
  if (!secret || !id || !Number.isFinite(ts) || !signatures) return false;
  if (Math.abs(now - ts) > WEBHOOK_TOLERANCE) return false;
  // Same key handling as the Polar SDK: the secret as UTF-8, and base64-decoded (after an optional whsec_ prefix).
  const keys = [enc.encode(secret)];
  const decoded = b64decode(secret.startsWith('whsec_') ? secret.slice(6) : secret);
  if (decoded?.length) keys.push(decoded);
  const content = enc.encode(`${id}.${Math.floor(ts)}.${body}`);
  for (const raw of keys) {
    const key = await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    for (const part of signatures.split(' ')) {
      const [version, sig] = part.split(',', 2);
      const bytes = version === 'v1' && sig ? b64decode(sig) : null;
      if (bytes && await crypto.subtle.verify('HMAC', key, bytes, content)) return true;
    }
  }
  return false;
}

export async function handlePolarWebhook(request, env) {
  if (request.method !== 'POST') return json({ message: 'POST only' }, 405);
  const body = await request.text();
  if (!await verifyWebhook(env.POLAR_WEBHOOK_SECRET || '', request.headers, body)) return json({ message: 'invalid signature' }, 401);
  const event = parse(body, null);
  if (!event?.type) return json({ message: 'invalid payload' }, 400);
  const webhookId = request.headers.get('webhook-id');
  const fresh = await run(env.DB, 'INSERT OR IGNORE INTO billing_events (webhook_id, type, received_at) VALUES (?, ?, ?)', webhookId, event.type, nowIso());
  if (!fresh.meta?.changes) return json({ ok: true, duplicate: true });
  if (!event.type.startsWith('subscription.')) return json({ ok: true, ignored: true });
  try {
    const result = await applySubscription(env, event.data || {});
    await run(env.DB, 'UPDATE billing_events SET workspace_id = ? WHERE webhook_id = ?', result.workspace || null, webhookId);
    return json({ ok: true, ...result });
  } catch (error) {
    // Let Polar retry: forget the delivery so the retry is processed.
    await run(env.DB, 'DELETE FROM billing_events WHERE webhook_id = ?', webhookId);
    if (error instanceof RpcError) return json({ message: error.message }, 400);
    console.error('polar-webhook', error);
    return json({ message: 'failed' }, 500);
  }
}

async function applySubscription(env, sub) {
  const wsId = sub.metadata?.workspace_id || sub.customer?.external_id || '';
  const row = wsId && await first(env.DB, "SELECT * FROM workspaces WHERE id = ? AND storage = 'do'", String(wsId));
  if (!row) return { applied: false, reason: 'unknown workspace' };
  const changedAt = sub.modified_at || sub.created_at || nowIso();
  // Out-of-order delivery: an older state of the same subscription never overwrites a newer one.
  if (row.polar_subscription_id === sub.id && row.billing_updated_at && Date.parse(changedAt) < Date.parse(row.billing_updated_at)) return { workspace: row.id, applied: false, reason: 'stale' };
  // A different subscription only replaces a live one when it is live itself.
  const live = (s) => ['active', 'trialing', 'past_due'].includes(s);
  if (row.polar_subscription_id && row.polar_subscription_id !== sub.id && live(row.subscription_status) && !live(sub.status)) return { workspace: row.id, applied: false, reason: 'other subscription' };
  const mapped = planOfProduct(env, sub.product_id);
  if (!mapped) fail(`Unknown Polar product ${sub.product_id}`, '22023');
  await run(env.DB, `UPDATE workspaces SET plan = ?, plan_interval = ?, subscription_status = ?, polar_subscription_id = ?, polar_customer_id = ?,
    seats = ?, current_period_end = ?, cancel_at_period_end = ?, billing_updated_at = ?, updated_at = ? WHERE id = ?`,
    mapped.plan, mapped.interval, String(sub.status || ''), sub.id, sub.customer_id || null,
    sub.seats ?? null, sub.current_period_end || null, sub.cancel_at_period_end ? 1 : 0, changedAt, nowIso(), row.id);
  return { workspace: row.id, applied: true, plan: mapped.plan, status: sub.status };
}
