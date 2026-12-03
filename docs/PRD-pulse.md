# Sysnal Pulse — productization PRD

Product: **Sysnal Pulse** at `pulse.sysnal.com`. The single-team workspace becomes a self-serve
multi-tenant product: marketing site, self-serve workspaces with a 14-day trial, an integrated
admin console, then Polar billing.

| Phase | Scope | Status |
| --- | --- | --- |
| P1 | Branded landing page (EN default, KO toggle) at `/`; app moves to `/app/` | Done (v3.6.0) |
| P2 | Multi-tenancy (one Durable Object SQLite DB per workspace), self-serve workspace creation, integrated admin console | Done (v3.7.0) |
| P3 | Polar billing: trial → per-member subscription, webhooks, entitlements, read-only after trial | Done (v3.8.0) |
| P4 | App UI in English (default outside Korea), KO toggle | Done (v3.13.0) |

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

## P3 — Billing with Polar

Polar is the merchant of record (global VAT / sales tax) and pays out to Korean sellers.
Privacy policy and terms
pages are needed before taking payments.

### Plans

| Plan | Annual / monthly (per member / month) | Features |
| --- | --- | --- |
| Team | $6 / $8 | Core work tracking (tasks, standups, boards, roadmap, meetings, kudos, push) |
| Growth | $12 / $15 | + `finance` (spend approvals, receipts, runway), `investor` (share links), `ai` |
| Scale | $18 / $22 | + `rewards` (contribution rewards), `perks` (perks, bonus tiers, vesting) |

- Trial (14 days, no card): every feature. The original team (`main`, legacy): every feature, no billing.
- Paid access: subscription `active` / `trialing` / `past_due`, or `canceled` until `current_period_end`.
- Otherwise **read-only**: reads and export work; every write (RPC or upload) fails with `PT402`.
  Nothing is deleted. A feature outside the plan fails with `PT403`. Enforced in the Worker
  (`checkAccess` in `src/billing.js`) before the request reaches the workspace; the app hides the
  same screens (`web/src/44-billing.js`).

### Flow

1. Owner opens **요금제·결제** (`/app/#billing`) → `gs_platform {action:'checkout', id, plan, interval}`
   → `POST /v1/checkouts/` with the product, `seats` = active members, `external_customer_id` =
   workspace id and `metadata.workspace_id` → redirect to Polar.
2. Polar → `POST /billing/polar/webhook` (Standard Webhooks signature, 5-minute timestamp window,
   `webhook-id` stored in `billing_events` for replay protection). `subscription.*` events update the
   registry row: `plan`, `plan_interval`, `subscription_status`, `seats`, `current_period_end`,
   `cancel_at_period_end`. Out-of-order events are ignored by `modified_at`.
3. Seats follow active members: after a workspace call changes the member count, the Worker
   `PATCH`es the subscription seats with proration.
4. Plan changes, payment method, invoices and cancellation: **결제 관리** →
   `gs_platform {action:'portal'}` → Polar customer portal.

### Admin console

Totals add paid, read-only and MRR (USD, from list prices × seats). Each row shows plan, interval,
seats, renewal / cancel date; trials can be extended by 14 days or ended now (`admin_trial`).

### Configuration

| Name | Kind | Value |
| --- | --- | --- |
| `POLAR_SERVER` | var | `sandbox` (default) or `production` |
| `POLAR_PRODUCTS` | var | JSON `{"team":{"month":"<product id>","year":"…"},"growth":{…},"scale":{…}}` (seat-based prices) |
| `POLAR_ACCESS_TOKEN` | secret | Organization access token (checkouts, subscriptions, customer sessions) |
| `POLAR_WEBHOOK_SECRET` | secret | Webhook signing secret; endpoint `https://pulse.sysnal.com/billing/polar/webhook` |

## P4 — English app UI

Global first: the app opens in English unless the browser prefers Korean. Same rule and storage as
the landing page: `?lang=` → `localStorage pulse.lang` → browser language (`ko*` → Korean). The
switch is in the Me tab and on the sign-in card (reloads the page).

- **Source stays Korean; English is a dictionary.** `scripts/i18n-extract.mjs` lexes `web/src`,
  `src` and the app shell and writes every Korean UI string to `i18n/keys.json` — one key per text
  node or attribute (`placeholder`, `title`, `aria-label`, `alt`), each `${…}` as `{0}`, `{1}`, ….
  `scripts/i18n-filter.mjs` drops SQL and AI prompt text. `i18n/en.json` holds the English;
  `npm run i18n` regenerates `web/src/02-i18n-en.js`. **CI (`npm run check:i18n`) fails when a UI
  string has no English**, so new Korean strings need an `en.json` entry in the same change.
- **Runtime** (`web/src/02-i18n.js`): a MutationObserver translates rendered text and attributes,
  plus `confirm` / `alert` / `prompt`. Lookup: exact key → `{n}` keys compiled to regexes (most
  specific first; a result that still contains Korean is rejected, and a slot may stay Korean only
  when it is a member / part / team name) → `A · B` piece by piece → number + unit (`3건`, `₩`).
  Text split across elements (`가용액 <strong>…</strong> · 이월`) is matched as one sentence with the
  elements kept in their slots. User content is never translated: form fields, `[data-raw]`,
  record titles / notes.
- **Data defaults**: in English, preset parts / milestones, part templates and evidence snippets
  start in English (`web/src/89-i18n-data.js`); the startup preset says "Squad".
  `changelog.json` entries carry an `en` copy.
- **Server**: the client sends `x-pulse-lang`; `ctx.lang` makes `ask()` tell the model to answer in
  English (a feature's explicit output language, e.g. application drafts, wins) and the
  presentation facts draft is written in English. The permanent-delete confirmation accepts
  `DELETE` as well as `영구 삭제`.
- **Push notifications** (v3.16.0, `0023_lang.sql`): each device subscription keeps the language
  its app runs in (`push_subscriptions.lang`, set on subscribe and re-synced once after the language
  changes via `gs_push lang`). Server messages are written as `L(ko, en)` (`src/push.js`) and each
  device gets its own language: assignment, collaboration ask, decision to confirm, spending and
  perk approvals, kudos, product stage / AI feedback, presentations, test push and the morning
  due digest. The service worker's fallback title follows the browser language.
- **E-mails**: sign-up confirmation and password reset follow the app language of the request
  (`x-pulse-lang`, sent with every call including auth). Launch-kit e-mails use the draft's language.
- **Public pages**: an investor-update share page keeps the language it was published in
  (`share_links.lang`): `<html lang>`, the "shared" line and the footer. Expired-link and opt-out
  pages are bilingual.
- **Not yet in English**: server-made record text such as the "방향 유지: …" decision a closed
  product topic writes.
- **Checking**: an EN-mode Playwright crawl of every screen (single and multi-tenant, setup coach,
  admin console) listed zero Korean text nodes left.

