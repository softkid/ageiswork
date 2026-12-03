# Sysnal Pulse v5 — own your work: personal archive, proof of work, project end

Status: **all shipped** — V5-F1 and V5-F3 in v3.17.0, V5-F2 in v3.18.0, V5-F4 in v3.19.0, V5-F5 in v3.20.0. Input: a reference workspace's "personal archive"
announcement (personal record archive, filtered selection, PDF / Markdown / HTML / CSV export with
record IDs, usage rhythm, archive mode after the project). This document keeps what fits Pulse, turns
it into a global product feature, and drops what does not.

## Why it matters for Pulse

- **Members get something back.** Today Pulse mostly asks members to write (tasks, evidence,
  stand-ups). A personal archive pays them back: the same records become their own proof of work for
  a job, a scholarship, a visa portfolio or the next team. That is a reason to keep records accurate,
  which is the product's core problem.
- **Global target users** — student and bootcamp teams, hackathon teams (F8a), early startups,
  freelancers and contractors — change teams often. Jira / Linear / Asana keep work inside the
  company account; "take your verified work with you" is a clear differentiator.
- **Growth loop.** A shared, verified contribution page carries "Made with Sysnal Pulse" to recruiters
  and other teams (like the share page, but per person).
- **Lifecycle end.** Pulse now covers setup → weekly work → presentation → launch kit (F7, F8b). A
  project-end step (archive mode) closes the loop and gives a cheap way to keep finished workspaces.

## What we take, change or skip

| Reference idea | Pulse | Decision |
| --- | --- | --- |
| Personal archive (own + co-owned tasks, stand-ups, change history, allowed meeting notes) | **V5-F1 My record** | Take. Add decisions I owned (DRI), kudos and badges received, presentations / milestones I contributed to. |
| Filters: period, part, milestone, status, record type | V5-F1 | Take as is. |
| Select records, preview, export PDF / Markdown / HTML / CSV | V5-F1 | Take. English-first templates, Markdown that pastes cleanly into Notion / GitHub / dev blogs. |
| Record ID in the export to trace the original and its history | **V5-F2 verifiable export** | Change: add a content hash and an optional verification link, so a reader can check the record really existed in that workspace. |
| "Export allowed" meeting notes | **V5-F3 export policy** | Take and widen: per-workspace policy (what members may export) plus per-record "keep private". |
| Usage rhythm (daily / weekly / milestone end / project end) | **V5-F4 reflection prompts** | Change: prompts in the product (weekly personal retro, milestone-end "what I solved"), with an AI draft (plan `ai`) of a problem → action → result case built only from the member's records. |
| "Raw evidence, not the portfolio itself" | V5-F4 | Keep the principle: the AI case is a draft from records, every line links to a record, nothing invented. |
| Archive mode after the project | **V5-F5 project end** | Take and productize: owner ends a project → read-only archive; members keep reading and exporting their own records; an inexpensive Archive plan keeps it online. |
| Download for long-term storage | V5-F1, V5-F5 | Take: a member's full export (ZIP: HTML + Markdown + CSV + attachments they own) before the archive closes. |

Skip: class / cohort-specific rules, Korean-only copy, anything that exposes other members' private
records in someone's export.

## V5-F1 — My record (personal archive)

Screen **My record** (`/app/#myrecord`, every member; under Me).

- **Includes** (only what the member owns or shares):
  - tasks where they are assignee or co-owner, with status, due date, evidence, link and notes;
  - their daily scrum entries (morning goal / evening result);
  - key decisions where they are DRI or author, open issues they own;
  - change history of those records (`record_history`, who / when / field), the member's own changes
    in full, other people's changes as "edited by a teammate" unless the policy shows names;
  - meeting notes the policy allows (V5-F3);
  - kudos and badges received (`recognition`), milestones reached with their tasks.
- **Filters**: period, part, milestone, status, record type, text search; "only with evidence".
- **Selection**: check records or "select all filtered"; the count and the period are shown.
- **Preview** before export, same layout as the output.
- **Formats**:
  - **PDF**: print stylesheet (cover with name, workspace, period, counts; one section per type).
  - **Markdown**: one file, headings per milestone or month, record ID next to each item.
  - **HTML**: single self-contained file (inline CSS, no scripts), readable offline.
  - **CSV**: UTF-8 with BOM, one row per record (`id, type, title, status, part, milestone, due,
    done_at, evidence, link, url, hash`).
- **Language**: export labels follow the app language (EN / KO); content stays as written.
- RPC `gs_my_record` (`list` returns all of the member's items, filtered in the browser; `log` records
  each export; `policy` / `exports` for managers). v3.17.0 builds Markdown / HTML / CSV in the browser;
  PDF = browser print. V5-F2 moves hashing to the server so verification data stay consistent.

## V5-F2 — Verifiable export (proof of work)

- Each exported record carries `PR-<short id>` and a SHA-256 of its exported fields (title, status,
  dates, evidence, owners) at export time.
- Optional **verification link** (`/verify/<token>`): a public, read-only, expiring page (like share
  links, token stored as a hash) that lists the exported records with workspace name, the member's
  name, period, export time and hashes. A reader can paste a record ID to check it.
- The workspace owner can **endorse** an export (one click: "Confirmed by <owner>, <team>") — the
  page shows it. Owners can revoke links.
- Plan: verification pages on paid plans; plain exports on every plan (keeps members whole).
- Built (v3.18.0): `gs_my_record` `seal` returns `PR-` + 10 hex of SHA-256(`ref:<id>`) and a SHA-256 over
  `['pulse-record-1', id, kind, role, title, status, start, due, done_at, date, evidence, link]`, computed
  on the server; `link: true` stores a `verify_links` row (token hash, items with ref / hash / title /
  status / date, 180 days). `/verify/<token>` (and `/verify/w/<workspace>/<token>`) is noindex, takes
  `?q=` (reference or ≥ 12 hex of a hash). Managers `endorse` (or withdraw); the member or a manager
  `revoke`s. Links need a writable workspace (trial or any paid plan); sealed plain exports also work
  while read-only.

## V5-F3 — Export policy and privacy

- Workspace setting (owner / admin): what members may export — meeting notes (none / attended /
  all), other members' names in history (hide / show), finance (never), investor and launch-kit data
  (never), share of comments.
- Per record **"Keep private"** (author or manager): excluded from every export except the backup.
- Exports are logged (`exports`: member, time, count, formats, link id) and visible to admins.
- Removed members (inactive) can still export their own records for 30 days from a link sent to
  their e-mail (if the policy allows), then lose access.

## V5-F4 — Reflection prompts and AI case drafts

- **Weekly**: Friday card on Home "Your week in 3 lines" (what I finished, what I learned, what's
  blocked), saved as a personal note (`kind = 개인 회고`, private to the member by default).
- **Milestone end**: when a milestone is met, members who had tasks in it get "Save what you
  solved" with an AI draft (plan `ai`): Problem → Actions → Result, built only from their records
  and notes, each line linking to record IDs; edit and keep in My record.
- **Project end**: prompt everyone to export before archive mode (V5-F5).
- Pushes and e-mails use the device / app language (v3.16.0 rules).
- Built (v3.19.0): table `reflections` (private, one weekly per week and one case per milestone per
  member) instead of a record kind, so nothing reaches team screens; RPC `gs_reflection` (`list` with
  prompts, `draft` weekly / case — facts or `ai: true`, `save`, `remove`). AI actions must cite the
  member's record ids; lines without a real record are dropped; refs render as PR-… references. Push
  kind `reflection` when a milestone turns `met`. Reflections appear in My record as type
  "Reflections". The project-end prompt ships with V5-F5. Team backups do not include reflections.

## V5-F5 — Project end and archive mode

- Owner action **End project** (after the final milestone or any time): sets the workspace to
  `archived` — no new or edited records, no pushes, no AI; reads, My record exports and the full
  backup keep working (reuses the read-only path in `src/billing.js` `isRead`).
- Banner with the end date and "Export your record before <date>".
- **Archive plan** (Polar): a low monthly or one-time price keeps an archived workspace online for
  members; without it the workspace stays readable for 90 days, then only the owner's backup remains.
- **Reopen** by the owner (back to the previous plan).
- Built (v3.20.0): `workspaces.archived_at` (migration 0027, D1 registry; multi-tenant workspaces).
  `gs_platform` `end_project` (owner, types the workspace name) / `reopen`. Entitlement states
  `archived` (90 days, or while an `archive` subscription is live: reads and exports pass `isRead`,
  writes PT402) and `closed` (owner reads and backup only, others PT410). Archive plan = Polar product
  `POLAR_PRODUCTS.archive.{month,year}`, flat ($5 / $48), 1 seat, checkout only for an archived
  workspace with no live subscription; seat sync skips it. The due digest skips archived workspaces.
  Reopening does not restore a paid plan by itself. Banner: "Export your record before <date>".

## Rollout

| Phase | Scope | Notes |
| --- | --- | --- |
| V5-F1 | My record: filters, selection, preview, MD / HTML / CSV / PDF | Migration: `exports` log; no new record data |
| V5-F3 | Export policy, "keep private" | Must ship with or before F1 for meeting notes |
| V5-F2 | Record IDs + hashes, verification links, owner endorsement | Paid plans |
| V5-F4 | Weekly prompt, milestone-end AI case draft | AI on plan `ai` |
| V5-F5 | End project, archive mode, Archive plan | Polar product for Archive |

## Success measures

- Share of active members who export at least once per milestone.
- Evidence fill rate on finished tasks before / after F1 (members now benefit from evidence).
- Verification page views per export and sign-ups from them (growth loop).
- Archived workspaces kept on the Archive plan vs. deleted.

## Risks

- **Privacy**: an export could leak team-internal context → policy (F3), only own records, hide
  others' names by default, never finance / investor data.
- **Inflated claims**: AI case drafts invent impact → facts-only prompts, links to record IDs,
  placeholders instead of numbers.
- **Forgery**: edited exports → hashes and the verification page are the source of truth.
- **Cost**: verification pages are public reads → token-hashed, expiring, noindex, cached per token.
