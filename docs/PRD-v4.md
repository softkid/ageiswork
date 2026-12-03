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
| F4–F6 | Product stages, AI market feedback, closed topics, team sharing | Planned |
| F7 | Presentation day: progress report + slide deck, shared and editable | Planned |
| F8 | Launch kit: investor e-mail, business plan, IR one-pager; investor mailing; opportunity board | Planned |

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
