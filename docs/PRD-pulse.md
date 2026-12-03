# Sysnal Pulse — productization PRD

Product: **Sysnal Pulse** at `pulse.sysnal.com`. The single-team workspace becomes a self-serve
multi-tenant product: marketing site, self-serve workspaces with a 14-day trial, an integrated
admin console, then Polar billing.

| Phase | Scope | Status |
| --- | --- | --- |
| P1 | Branded landing page (EN default, KO toggle) at `/`; app moves to `/app/` | Done (v3.6.0) |
| P2 | Multi-tenancy (one Durable Object SQLite DB per workspace), self-serve workspace creation, integrated admin console | Done (v3.7.0) |
| P3 | Polar billing: trial → per-member subscription, webhooks, entitlements, read-only after trial | Planned |
| P4 | App UI in English | Planned |

## P1 — Landing page

- `public/index.html`, `landing.css`, `landing.js`. No inline scripts (CSP `script-src 'self'`).
- Language: `?lang=` → saved choice (`localStorage pulse.lang`) → browser language (`ko*` → Korean).
- Old app links (`/#home`, `/#access_token=…`, notifications sent before the move) forward to
  `/app/` with the hash; landing anchors (`#features`, `#pricing`, …) stay.
- CTAs: "Start free trial" → `/app/#signup` (opens the sign-up form), "Sign in" → `/app/`.
- Claims on the page must stay true (security section lists only what the code does).

## P2 — Multi-tenancy

### Storage

| Database | Holds |
| --- | --- |
| D1 `DB` (platform) | `auth_users` / tokens / throttling, `workspaces` registry, `workspace_users` (membership mirror), and the original team's data as workspace **`main`** (`storage = 'legacy'`) |
| Durable Object `WorkspaceDO` (SQLite), one per workspace | The whole workspace schema (migrations 0001–0014) — members, records, finance, rewards, push subscriptions, share links… |

- `src/workspace-do.js` runs the workspace migrations on first use (`_pulse_migrations`) and serves
  the same handlers as before (`src/api.js`) with `env.DB` = its own SQLite through a D1-compatible
  facade (`src/sqlite-d1.js`; `batch()` = one transaction). `env.PLATFORM_DB` = platform D1.
- New workspace schema changes: add the SQL file to `migrations/` **and** to
  `WORKSPACE_MIGRATIONS` in `src/workspace-do.js`. Platform-only migrations (0015+) are D1 only.
- R2 receipts stay in one bucket; access is checked against the workspace's own receipt rows.

### Routing (`src/platform.js`)

1. The Worker verifies the JWT (`auth_users` in D1).
2. `x-workspace` header (sent by the app) selects the workspace. It must be in the user's
   membership (`workspace_users`: by user id, or by confirmed e-mail for an invited seat), else `PT404`.
   A suspended workspace answers `PT423`.
3. No membership and no header → the original team (`main`, legacy flow: owner bootstrap / approval queue).
4. Legacy → handled in the Worker against D1; otherwise forwarded to the workspace Durable Object with
   the verified user (`x-pulse-user`, set only by the Worker).
5. After directory / setup / settings changes, and at most every 15 minutes otherwise, the registry
   mirror is refreshed (name, brand, preset, owner, member / record / milestone counts, members).

### Tenancy mode (`TENANCY` var)

- `multi` (production): new accounts create their own workspace; they never land in the original
  team's approval queue (`auth_users.signup_workspace` is null) and cannot claim it unless `OWNER_EMAIL` names them.
- unset / `single`: the original one-team behaviour (used by `tests/e2e.mjs`).

### Self-serve workspace

- `gs_platform {action:'me'}` → workspaces, `admin`, `tenancy`.
- `gs_platform {action:'create', name, owner_name}` (confirmed e-mail; max 5 per account) → registry row
  (`plan 'trial'`, `trial_ends_at` = +14 days), Durable Object initialised with the owner seat;
  the app then shows the existing setup wizard.
- Teammates are invited by e-mail (setup wizard / team settings). Workspaces in their own database
  have no open approval queue.
- Share links from a workspace: `/share/w/<workspace>/<token>`.
- The morning push digest cron fans out to every active workspace.

### Integrated admin console

- Accounts listed in the `PLATFORM_ADMINS` secret (comma-separated e-mails, confirmed) see
  "Pulse 관리자 콘솔" (workspace switcher, or `/app/#platform`).
- Totals: workspaces, active in 7 days, trials, paid, active members, accounts (+7 days).
- Per workspace: project / team name, preset, PM (owner name + e-mail), members, records, milestones,
  plan / trial days left, created, last activity, status; member list on demand; suspend / resume.
- The console reads only the registry (no workspace content).

## P3 — Billing with Polar (plan)

- Polar is the merchant of record (global VAT / sales tax). **Check Polar payout support for the
  seller's country before launch** (Polar pays out through Stripe Connect).
- Products: Team / Growth / Scale, monthly + annual, per active member (seats).
- Flow: trial (all features, no card) → "Upgrade" in the app → Polar checkout (workspace id in
  metadata) → webhook (`subscription.created/updated/canceled`, signature verified) → registry
  `plan`, `seats`, `polar_subscription_id`.
- Trial end without a plan: workspace becomes read-only (exports allowed); nothing is deleted.
- Seat count follows active members; plan features gate screens (rewards / perks / vesting on Scale).
- Needs privacy policy and terms pages before taking payments.
