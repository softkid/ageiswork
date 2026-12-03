# Sysnal Pulse v4 — lower the writing cost, steer the product, tell the story

Three goals from the PM's request:

1. Make writing things down cheap for PMs and teammates everywhere (start with workspace setup).
2. Keep the team's product (MVP → BETA → PRODUCT) next to AI business feedback, share it with the
   whole team, and let the team close a topic it decided against so it is not raised again.
3. Turn the records into what outsiders see: progress presentations, then investor / business-plan
   material, outreach and an opportunity board (crowdfunding, startup competitions, hackathons,
   early-stage investors).

| Phase | Scope | Status |
| --- | --- | --- |
| F1–F3 | AI setup coach, smart quick add, voice input | Done (v3.9.0) |
| F4–F6 | Product stages, AI market feedback, closed topics, team sharing | Done (v3.10.0) |
| F7 | Presentation day: progress report + slide deck, shared and editable | Done (v3.11.0) |
| F8a | Global hackathons (live Devpost feed), program catalog, applications with EN/KO drafts | Done (v3.12.0) |
| F8b | Launch kit: investor e-mail, business plan, IR material; investor mailing | Done (v3.15.0) |
| F9 | Import from other tools (files and read-only connectors), mapping review, undo | Done (v3.14.0) |
| — | Notifications, e-mails and share pages in English | Done (v3.16.0) |
| Next | Personal archive, proof of work, project end — see `docs/PRD-v5.md` | Proposal |

## Where writing costs too much today (and what changes)

| Moment | Cost today | Change |
| --- | --- | --- |
| Workspace setup | 5 steps, blank fields, "what parts / milestones?" | **F1** AI coach: one or two sentences → team type, names, parts, milestones, first tasks, tips; pick, edit, or skip and type. Only project and team name are required; invites / rules / milestones fold away. Team name is prefilled. |
| Adding a task | Title + assignee select + date picker | **F2** Smart quick add: `@민수 #디자인 금요일까지 시안` fills assignee, part and due date; a live line shows what was understood. |
| Standups, notes, meeting minutes on a phone | Typing on a phone | **F3** Voice input on every text area and the quick-add title (browsers with speech recognition). |
| Weekly summary, investor update | Blank page | Existing AI drafts (weekly brief, investor update, pulse changes). |
| Meeting follow-ups | Re-typing tasks | Existing AI follow-up suggestions from minutes. |

Later candidates: carry yesterday's plan into today's standup in one tap; photo of a whiteboard →
tasks; reply-to-push quick status.

## F1 — AI setup coach

- `gs_ai_assist {action:'setup_plan', idea, deadline?, team_size?}` (managers; plan feature `ai`,
  so every trial). The model returns week offsets; the server turns them into dates and fits them
  before the target date (last milestone = target date). Names / parts are de-duplicated and clipped.
- Nothing is saved by the call. The owner checks what to apply; first tasks (editable) are created
  after setup, assigned to the owner.
- Shown only when the deployment has AI (`settings.ai_enabled`); without AI the wizard is unchanged.

## F2 — Smart quick add

Tokens understood (removed from the title): `@name` (prefix match on active members), `#part`,
`오늘 / 내일 / 모레 / 글피`, `금요일`, `이번주 금`, `다음주 월요일`, `12/10`, `12월 10일`,
`~12.10` or `12.10까지` (a bare `1.2` stays in the title), `3일 뒤`. Typed tokens win over the selects.

## F3 — Voice input

Focusing a text area (or the quick-add title) adds "🎙 말로 입력" when the browser supports the Web
Speech API (`ko-KR`). Speech is appended to the field; nothing is sent to Pulse servers.

## F4–F6 — Product stages, AI market feedback, closed topics

Screen **제품·시장 피드백** (`/app/#product`, admin rail and the members' team list).

- **F4 Product**: title, stage (`mvp` · `beta` · `product`), description, target customer / market,
  the team's direction, market notes (competitors, numbers, article summaries) and a link.
  Managers edit; everyone reads. A stage change pushes to the team.
- **F5 AI feedback** (`gs_product {action:'feedback'}`, managers, plan feature `ai`): verdict
  (`go` / `adjust` / `rethink`), summary, market, strengths, risks, 3–5 recommendations, criteria
  for the next stage. Grounded in the team's market notes first; general knowledge is marked
  "일반적으로" and numbers must not be invented. **There is no live market data source yet** —
  the model's own knowledge plus what the team writes. Stored per product; every active member
  gets a push (`product` kind) and sees it on the screen.
- **F6 Decisions**: each recommendation is *accepted* (a task is created with the detail as note)
  or *closed* — "우리 방향 유지" with a reason. Closed topics are (1) listed as settled in every
  later prompt and (2) filtered server-side: any recommendation or risk that still matches a closed
  topic (same words or ≥60% shared character bigrams) is dropped before it is stored. Closing also
  writes a confirmed `주요 결정` record so the decision log shows it. Topics can be reopened.

Tables (workspace schema, `0017_products.sql`): `products`, `product_feedback` (JSON data +
decisions), `product_closed_topics`.

## F7 — Presentation day

Screen **발표 자료** (`/app/#present`). `gs_presentation` (`0018_presentations.sql`).

- The PM sets a title, audience and date → Pulse immediately drafts a **slide deck** (cover,
  한눈에 보기, 마일스톤, 이번 기간 성과, 주요 결정, 제품·시장, 리스크·이슈, 다음 계획, 요청 사항) and a
  **progress report** from the records of the period (day after the previous presentation, or
  4 weeks, up to the date). Every line comes from a record; nothing is invented. The team gets a push.
- **AI로 다듬기** (plan feature `ai`): the model rewrites the facts draft into 8–11 executive slides
  with speaker notes and a report — facts only.
- **Edit**: one text box per deck (`# 제목`, `- 항목`, `> 발표자 메모`) plus the report. Rebuilding
  from facts / AI after a manual edit asks first. Optimistic versioning like other records.
- **Present** (full screen, ←/→, Esc), **PDF로 저장·인쇄** (one slide per landscape page + report),
  **팀에 최종 공유** (push to everyone). Members read and present; managers edit.
- A task counts as late only once its due date has passed (not merely before the presentation date).

## F8a — Global hackathons and opportunity board

Global first. Screen **글로벌 해커톤·기회** (`/app/#opportunities`), `gs_opportunity`.

- **Live global hackathons**: Devpost's public hackathon listing (the JSON its own hackathons page
  loads: `devpost.com/api/hackathons?status[]=upcoming&status[]=open`), up to 5 pages, synced by
  the daily cron (`17 18 * * *`) and on demand (at most hourly). Cached in the platform D1
  (`0019_opportunities.sql`, shared by all workspaces); ended listings are hidden, listings that
  leave the feed are removed, a failed sync keeps the last list and shows the error. URLs must be
  https; HTML in fields is stripped; no external images (CSP stays `img-src 'self'`).
- **Catalog**: global hackathon hubs (Devpost, MLH, ETHGlobal, Devfolio, lablab.ai, Kaggle,
  TAIKAI, HackerEarth), accelerators / early investors (YC, Techstars, 500 Global, Antler, EF,
  Plug and Play, Alchemist), crowdfunding / launch (Kickstarter, Indiegogo, Wefunder, Republic,
  Product Hunt) and competitions (TechCrunch Startup Battlefield, Slush 100, Web Summit PITCH,
  Hult Prize, MIT Solve, Startup World Cup); Korean ones (K-Startup, Wadiz, Tumblbug) after them.
- **Matching**: the team saves interest themes (Devpost themes) and "online only"; matching
  hackathons sort first, then by deadline. Search and theme filter.
- **Applications** (`0020_opportunity_tracks.sql`, workspace schema): track a hackathon or program
  (interested → preparing → submitted → won / not selected / dropped), deadline, notes. The
  application draft is built from the records (product, stage, milestones, finished work, team) in
  **English by default** (Korean optional); **AI로 지원서 쓰기** (plan feature `ai`) writes
  Tagline / Problem / Solution / Built / Users / Team / Why this program / Next steps from the same
  facts, tailored to the target's themes. Copy → submit on the official page.
- **Limits**: none of these platforms offers a public submission API, so Pulse never submits on
  the team's behalf. MLH and ETHGlobal have no public listing feed, so they are catalog links.
  The Devpost feed is an unofficial public endpoint; if its shape changes the sync reports an
  error and the catalog keeps working.

## F8b — Launch kit

Screen **런치 키트** (`/app/#launch`, admins), `gs_launch`, `0022_launch.sql` (workspace schema:
`launch_docs`, `investors`, `investor_sends`).

- **Final deadline**: the last milestone is the launch date; the screen shows its D-day.
- **Drafts from the records** (English by default, Korean optional), one of each per workspace:
  investor e-mail (subject + body with `{{name}}` / `{{firm}}`), business plan (executive summary,
  problem, solution, customers and market, traction, roadmap, team, risks, funding ask) and a
  9-slide IR deck (presenter mode and PDF reuse the presentation deck). Facts: product (stage,
  summary, target, market notes, direction), latest AI feedback (market, strengths, risks, next
  stage), milestones, squad-goal metrics, task counts, confirmed decision titles, team size,
  positions and parts. Gaps are written as "(to fill in: …)". Like the investor update, **task
  titles and member names (other than the sender) are never included**.
- **AI polish** (plan feature `ai`): rewrites one document from the facts draft, told not to invent
  numbers, users, customers or team members and to keep the placeholders.
- **Edit** in place (optimistic versions); rebuilding over a manual edit asks first.
- **Investors**: added one at a time by the team (name, e-mail, firm, note, stage: not contacted →
  contacted → meeting → passed / invested), up to 300. No CSV upload of lists, no scraping.
- **Sending** through the workspace mail sender (Resend, `RESEND_API_KEY` + `MAIL_FROM`): one
  e-mail per investor (never a shared To/CC), up to 25 per send, nobody again within 3 days, never
  after opting out. From "Sender · Team <MAIL_FROM address>", reply-to the sender's own address,
  an opt-out line and `List-Unsubscribe` + one-click headers. Without mail configured, each
  investor row has **Mail app** (a `mailto:` with the personalized text).
- **Opt-out** at `/optout/<token>` (`/optout/w/<workspace>/<token>` for workspace Durable
  Objects): GET shows a button (mail scanners only GET), POST records it. Removing and re-adding
  the same address keeps the opt-out.

## F9 — Import from other tools

Move a team's work into Pulse without touching the tool it comes from. Screen **가져오기**
(`/app/#import`, admins), `gs_import`, `0021_imports.sql` (workspace schema: `imports`, `import_links`).

- **Files** (decoded in the browser, only rows are sent): CSV/TSV, Excel `.xlsx` (own ZIP reader +
  `DecompressionStream`), JSON, `.zip` exports (Notion "Markdown & CSV", nested once) and Markdown.
  Recognized: Jira (CSV with repeated columns, JSON), Trello (board JSON), Asana (CSV/JSON),
  Linear (CSV), GitHub (`gh issue list --json` or REST), ClickUp, monday.com (grouped sheets),
  Notion (database CSV + page `.md` as notes) and any table with a title column (EN/KO column
  synonyms; the admin can re-map columns). Markdown: `- [ ] item @name` → task, `Decision:` /
  `결정:` → key decision.
- **Connectors** (`src/connectors.js`): GitHub, Trello, Jira Cloud, Asana, Linear, Notion. Read-only
  calls (GET, Linear GraphQL query, Notion database query), up to 30 pages, with a token typed for
  that one request — never stored or logged. Nothing is written to the source tool.
- **Mapping review** before anything is created: statuses → Pulse statuses, groups (project /
  component / list / section) → new or existing parts, people → matched members (email or name),
  invited members (email) or none (name kept in the note), sprints / versions / epics → new
  (due date required) or existing milestones, types → task / key decision / open issue / skip.
  Options: completed work (on), canceled work (off), comments into the note. Optional AI hints
  (plan feature `ai`) match unfamiliar columns and statuses.
- **Create**: records go through the normal validation (`prepareSave`), with evidence
  "가져옴 · <source key>", the https link back to the original and the original status / labels /
  comments in the note. Open tasks land on this week's board, finished ones on the week they
  finished. Up to 5,000 items per import, committed in chunks.
- **Idempotent**: `import_links` remembers each source key, so importing the same export again
  only adds what is new.
- **Undo**: removes what one import created that nobody changed since (records still at version 1,
  unused parts / milestones / invited members); edited records are kept and counted.

