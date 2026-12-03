// Sysnal Pulse platform layer (docs/PRD-pulse.md P2): workspace registry in D1, routing of
// workspace API calls to the right database, self-serve workspace creation and the
// integrated admin console (gs_platform).
//
// Workspaces:
//   'main'  — the original single-team data in D1 (storage 'legacy'), handled in the Worker.
//   <uuid>  — one Durable Object (SQLite) per workspace (storage 'do'), src/workspace-do.js.
import { json, nowIso, uuid, all, first, run, fail, denied, text, RpcError } from './lib.js';
import { entitlement, billingInfo, createCheckout, customerPortal, syncSeats, PLANS } from './billing.js';

export const LEGACY = 'main';
export const TRIAL_DAYS = 14;
const MAX_OWNED = 5;                 // workspaces one account may create
const ACTIVE_TOUCH_MS = 15 * 60e3;   // refresh registry stats at most every 15 minutes per workspace
// RPCs after which the registry mirror (names, members, counts) is refreshed right away.
const SYNC_AFTER = new Set(['gs_workspace_setup', 'gs_save_directory', 'gs_signup_decide', 'gs_save_settings', 'gs_milestone_save']);

export const multiTenant = (env) => env.TENANCY === 'multi';
const emailOf = (user) => String(user?.email || '').toLowerCase();
export const isPlatformAdmin = (env, user) => {
  if (!user?.email_confirmed_at) return false;
  const list = String(env.PLATFORM_ADMINS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return list.includes(emailOf(user));
};

const stubOf = (env, id) => env.WORKSPACES.get(env.WORKSPACES.idFromName(id));

// Internal call into a workspace Durable Object.
export function callWorkspace(env, id, path, { user = null, method = 'POST', body = null, headers = {} } = {}) {
  const h = new Headers(headers);
  h.set('x-pulse-workspace', id);
  h.set('x-pulse-user', JSON.stringify(user));
  return stubOf(env, id).fetch(new Request('https://workspace.internal' + path, { method, headers: h, body }));
}

// ── Registry mirror ──
async function legacyStats(env) {
  const ws = await first(env.DB, "SELECT title, brand, preset, setup_at FROM workspace WHERE id = 'main'");
  const members = await all(env.DB, 'SELECT id, auth_user_id, email, name, access_role, active FROM members');
  const records = await first(env.DB, 'SELECT COUNT(*) AS n FROM records WHERE deleted_at IS NULL');
  const milestones = await first(env.DB, 'SELECT COUNT(*) AS n FROM milestones');
  return { workspace: ws, members, records: records.n, milestones: milestones.n };
}

export async function refreshWorkspace(env, row) {
  const stats = row.storage === 'legacy'
    ? await legacyStats(env)
    : await (await callWorkspace(env, row.id, '/_stats', { method: 'GET' })).json();
  const now = nowIso();
  const owner = stats.members.find((m) => m.access_role === 'owner');
  const active = stats.members.filter((m) => m.active);
  const statements = [
    env.DB.prepare(`UPDATE workspaces SET name = ?, brand = ?, preset = ?, setup_at = ?, member_count = ?, record_count = ?, milestone_count = ?,
      owner_user_id = COALESCE(?, owner_user_id), owner_email = CASE WHEN ? <> '' THEN ? ELSE owner_email END, owner_name = COALESCE(?, owner_name), updated_at = ? WHERE id = ?`)
      .bind(stats.workspace?.title || '', stats.workspace?.brand || '', stats.workspace?.preset || '', stats.workspace?.setup_at || null,
        active.length, stats.records || 0, stats.milestones || 0,
        owner?.auth_user_id || null, owner?.email || '', (owner?.email || '').toLowerCase(), owner?.name || null, now, row.id),
    env.DB.prepare('DELETE FROM workspace_users WHERE workspace_id = ?').bind(row.id),
    ...stats.members.map((m) => env.DB.prepare('INSERT INTO workspace_users (workspace_id, member_id, user_id, email, role, active) VALUES (?,?,?,?,?,?)')
      .bind(row.id, m.id, m.auth_user_id || null, String(m.email || '').toLowerCase(), m.access_role, m.active ? 1 : 0))
  ];
  await env.DB.batch(statements);
}

// The original team becomes registry row 'main' once it has a signed-up owner.
export async function ensureLegacy(env) {
  if (await first(env.DB, 'SELECT id FROM workspaces WHERE id = ?', LEGACY)) return;
  const owner = await first(env.DB, "SELECT id FROM members WHERE access_role = 'owner' AND auth_user_id IS NOT NULL");
  if (!owner) return;
  const now = nowIso();
  await run(env.DB, "INSERT OR IGNORE INTO workspaces (id, storage, plan, created_at, updated_at, last_active_at) VALUES (?, 'legacy', 'legacy', ?, ?, ?)", LEGACY, now, now, now);
  await refreshWorkspace(env, { id: LEGACY, storage: 'legacy' });
}

const workspaceJson = (w) => {
  const ent = entitlement(w);
  return {
    id: w.id, name: w.name || w.brand || '새 워크스페이스', brand: w.brand, role: w.role, status: w.status,
    plan: ent.plan, access: ent.state, features: ent.features, trial_ends_at: w.trial_ends_at, storage: w.storage, setup: Boolean(w.setup_at),
    archived_at: w.archived_at || null, archive_until: ent.archive_until || null
  };
};

export async function workspacesFor(env, user) {
  if (!user) return [];
  const email = user.email_confirmed_at ? emailOf(user) : '\u0000';
  return all(env.DB, `SELECT w.*, wu.role FROM workspace_users wu JOIN workspaces w ON w.id = wu.workspace_id
    WHERE wu.active = 1 AND (wu.user_id = ? OR (wu.user_id IS NULL AND wu.email = ?))
    GROUP BY w.id ORDER BY w.created_at`, user.id, email);
}

// Which database serves this request. Returns { id, storage } or throws.
export async function resolveWorkspace(env, user, requested) {
  if (!user) denied('로그인이 필요해요.');
  const mine = await workspacesFor(env, user);
  let row = requested ? mine.find((w) => w.id === requested) : mine[0];
  if (!row) {
    // No membership yet: the original team keeps its sign-up / approval flow.
    if (!requested || requested === LEGACY) return { id: LEGACY, storage: 'legacy', row: null };
    fail('이 워크스페이스에 접근할 수 없어요. 워크스페이스를 다시 선택해 주세요.', 'PT404', 403);
  }
  if (row.status === 'suspended') fail('이 워크스페이스는 일시 중지되었어요. Sysnal Pulse 관리자에게 문의해 주세요.', 'PT423', 403);
  return { id: row.id, storage: row.storage, row };
}

// After a workspace call: refresh the mirror right away for directory / setup changes,
// otherwise at most every 15 minutes (also marks the workspace as recently active).
export function afterCall(env, executionCtx, target, name, ok) {
  if (!target.row) return;
  const stale = !target.row.last_active_at || Date.now() - Date.parse(target.row.last_active_at) > ACTIVE_TOUCH_MS;
  if (!(ok && SYNC_AFTER.has(name)) && !stale) return;
  const job = (async () => {
    await run(env.DB, 'UPDATE workspaces SET last_active_at = ? WHERE id = ?', nowIso(), target.id);
    await refreshWorkspace(env, target.row);
    await syncSeats(env, target.id);
  })().catch((error) => console.error('registry-sync', error));
  executionCtx?.waitUntil?.(job);
}

// ── gs_platform: account-level RPC (no workspace context) ──
export async function gs_platform(env, user, args = {}, origin = '') {
  if (!user) denied('로그인이 필요해요.');
  const action = args.action || 'me';
  const admin = isPlatformAdmin(env, user);

  if (action === 'me') {
    await ensureLegacy(env);
    const mine = await workspacesFor(env, user);
    return { workspaces: mine.map(workspaceJson), admin, tenancy: multiTenant(env) ? 'multi' : 'single', email: user.email, trial_days: TRIAL_DAYS };
  }

  if (action === 'create') {
    if (!user.email_confirmed_at) fail('이메일 인증을 마친 뒤 워크스페이스를 만들 수 있어요.', '55000');
    const name = text(args.name, 60, { required: true, label: '워크스페이스 이름' });
    const ownerName = text(args.owner_name, 80, { required: true, label: '내 이름' });
    const owned = await first(env.DB, "SELECT COUNT(*) AS n FROM workspaces WHERE owner_user_id = ? AND storage = 'do'", user.id);
    if (owned.n >= MAX_OWNED) fail(`한 계정으로 워크스페이스를 ${MAX_OWNED}개까지 만들 수 있어요.`, '53400');
    const id = uuid();
    const now = nowIso();
    const trialEnds = new Date(Date.now() + TRIAL_DAYS * 864e5).toISOString();
    await run(env.DB, `INSERT INTO workspaces (id, storage, name, brand, owner_user_id, owner_email, owner_name, plan, trial_ends_at, created_at, updated_at, last_active_at)
      VALUES (?, 'do', ?, ?, ?, ?, ?, 'trial', ?, ?, ?, ?)`, id, name, name, user.id, emailOf(user), ownerName, trialEnds, now, now, now);
    const res = await callWorkspace(env, id, '/_init', { user, body: JSON.stringify({ user: { id: user.id, email: emailOf(user) }, name, owner_name: ownerName }) });
    if (!res.ok) {
      await run(env.DB, 'DELETE FROM workspaces WHERE id = ?', id);
      fail('워크스페이스를 만들지 못했어요. 잠시 후 다시 시도해 주세요.', 'XX000', 500);
    }
    await refreshWorkspace(env, { id, storage: 'do' });
    const row = (await workspacesFor(env, user)).find((w) => w.id === id);
    return workspaceJson(row);
  }

  // ── Billing (workspace owner) ──
  if (['billing', 'checkout', 'portal', 'end_project', 'reopen'].includes(action)) {
    const ws = (await workspacesFor(env, user)).find((w) => w.id === String(args.id || ''));
    if (!ws || ws.storage !== 'do') fail('워크스페이스를 찾을 수 없어요.', 'P0002', 404);
    if (ws.role !== 'owner') denied('워크스페이스 소유자만 요금제를 관리할 수 있어요.');
    const base = env.PUBLIC_URL || origin;
    if (action === 'billing') return billingInfo(env, ws);
    // v5 F5: end the project (archive mode) or reopen it.
    if (action === 'end_project') {
      if (ws.archived_at) fail('이미 끝난 프로젝트예요.', '55000');
      if (args.confirm !== (ws.name || ws.brand)) fail('확인을 위해 워크스페이스 이름을 정확히 입력해 주세요.', '22023');
      await run(env.DB, 'UPDATE workspaces SET archived_at = ?, archived_by = ?, updated_at = ? WHERE id = ?', nowIso(), user.id, nowIso(), ws.id);
      return billingInfo(env, { ...ws, archived_at: nowIso() });
    }
    if (action === 'reopen') {
      if (!ws.archived_at) fail('끝난 프로젝트가 아니에요.', '55000');
      await run(env.DB, 'UPDATE workspaces SET archived_at = NULL, archived_by = NULL, updated_at = ? WHERE id = ?', nowIso(), ws.id);
      return billingInfo(env, { ...ws, archived_at: null });
    }
    if (action === 'checkout') return createCheckout(env, ws, user, { plan: args.plan, interval: args.interval, origin: base });
    return customerPortal(env, ws, { origin: base });
  }

  // ── Integrated admin console (PLATFORM_ADMINS only) ──
  if (!admin) denied('Sysnal Pulse 관리자만 볼 수 있어요.');

  if (action === 'admin_list') {
    await ensureLegacy(env);
    const rows = await all(env.DB, 'SELECT * FROM workspaces ORDER BY created_at DESC');
    const accounts = await first(env.DB, 'SELECT COUNT(*) AS n, SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS recent FROM auth_users', new Date(Date.now() - 7 * 864e5).toISOString());
    const now = Date.now();
    const list = rows.map((w) => ({
      id: w.id, storage: w.storage, name: w.name, brand: w.brand, preset: w.preset,
      owner_email: w.owner_email, owner_name: w.owner_name, status: w.status, plan: w.plan, trial_ends_at: w.trial_ends_at,
      access: entitlement(w).state, interval: w.plan_interval, subscription_status: w.subscription_status, seats: w.seats,
      current_period_end: w.current_period_end, cancel_at_period_end: Boolean(w.cancel_at_period_end),
      trial_days_left: w.trial_ends_at ? Math.ceil((Date.parse(w.trial_ends_at) - now) / 864e5) : null,
      members: w.member_count, records: w.record_count, milestones: w.milestone_count, setup: Boolean(w.setup_at),
      created_at: w.created_at, last_active_at: w.last_active_at
    }));
    const weekAgo = now - 7 * 864e5;
    return {
      totals: {
        workspaces: list.length,
        active_7d: list.filter((w) => w.last_active_at && Date.parse(w.last_active_at) >= weekAgo).length,
        trials: list.filter((w) => w.access === 'trial').length,
        paid: list.filter((w) => ['active', 'past_due'].includes(w.access) && PLANS[w.plan]).length,
        read_only: list.filter((w) => w.access === 'read_only').length,
        mrr: Math.round(list.filter((w) => ['active', 'past_due'].includes(w.access) && PLANS[w.plan])
          .reduce((s, w) => s + PLANS[w.plan][w.interval === 'year' ? 'year' : 'month'] * (w.seats || w.members || 1), 0)),
        members: list.reduce((s, w) => s + (w.members || 0), 0),
        accounts: accounts.n || 0,
        accounts_7d: accounts.recent || 0
      },
      workspaces: list
    };
  }

  const row = await first(env.DB, 'SELECT * FROM workspaces WHERE id = ?', String(args.id || ''));
  if (!row) fail('워크스페이스를 찾을 수 없어요.', 'P0002', 404);

  if (action === 'admin_detail') {
    await refreshWorkspace(env, row);
    const people = await all(env.DB, 'SELECT member_id, user_id, email, role, active FROM workspace_users WHERE workspace_id = ? ORDER BY role, email', row.id);
    return { id: row.id, members: people.map((p) => ({ email: p.email, role: p.role, active: Boolean(p.active), joined: Boolean(p.user_id) })) };
  }

  // Sales / support: extend a trial, or end it now (end: true) (days from today or from the current end, whichever is later).
  if (action === 'admin_trial') {
    if (row.storage !== 'do') fail('기존 팀은 체험 기간이 없어요.', '22023');
    if (args.end === true) {
      const now = nowIso();
      await run(env.DB, 'UPDATE workspaces SET trial_ends_at = ?, updated_at = ? WHERE id = ?', now, now, row.id);
      return { id: row.id, trial_ends_at: now };
    }
    const days = Number(args.days);
    if (!Number.isInteger(days) || days < 1 || days > 90) fail('연장 일수는 1~90일로 입력해 주세요.', '22023');
    if (row.storage !== 'do') fail('기존 팀은 체험 기간이 없어요.', '22023');
    const from = Math.max(Date.now(), Date.parse(row.trial_ends_at || '') || 0);
    const until = new Date(from + days * 864e5).toISOString();
    await run(env.DB, 'UPDATE workspaces SET trial_ends_at = ?, updated_at = ? WHERE id = ?', until, nowIso(), row.id);
    return { id: row.id, trial_ends_at: until };
  }

  if (action === 'admin_status') {
    const status = args.status === 'suspended' ? 'suspended' : 'active';
    await run(env.DB, 'UPDATE workspaces SET status = ?, updated_at = ? WHERE id = ?', status, nowIso(), row.id);
    return { id: row.id, status };
  }

  fail('알 수 없는 요청이에요.', '22023');
}

export const platformError = (error) => {
  if (error instanceof RpcError) return json({ code: error.code, message: error.message, details: null, hint: null }, error.status);
  console.error(error);
  return json({ code: 'XX000', message: '서버에서 요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.', details: null, hint: null }, 500);
};
