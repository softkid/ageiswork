# Translating Sysnal Pulse UI strings (Korean → English)

How the English UI works: `docs/PRD-pulse.md` (P4). Workflow: `npm run i18n`, then
`npm run check:i18n` lists Korean UI strings without English; add them to `i18n/en.json`, run
`npm run i18n` and `npm run build` again.

Sysnal Pulse is a team project-management web app (tasks, weekly overview, standups, meeting notes,
decisions, milestones, kudos, rewards, finance/runway, investor updates, product feedback,
presentations, hackathons). The English UI is the global default, so write natural, concise
product-UI English (sentence case for buttons/headings, like Linear/Notion), not literal translation.

Each key is ONE text node or attribute in the page. `{0}`, `{1}` … are values inserted at runtime
(names, numbers, dates, counts, other already-built text). Rules:

- Keep every `{n}` placeholder exactly once; reorder freely for English grammar
  (`scripts/i18n-build.mjs` refuses a value whose placeholders differ from its key).
- Korean particles glued to a placeholder (`{0}님`, `{0}을(를)`, `{0}개`, `{0}명`, `{0}건`, `{0}일`)
  become natural English ("{0} items", "{0} people", "{0} days"). No "(s)" plural hacks — use the plural.
- Keep emoji, punctuation marks like "·", "→", "…", leading/trailing symbols, and HTML entities.
- Korean input examples become English ones: `예: @민수 #디자인 금요일까지 시안`
  → `e.g. @Alex #design mockup by Friday`.
- If a key is a fragment (starts/ends mid-sentence), translate it so it still joins with the
  surrounding text.
- Don't translate brand names: Sysnal Pulse, Pulse, Polar, Devpost, Resend, KRAFTON Raon, Workers AI.

Glossary (use consistently):
워크스페이스 Workspace · 파트 Part · 스쿼드 Squad · 태스크/업무 Task · 주간 현황 Weekly overview ·
펄스 Pulse · 승인함 Approvals · 마일스톤 Milestone · 회의록 Meeting notes · 데일리 스크럼 Daily scrum ·
스탠드업 Standup · 주요 결정 Key decision · 미해결 이슈 Open issue · 협업 확인 Collaboration check ·
다음 주 우선순위 Next week's priorities · 근거 Evidence · 미확정 Unconfirmed · 확정 Confirmed ·
진행 중 In progress · 완료 Done · 지연 Delayed · 보류 On hold · 취소 Canceled (status) / Cancel (button) ·
예정 Planned · 담당/담당자 Assignee · 소유자 Owner · 관리자 Admin · 팀원 Member · PM PM ·
칭찬 카드 Kudos card · 배지 Badge · 성과 보상 Rewards · 혜택 포인트 Perk points · 런웨이 Runway ·
투자자 업데이트 Investor update · 증빙 Receipt · 요금제 Plan · 체험 Trial · 읽기 전용 Read-only ·
나 Me · 홈 Home · 마감 Due / Deadline · 기한 Due date · 저장 Save · 삭제 Delete · 수정/편집 Edit ·
추가 Add · 닫기 Close · 확인 OK/Confirm · 초대 Invite · 기록 Record(s) / Log ·
제품·시장 피드백 Product feedback · 발표 자료 Presentations · 글로벌 해커톤·기회 Hackathons · 지원서 Application.
