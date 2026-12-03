# Sysnal Pulse v6 — simple by default: one box, AI does the filing

Status: **draft for review**. Prototype: `docs/design/v6-prototype.html` (open with `?s=today`,
`work`, `board`, `inbox`, `goals`, `mobile`; add `&dark` for dark mode).

## Problem

Pulse already does most of the record-keeping with AI (meeting follow-ups, check-in carry-over,
smart quick add, reflections, my record). The interface hides that and asks people to fill forms:

- **29 screens in the side menu** (`01 / PULSE … 06 / ADMIN`). Every feature added one more line.
- **Six screens show the same records** (weekly overview, boards by part, work by member, open
  issues, collaboration check, compare with last week).
- **Every screen is the same console page**: big title, one-line description, white boxes, a modal
  form with up to a dozen fields. Writing something down feels like filing a report.
- **Check-ins, quick add and status changes are separate places**, so "what did I do today" is
  three actions in three spots.
- **The look depends on a template** (six token sets). New workspaces default to `rose` (the old
  dark design, migration 0012), so most teams never saw a new look at all.

Goal: a member records a day in **one sentence**, and a manager understands the team in **one
glance** — without learning a menu.

## Principles

1. **One box.** A single composer on Today (and in every record) takes free text or voice. AI turns
   it into record changes; the person confirms with one tap. No form unless they ask for one.
2. **Show less.** Each screen has one job. No hero titles, no descriptions under titles, no empty
   panels. Counts and charts only where a decision depends on them.
3. **Status is a shape, not a word.** A ring (empty, half, full, dashed, red) replaces status chips.
   Click the ring to move it forward.
4. **Same data, one place.** All records live in Work, with saved views instead of separate screens.
5. **Edit beside, not on top.** Opening a record slides a side panel in (a bottom sheet on phones).
   The list stays visible. No modal dialogs except confirmations.
6. **One design.** Light, dark or follow the system, plus an accent colour. The six templates go.

## Information architecture

| New | Holds (old screens) |
| --- | --- |
| **Today** | Home · my tasks, quick add, morning / afternoon check-in, AI suggestions, reflection prompt, Pulse (as one line for managers) |
| **Inbox** | Notifications, approvals (decisions, expenses), collaboration requests, mentions, kudos received, milestone reached |
| **Work** | Weekly overview, boards by part, work by member, open issues, collaboration check, compare with last week, next week's priorities, decisions — as saved views with list / board / timeline |
| **Records** | Meeting notes, daily scrum history, my record (export, verification links), reflections, archive (보관함), unified search |
| **Goals & launch** (Project) | Milestones, product & market feedback, runway, presentations, launch kit, investor updates, hackathons & opportunities |
| **Team** (Project) | Members & parts, kudos & badges, rewards, perks, incentives, expenses & accounting |
| **Settings** (bottom) | Workspace, import, plans & billing, appearance, notifications, what's new |

Search (`⌘K` / `Ctrl K`) opens anything, runs actions ("new task", "switch workspace") and searches
all records. Modules that a team turned off (preset) disappear from the menu as today.

Phones: bottom tabs **Today · Work · ＋ · Inbox · Me**. ＋ opens the composer full-screen with voice.
Records, Goals and Team open from Me.

Managers and members use **the same shell**; managers see extra saved views, Inbox approvals and
the team line on Today. The "admin mode / my work mode" switch goes away.

## V6-F1 — Composer: write once, AI files it

- Placeholder changes with the time of day: morning "오늘 뭐 할 거예요?", afternoon / evening
  "오늘 어땠어요?". The text doubles as the check-in for that slot.
- Input: free text (any length), voice (existing V4-F3), pasted chat / meeting text.
- Server action `gs_capture` (`src/rpc/capture.js`): text + viewer's open records (titles, ids,
  status, due) → a list of proposed operations:
  - `update` an existing record: status, evidence, link, delay reason, due date;
  - `create` a task / issue / decision / collaboration request (assignee, part, due from
    `@name #part` and natural dates, as in smart quick add);
  - `checkin`: morning goal or afternoon result for today;
  - `kudos`, `reflection` when the text clearly is one.
- Matching existing records uses the model plus a deterministic fallback (title similarity), so
  "결제 오류 고쳤어" maps to "결제 페이지 오류 수정". Unmatched items become new tasks.
- **Preview "이렇게 기록할게요"**: one line per operation with a ring, the change, and the evidence it
  picked up. "모두 저장" applies all in one batch; tapping a line edits or drops it.
- Optional per person: "자동 저장" (apply without preview, show an undo toast for 10 s).
- No AI (plan without `ai`, or AI down): the composer still works as smart quick add (one task per
  line) and as a plain check-in.
- Every applied change is a normal record write: history, notifications and permissions as today.

## V6-F2 — Today

- Date, greeting question, composer, preview (when present), **my tasks** (max 7, overdue first),
  one quiet footer line: team progress, overdue count, link to Work.
- AI suggestions (stalled, meeting follow-ups, carry-over) appear as lines inside the preview area
  ("확인할 것"), not as a separate card.
- Managers: the footer line becomes a 4-number strip (progress, overdue, stalled, pending
  approvals) — nothing else from the old Pulse screen.
- Removed from Today: release banner (moves to a dot on Settings → What's new), plan banner (only
  when action is required), separate check-in cards, quick-add form.

## V6-F3 — Work

- One list of records with **saved views** under the menu item: All work, My work, Open issues,
  Collaboration, Decisions, plus views people save (filter + grouping + layout).
- Layouts: **list** (grouped by status, part, person or week), **board** (columns by status or
  part), **timeline** (due dates per milestone).
- Row: ring · title · part dot · due · avatar. Nothing else. Hover shows quick actions.
- Filter bar: period (this week by default) and one "＋ Filter" for part / person / kind / status /
  milestone / has evidence. "Compare with last week" becomes a toggle that marks changed rows.
- Keyboard: `j/k` move, `x` select, `space` toggle done, `enter` open, `c` new.

## V6-F4 — Side panel (record detail)

- Title (editable in place), four properties (status, owner + co-owners, part, due); others
  (milestone, DRI, collaboration, related) only when set or added with "＋ 속성".
- **One-line update box**: "무슨 일이 있었나요?" → same `gs_capture`, scoped to this record.
- Notes, evidence and link as text blocks; activity (history) below. Kudos from the panel.
- Phones: bottom sheet with two big buttons (Done / On hold).

## V6-F5 — Inbox

- Tabs: All · Approvals · Requests · Mentions · Updates. Two-pane: list left, item right with the
  action (Confirm, Ask for changes, Approve expense, Reply).
- Replaces the approvals screen, the notification tab and the collaboration screen's "to confirm"
  part. Push notifications link into the item.

## V6-F6 — Records, Goals & launch, Team, Settings

- Same components (list rows, side panel, cards), no new layouts per feature.
- Records: one timeline (meetings, check-ins, reflections, decisions) with search; My record keeps
  its export / verification flows in the new look.
- Goals & launch: milestone timeline + small cards for runway and feedback; tools (presentation,
  launch kit, investor update, opportunities) open as their own pages.
- Team: members & parts, then recognition / rewards / perks / finance as tabs.

## V6-F7 — Visual system

- Tokens: neutral warm-grey canvas, white surfaces, one accent (default indigo `#5B5BD6`; choice of
  6), status colours only on rings and small tags. Dark mode is a full token set.
- Type: Pretendard (self-hosted, variable, subset), 14 px base, 13 px meta, 22–28 px only for the
  Today greeting. No serif headings.
- Spacing: 8 px grid, 10 px radius on containers, 7 px on controls. Hairline borders, one soft
  shadow (composer, popovers).
- Remove: `[data-theme]` templates, `gs_save_theme`, theme pickers. `workspace.theme` columns stay
  (unused) so older clients don't break; appearance is per person (light / dark / system, accent).

## Rollout

Each step ships behind the same URLs and data; no data migration except F1's capture log.

1. **v4.0.0** — F7 visual system + new shell (sidebar, ⌘K, mobile tabs) + F2 Today + F1 composer.
2. **v4.1.0** — F3 Work (list / board, saved views) + F4 side panel; old six screens redirect.
3. **v4.2.0** — F5 Inbox; F6 Records / Goals / Team / Settings moved to the new components.
4. **v4.3.0** — delete legacy CSS (`public/style.css` console rules, templates) and old screens.

Old hash routes (`#summary`, `#parts`, `#people`, …) keep working by opening the matching Work view.

## Success measures

- Records written per active member per day (target: ×2).
- Share of days with a check-in (target: > 70 % of active members).
- Median time from opening the app to first saved record (target: < 20 s).
- Share of composer previews saved without edits (AI quality, target: > 80 %).

## Out of scope

- New record types or permissions; billing, tenancy and API stay as they are.
- Native mobile apps (the PWA stays).
