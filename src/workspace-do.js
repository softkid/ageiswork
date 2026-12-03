// Workspace Durable Object (docs/PRD-pulse.md P2): one SQLite database per workspace.
// The Worker authenticates the user and forwards workspace API calls here; this object runs the
// same RPC / storage handlers as the original single-team Worker, with env.DB pointing at its own
// SQLite storage (src/sqlite-d1.js). env.PLATFORM_DB is the platform D1 (registry, accounts).
import { DurableObject } from 'cloudflare:workers';
import { SqliteD1 } from './sqlite-d1.js';
import { json, nowIso, uuid, all, first } from './lib.js';
import { handleRpc, handleStorage, rpcError } from './api.js';
import * as share from './rpc/share.js';
import * as launch from './rpc/launch.js';
import * as myrecord from './rpc/myrecord.js';
import * as push from './rpc/push.js';
import m0001 from '../migrations/0001_init.sql';
import m0002 from '../migrations/0002_v2_setup.sql';
import m0003 from '../migrations/0003_google_login.sql';
import m0004 from '../migrations/0004_ai_suggestions.sql';
import m0005 from '../migrations/0005_leads_dri.sql';
import m0006 from '../migrations/0006_preset.sql';
import m0007 from '../migrations/0007_runway.sql';
import m0008 from '../migrations/0008_goals.sql';
import m0009 from '../migrations/0009_share_links.sql';
import m0010 from '../migrations/0010_recognition.sql';
import m0011 from '../migrations/0011_rewards.sql';
import m0012 from '../migrations/0012_themes.sql';
import m0013 from '../migrations/0013_incentives.sql';
import m0014 from '../migrations/0014_push.sql';
import m0017 from '../migrations/0017_products.sql';
import m0018 from '../migrations/0018_presentations.sql';
import m0020 from '../migrations/0020_opportunity_tracks.sql';
import m0021 from '../migrations/0021_imports.sql';
import m0022 from '../migrations/0022_launch.sql';
import m0023 from '../migrations/0023_lang.sql';
import m0024 from '../migrations/0024_my_record.sql';
import m0025 from '../migrations/0025_verify.sql';
import m0026 from '../migrations/0026_reflections.sql';
import m0028 from '../migrations/0028_comments.sql';

// Workspace schema = the single-team migrations 0001–0014 (0015+ are platform-only, D1).
// Add new workspace migrations here as well as in migrations/ (they run in D1 for 'main').
export const WORKSPACE_MIGRATIONS = [
  ['0001_init.sql', m0001],
  ['0002_v2_setup.sql', m0002],
  ['0003_google_login.sql', m0003],
  ['0004_ai_suggestions.sql', m0004],
  ['0005_leads_dri.sql', m0005],
  ['0006_preset.sql', m0006],
  ['0007_runway.sql', m0007],
  ['0008_goals.sql', m0008],
  ['0009_share_links.sql', m0009],
  ['0010_recognition.sql', m0010],
  ['0011_rewards.sql', m0011],
  ['0012_themes.sql', m0012],
  ['0013_incentives.sql', m0013],
  ['0014_push.sql', m0014],
  ['0017_products.sql', m0017],
  ['0018_presentations.sql', m0018],
  ['0020_opportunity_tracks.sql', m0020],
  ['0021_imports.sql', m0021],
  ['0022_launch.sql', m0022],
  ['0023_lang.sql', m0023],
  ['0024_my_record.sql', m0024],
  ['0025_verify.sql', m0025],
  ['0026_reflections.sql', m0026],
  ['0028_comments.sql', m0028]
];

// Durable Object SQLite runs foreign keys on and rejects PRAGMA / explicit transactions.
// Comment-only lines are dropped too: exec() rejects a trailing segment without a statement.
const prepareSql = (sql) => sql.split('\n').filter((line) => !/^\s*(PRAGMA\b|--)/i.test(line)).join('\n')
  // Accounts live in the platform D1, so members.auth_user_id cannot reference a local table.
  .replace(/\s+REFERENCES auth_users\(id\) ON DELETE SET NULL/g, '')
  .trim();

export class WorkspaceDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.db = new SqliteD1(ctx.storage);
    ctx.blockConcurrencyWhile(async () => this.migrate());
  }

  migrate() {
    const sql = this.ctx.storage.sql;
    sql.exec('CREATE TABLE IF NOT EXISTS _pulse_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)');
    const done = new Set(sql.exec('SELECT name FROM _pulse_migrations').toArray().map((r) => r.name));
    for (const [name, text] of WORKSPACE_MIGRATIONS) {
      if (done.has(name)) continue;
      this.ctx.storage.transactionSync(() => {
        sql.exec(prepareSql(text));
        sql.exec('INSERT INTO _pulse_migrations (name, applied_at) VALUES (?, ?)', name, nowIso());
      });
    }
  }

  envFor(id) {
    return { ...this.env, DB: this.db, PLATFORM_DB: this.env.DB, WORKSPACE_ID: id, SHARE_PREFIX: `/share/w/${id}/`, OPTOUT_PREFIX: `/optout/w/${id}/`, VERIFY_PREFIX: `/verify/w/${id}/` };
  }

  // Internal requests only (the Worker is the sole caller): x-pulse-workspace = workspace id,
  // x-pulse-user = the verified auth user (JSON).
  async fetch(request) {
    const url = new URL(request.url);
    const id = request.headers.get('x-pulse-workspace') || '';
    const env = this.envFor(id);
    const user = JSON.parse(request.headers.get('x-pulse-user') || 'null');
    const path = url.pathname;
    const executionCtx = { waitUntil: (p) => this.ctx.waitUntil(p) };
    if (path.startsWith('/rest/v1/rpc/')) return handleRpc(request, env, path.slice('/rest/v1/rpc/'.length), executionCtx, user);
    if (path.startsWith('/storage/v1/')) return handleStorage(request, env, path.slice('/storage/v1/'.length), user);
    if (path.startsWith('/share/w/')) return share.handleShare(request, env, path.split('/').pop());
    if (path.startsWith('/optout/w/')) return launch.handleOptout(request, env, path.split('/').pop());
    if (path.startsWith('/verify/w/')) return myrecord.handleVerify(request, env, path.split('/').pop());
    if (path === '/_init') return this.init(await request.json(), env);
    if (path === '/_stats') return json(await this.stats());
    if (path === '/_digest') {
      const { day, tomorrow } = await request.json();
      return json(await push.sendDueDigest(env, day, tomorrow));
    }
    if (path === '/_checkin') return json(await push.sendCheckinReminders(env));
    return json({ message: 'not found' }, 404);
  }

  // New workspace: owner seat + names. The setup wizard (gs_workspace_setup) fills in the rest.
  async init({ user, name, owner_name }, env) {
    try {
      const existing = await first(this.db, "SELECT id FROM members WHERE access_role = 'owner'");
      if (existing) return json({ ok: true, existing: true });
      const now = nowIso();
      await this.db.batch([
        this.db.prepare(`INSERT INTO members (id, auth_user_id, email, name, access_role, active, created_at, updated_at)
          VALUES (?,?,?,?, 'owner', 1, ?, ?)`).bind(uuid(), user.id, user.email, owner_name || user.email.split('@')[0], now, now),
        this.db.prepare("UPDATE workspace SET title = ?, brand = ?, theme = 'business', updated_at = ? WHERE id = 'main'").bind(name, name, now),
        this.db.prepare('DELETE FROM parts')
      ]);
      return json({ ok: true });
    } catch (error) {
      return rpcError(error);
    }
  }

  // Registry mirror: workspace names, counts and the member list (for routing users).
  async stats() {
    const ws = await first(this.db, "SELECT title, brand, preset, setup_at FROM workspace WHERE id = 'main'");
    const members = await all(this.db, 'SELECT id, auth_user_id, email, name, access_role, active FROM members');
    const records = await first(this.db, 'SELECT COUNT(*) AS n FROM records WHERE deleted_at IS NULL');
    const milestones = await first(this.db, 'SELECT COUNT(*) AS n FROM milestones');
    return { workspace: ws, members, records: records.n, milestones: milestones.n };
  }
}
