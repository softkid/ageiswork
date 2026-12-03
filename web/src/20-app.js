// App shell: state, screens, boards, editor, events
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var $ = (id) => document.getElementById(id);
var esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var today = () => seoulDate();
var dateLabel = (value) => value?.replaceAll("-", ".");
var range = (week) => `${dateLabel(week)} \u2013 ${dateLabel(shift(week, 6)).slice(5)}`;
var find = (items, id) => items.find((item) => id === item.id);
var groupName = (items, id, fallback = "미지정") => find(items, id)?.name || fallback;
// Admin console: 6 groups (docs/PRD-v3.md F4) — 펄스 / 보드 / 승인함 / 목표 / 기록 / 관리.
var screens = [
  ["pulse", "펄스", "펄스"],
  ["home", "홈 \xB7 내 업무"],
  ["summary", "주간 현황", "보드"],
  ["parts", "파트별 보드"],
  ["people", "팀원별 업무"],
  ["issues", "미해결 이슈"],
  ["collab", "협업 확인"],
  ["compare", "지난주 비교"],
  ["approvals", "승인함", "승인함"],
  ["goals", "마일스톤", "목표"],
  ["product", "제품·시장 피드백"],
  ["present", "발표 자료"],
  ["opportunities", "글로벌 해커톤·기회"],
  ["launch", "런치 키트"],
  ["priorities", priorityKind],
  ["investor", "투자자 업데이트"],
  ["kudos", "칭찬·배지"],
  ["rewards", "성과 보상"],
  ["perks", "혜택 포인트"],
  ["sources", "회의록", "기록"],
  ["daily", "데일리 스크럼"],
  ["archive", "보관함"],
  ["myrecord", "내 기록"],
  ["finance", "예산\xB7회계 관리", "관리"],
  ["settings", "팀\xB7파트 설정"],
  ["import", "가져오기"],
  ["design", "디자인 템플릿"],
  ["billing", "요금제·결제"],
  ["news", "업데이트 소식"]
];
var navGroups = { "펄스": "01 / PULSE", "보드": "02 / BOARDS", "승인함": "03 / APPROVALS", "목표": "04 / GOALS", "기록": "05 / RECORDS", "관리": "06 / ADMIN" };
var iconPaths = {
  mine: "M10 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M4 17v-1.5a6 6 0 0 1 12 0V17 M13.5 12.5l1.5 1.5 3-3",
  news: "M4 4h10v12H5a1 1 0 0 1-1-1z M14 7h2v8a1 1 0 0 1-2 0 M7 7h4m-4 3h4m-4 3h2",
  link: "M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-1 1 M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l1-1",
  summary: "M3 3h5v5H3z M12 3h5v5h-5z M3 12h5v5H3z M12 12h5v5h-5z",
  parts: "M3 4h14v12H3z M8 4v12 M8 9h9",
  people: "M7 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z M2 17v-2.5a5 5 0 0 1 10 0V17 M14 4a2.5 2.5 0 0 1 0 5 M15 11a4 4 0 0 1 3 4v2",
  issues: "m10 2 8 8-8 8-8-8z M10 6v5 m0 3v.1",
  collab: "M2 10h5m6 0h5M4 8l-2 2 2 2m12-4 2 2-2 2 M7 7h6v6H7z",
  priorities: "M3 5l1.5 1.5L7 4m2 2h8M3 10l1.5 1.5L7 9m2 2h8M3 15l1.5 1.5L7 14m2 2h8",
  compare: "M3 7h14l-3-3 M17 13H3l3 3",
  finance: "M3 4h14v12H3z M7 12V9m3 3V7m3 5V8",
  daily: "M3 14h14M4 17h12 M6 12a4 4 0 0 1 8 0M10 3v3 M3 7l2 2m12-2-2 2",
  sources: "M5 3h8l2 2v12H5z M8 8h4m-4 3h4m-4 3h4",
  archive: "M3 3h14v4H3z M4.5 7v10h11V7 M8 10h4",
  settings: "M4 5h12M4 10h12M4 15h12 M8 3v4m4 1v4m-4 1v4",
  duplicate: "M7 7h10v10H7z M4 13H3V3h10v1",
  history: "M3 9a7 7 0 1 1 1.5 5.5M3 5v4h4m3-3v4l2.5 2",
  edit: "M4 13.5 13.5 4 16 6.5 6.5 16 3 17z M11.5 6l2.5 2.5",
  done: "m4 10 4 4 8-8",
  progress: "M10 3a7 7 0 1 0 7 7 M10 6v4l3 2",
  late: "M10 3 2.5 16h15z M10 8v3 m0 2.5v.1"
};
var icon = (name) => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[name]}"/></svg>`;
var screenKinds = { summary: "주간 요약", issues: "미해결 이슈", collab: "협업 확인", priorities: priorityKind, sources: "회의록" };
var state = {
  week: monday(today()),
  screen: "pulse",
  data: null,
  project: null,
  projectError: "",
  scrumData: null,
  scrumError: "",
  renderedDate: "",
  loading: false,
  needsRender: false,
  filters: {},
  request: 0
};
var taskStatuses = [...statuses, "취소"];
var expandedTasks = /* @__PURE__ */ new Set();
var taskScopes = [
  { id: "project", name: "프로젝트 전체" },
  { id: "week", name: "선택 주간" },
  { id: "unfinished", name: "전체 미완료" },
  { id: "unassigned", name: "주차 미배정 업무" }
];
var taskSorts = [
  { id: "due", name: "마감일 임박순" },
  { id: "priority", name: "우선순위순" },
  { id: "created", name: "최근 등록순" },
  { id: "updated", name: "최근 수정순" }
];
var badgeStyles = { "완료": "good", "확정": "good", "진행 중": "active", "지연": "late", "보류": "wait", "미확정": "draft", "취소": "draft" };
var button = (label, attrs = "", style = "small", iconName = "") => `<button type="button" class="${style}${iconName ? " icon-button" : ""}" ${attrs}>${iconName ? icon(iconName) : ""}${esc(label)}</button>`;
var add = (kind, attrs = "", name = "추가") => button(`\uFF0B ${name}`, `data-add="${esc(kind)}" ${attrs}`);
var open = (screen, name = "전체 보기") => button(name, `data-go="${screen}"`, "small ghost");
var badge = (text, tone = "") => `<span class="chip ${tone}">${esc(text)}</span>`;
var empty = (text) => `<p class="empty">${esc(text)}</p>`;
var panelActions = (controls) => controls ? `<div class="panel-actions">${controls}</div>` : "";
var panel = (title, body, controls = "") => `<section class="panel">
  <div class="section-title"><h2>${esc(title)}</h2>${panelActions(controls)}</div>${body}</section>`;
function weekMap() {
  const dates = Array.from({ length: 7 }, (_, day) => shift(state.week, day));
  const current = today();
  const labels2 = ["월", "화", "수", "목", "금", "토", "일"];
  return `<div class="week-map" aria-label="선택한 주의 한국 시간 달력">
    <div class="week-map-heading"><span>WEEK TIMELINE</span><span>KST</span></div>
    <svg class="week-map-drawing" viewBox="0 0 420 84" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path class="map-outline" d="M.5 10V.5H420V10 M.5 73v10.5H420V73 M18 24h76l22-15h70m41 0h68l24 15h83 M17 64h91l16 12h53m70 0h49l16-12h90"/>
      <path class="map-secondary" d="M30 42v-9h52l22 9h260l26-10m-360 10v11h62l22-11m196 0 22 11h58"/>
      <path class="map-main" d="M8 42H412 M8 32v20m404-20v20"/>
    </svg>
    <ol class="week-days">${dates.map((date, day) => `<li ${date === current ? 'aria-current="date"' : ""}><span>${labels2[day]}</span><i aria-hidden="true"></i><time datetime="${date}">${date.slice(8)}</time></li>`).join("")}</ol>
  </div>`;
}
function hero(title, desc, large = false, period = range(state.week)) {
  if (large) return `<section class="hero large"><div class="weekly-brief">
    <div class="section-code">WEEKLY OPERATIONS</div><h1>${esc(title)}</h1><p>${esc(desc)}</p>
    <p class="week-range">${range(state.week)}</p>
  </div>${weekMap()}</section>`;
  const code = state.screen === "people" ? '<div class="section-code">TEAM TASKS</div>' : "";
  return `<section class="hero">${code}<p class="kicker">${esc(period)}</p><h1>${esc(title)}</h1><p>${esc(desc)}</p></section>`;
}
var grid = (...panels) => `<div class="grid">${panels.join("")}</div>`;
var byKind = (items, kind) => items.filter((item) => item.kind === kind);
var outstanding = (items) => items.filter((item) => !["확정", "완료"].includes(item.status));
var previousWeek = () => shift(state.week, -7);
var taskCount = (items, status) => items.filter((x2) => x2.status === status).length;
var isManager = () => state.data?.viewer?.manager;
var nameOf = (id) => groupName(state.data.people, id, "미기록");
var timeOf = (value) => value ? new Date(value).toLocaleString(LOCALE, { timeZone: "Asia/Seoul" }) : "미기록";
var typeOf = taskType;
var lookupRecord = (id) => find(state.data.items, id) || find(state.project?.tasks || [], id) || find(state.project?.records || [], id);
var unclosed = (item) => !["확정", "완료", "취소"].includes(item.status);
var assigned = (item, id) => item.person === id || item.coowners?.includes(id);
// Mirrors the server (src/rpc/records.js canEdit): + DRI and the lead of the record's part (PRD-v3 F5).
var leadsPart = (part) => Boolean(part) && (state.data?.viewer?.lead_parts || []).includes(part);
var isLead = () => (state.data?.viewer?.lead_parts || []).length > 0;
var canEdit = (item) => isManager() || item.createdBy === state.data.viewer.id || item.kind === task && assigned(item, state.data.viewer.id) || Boolean(item.dri) && item.dri === state.data.viewer.id || leadsPart(item.part);
var driKinds = ["태스크", "주요 결정"];
var roleName = { owner: "소유자", admin: "공동 관리자", member: "팀원" };
// "팀원 · 개발 리드" — a lead is a member (or admin) with lead parts.
var roleLabel = (entry) => [roleName[entry?.access_role || entry?.role], (entry?.lead_parts || []).length ? entry.lead_parts.map((id) => groupName(state.data.parts, id, "")).filter(Boolean).join("·") + " 리드" : ""].filter(Boolean).join(" · ");
var scrum = {
  "오전 스크럼": { goal: "금일 작업 목표", planned: "예정 업무", schedule: "예상 일정", coordination: "협업 및 확인 필요 사항" },
  "저녁 스크럼": { done: "금일 완료 업무", ongoing: "진행 중인 업무", delayReason: "미완료 및 지연 사유", incidents: "발생한 이슈", nextPlan: "다음 작업 계획" }
};
async function api(path, body) {
  if (path.startsWith("/api/workspace")) return rpc("gs_snapshot", { week_start: path.split("week=")[1] });
  if (path === "/api/records") return rpc("gs_save_record", { input: body });
  if (path.startsWith("/api/records/")) return rpc("gs_record", { record_id: decodeURIComponent(path.split("/").at(-1)) });
  if (path === "/api/directory") return rpc("gs_save_directory", { input: body });
}
function updateToday() {
  const date = today();
  const label = $("todayDate");
  if (label.dateTime === date) return;
  label.dateTime = date;
  label.textContent = dateLabel(date);
}
function updateMenu() {
  applyTheme();
  const member = shellMode() === "member";
  $("nav").innerHTML = (member ? memberNav() : screens.filter(([id]) => (id !== "investor" || hasModule("investor")) && screenOn(id))).map(([id, title, group]) => {
    const heading = group ? `<div class="nav-title" aria-label="${group}">${navGroups[group] || group}</div>` : "";
    return heading + `<a class="nav-link" data-go="${id}" href="#${id}" ${state.screen === id ? 'aria-current="page"' : ""}>
      <span class="nav-icon" aria-hidden="true">${icon(id)}</span>${title}${id === "approvals" && state.data?.viewer && approvalsCount() ? `<b class="nav-badge" aria-label="대기 ${approvalsCount()}건">${approvalsCount()}</b>` : ""}</a>`;
  }).join("") + shellSwitch();
  renderTabbar(member);
  renderPlanBar();
  $("workspace").classList.toggle("member-shell", member);
  $("workspace").classList.toggle("offline-mode", Boolean(state.offline));
  $("crumb").textContent = screenTitle(state.screen);
  if ($("week").value !== state.week) $("week").value = state.week;
  const end = shift(state.week, 6);
  const offset = state.week.slice(0, 4) === end.slice(0, 4) ? 5 : 0;
  const period = `${dateLabel(state.week).slice(offset)} ~ ${dateLabel(end).slice(offset)}`;
  if ($("weekRange").textContent !== period) $("weekRange").textContent = period;
  updateToday();
  const financeScreen = state.screen === "finance";
  const personal = memberScreenIds.includes(state.screen);
  $("new").hidden = financeScreen || personal || ["daily", "news", "pulse", "approvals", "goals", "investor", "kudos", "rewards", "design", "perks", "billing", "product", "present", "opportunities", "import", "launch", "myrecord"].includes(state.screen) || currentWorkspaceInfo()?.access === "read_only";
  $("financeAction").hidden = !financeScreen || !finance.ready() || state.loading;
  $("financeAction").innerHTML = $("financeAction").hidden ? "" : finance.toolbar();
  $("weekPicker").hidden = financeScreen || personal || ["pulse", "approvals", "goals", "investor", "kudos", "rewards", "design", "perks", "billing", "product", "present", "opportunities", "import", "launch", "myrecord"].includes(state.screen);
  document.querySelector('[data-roadmap="open"]').hidden = member;
  $("new").disabled = !state.data || state.loading;
  $("new").textContent = ["summary", "mine"].includes(state.screen) ? "\uFF0B 태스크 추가" : state.screen === "sources" ? "\uFF0B 회의록 추가" : "\uFF0B 기록 추가";
}
var usesScrum = () => ["summary", "daily", "sources", "archive"].includes(state.screen);
async function refresh(showLoading = false, forceRender = false) {
  const request = ++state.request;
  if (showLoading) {
    state.loading = true;
    $("view").setAttribute("aria-busy", "true");
    $("view").innerHTML = loader("공유 기록을 불러오는 중이에요.");
    updateMenu();
  }
  try {
    let changed;
    if (homeScreen()) {
      // 홈 · 등록 · 알림 · 나: one RPC (docs/PRD-v3.md §7).
      const data = await rpc("gs_home");
      if (request !== state.request) return;
      const raw = JSON.stringify(data);
      changed = raw !== state.homeRaw || !state.data?.partial;
      state.homeRaw = raw;
      applyHome(data);
      saveHome(data);
    } else {
      const [data, portfolio, scrumSnapshot] = await Promise.all([
        api(`/api/workspace?week=${state.week}`),
        rpc("gs_project_snapshot").then((data2) => ({ data: data2 })).catch((error) => ({ error })),
        usesScrum() ? rpc("gs_scrum_snapshot").then((data2) => ({ data: data2 })).catch((error) => ({ error })) : null
      ]);
      if (request !== state.request) return;
      const wasPartial = Boolean(state.data?.partial);
      const workspaceChanged = JSON.stringify(data) !== JSON.stringify(state.data);
      const projectError = portfolio.error ? portfolio.error.code === "PGRST202" ? "마이그레이션 008 적용 후 프로젝트 전체 기록을 조회할 수 있어요." : portfolio.error.message : "";
      const projectChanged = !portfolio.error && JSON.stringify(portfolio.data) !== JSON.stringify(state.project) || projectError !== state.projectError;
      if (portfolio.data) state.project = portfolio.data;
      else if (state.project?.partial) state.project = null;
      state.projectError = projectError;
      let scrumChanged = false;
      if (scrumSnapshot) {
        const error = scrumSnapshot.error?.code === "PGRST202" ? "마이그레이션 009 적용 후 데일리 스크럼을 사용할 수 있어요." : scrumSnapshot.error?.message || "";
        scrumChanged = error !== state.scrumError || scrumSnapshot.data && JSON.stringify(scrumSnapshot.data) !== JSON.stringify(state.scrumData);
        if (scrumSnapshot.data) state.scrumData = scrumSnapshot.data;
        else if (state.scrumData?.partial) state.scrumData = null;
        state.scrumError = error;
      } else if (state.scrumData?.partial) {
        state.scrumData = null;
      }
      state.data = data;
      state.homeRaw = "";
      changed = wasPartial || workspaceChanged || projectChanged || scrumChanged;
    }
    if (state.offline) changed = true;
    state.offline = false;
    state.loadedAt = new Date().toISOString();
    state.loading = false;
    loadChangelog();
    const drafting = $("editor").open || document.activeElement?.closest("#view input,#view textarea,#view select");
    state.needsRender ||= changed || state.renderedDate !== today();
    if (showLoading || forceRender || state.needsRender && !drafting) render();
    $("boot").hidden = true;
    $("authView").hidden = true;
    $("workspace").hidden = false;
    if (showLoading || forceRender || !drafting) {
      const fin = planAllows("finance");
      if (state.screen === "finance" && fin) await finance.load(showLoading || forceRender);
      if (state.screen === "settings" && isManager()) await workspaceTools.loadQueue();
      if (state.screen === "approvals" && isManager()) await Promise.all([fin && finance.load(showLoading || forceRender), workspaceTools.loadQueue()]);
      if (["pulse", "investor"].includes(state.screen) && isManager() && fin) await finance.load(showLoading || forceRender);
    }
  } catch (error) {
    if (request !== state.request) return;
    state.loading = false;
    if (useOfflineHome(error)) {
      $("boot").hidden = true;
      $("authView").hidden = true;
      $("workspace").hidden = false;
      render();
      return;
    }
    if (workspaceRouteError(error)) return;
    if (error.code === "42501") {
      state.data = null;
      resetProjectSession();
      finance.reset();
      workspaceTools.reset();
      if ($("editor").open) $("editor").close();
      showAuth("pending");
      return;
    }
    if (showLoading) {
      $("boot").hidden = true;
      $("authView").hidden = true;
      $("workspace").hidden = false;
      // Offline: keep the home data (and the tab bar) so the member can go back to it.
      const offline = isNetworkError(error) && state.data;
      if (offline) state.offline = true;
      else state.data = null;
      updateMenu();
      $("view").innerHTML = panel("기록을 불러오지 못했어요", empty(isNetworkError(error) ? "오프라인이에요. 연결되면 다시 시도해 주세요. 홈 탭에서는 마지막으로 불러온 내 업무를 볼 수 있어요." : error.message), button("다시 시도", 'id="retry"') + (offline ? button("홈으로", 'data-go="home"') : ""));
    } else {
      $("notice").textContent = error.message;
    }
  } finally {
    if (request === state.request) $("view").setAttribute("aria-busy", "false");
  }
}
function chooseWeek(week) {
  if (!isDate(week)) return;
  const next = monday(week);
  if (next === state.week) {
    $("week").value = next;
    return;
  }
  state.week = next;
  refresh(true);
}
function itemCard(item, readOnly = false) {
  const { parts, people, refs, taskRefs } = state.data;
  const ref = find(refs, item.source);
  const summary2 = [groupName(parts, item.part, "파트 미지정"), groupName(people, item.person, "담당 미지정")];
  if (item.coowners?.length) summary2.push("공동 담당 " + item.coowners.map(nameOf).join(", "));
  for (const [label, key] of [["시작", "start"], ["기한", "due"], ["기록", "date"]]) if (item[key]) summary2.push(label + " " + dateLabel(item[key]));
  const link = /^https?:\/\//i.test(item.link || "") ? `<a href="${esc(item.link)}" target="_blank" rel="noopener noreferrer">자료 링크</a>` : "";
  const openRef = (id, title) => readOnly ? esc(title) : button(title, `data-view-source="${esc(id)}"`, "small ghost");
  const evidence = [
    ref ? openRef(ref.id, ref.kind + " \xB7 " + ref.title) : "",
    link,
    item.evidence ? esc(item.evidence) : "",
    ...(item.relatedTasks || []).filter((id) => id !== item.linkedTaskId).map((id) => openRef(id, find(taskRefs, id)?.title || "연결 태스크"))
  ].filter(Boolean);
  const collab = [...(item.collabPeople || []).map(nameOf), ...(item.collabParts || []).map((id) => groupName(parts, id))].join(", ");
  const details = Object.entries(scrum[item.kind] || {}).filter(([key]) => item[key]).map(([key, label]) => `<dt>${label}</dt><dd>${esc(item[key])}</dd>`).join("");
  if (item.linkedTaskId) evidence.push(item.linkedTaskArchived ? esc("연결 태스크 \xB7 보관됨") : openRef(item.linkedTaskId, "연결 태스크 \xB7 " + item.linkedTaskTitle));
  if (item.sourceSummaryId) evidence.push(item.sourceSummaryArchived ? esc("원본 주간 요약 \xB7 보관됨") : openRef(item.sourceSummaryId, "원본 주간 요약 \xB7 " + item.sourceSummaryTitle));
  const actions = readOnly ? "" : (item.kind === task ? button("복제", `data-duplicate="${esc(item.id)}"`, "small ghost", "duplicate") : "") + (item.kind === "주간 요약" && !item.linkedTaskId && canEdit(item) ? button("태스크 만들기\xB7연결", `data-link-summary="${esc(item.id)}"`, "small ghost", "duplicate") : "") + (item.kind === "회의록" && canEdit(item) ? button("후속 태스크", `data-meeting-followup="${esc(item.id)}"`, "small ghost", "duplicate") : "") + (linkableKinds.includes(item.kind) && canEdit(item) ? button("태스크 연결", `data-link-existing="${esc(item.id)}" aria-label="${esc(item.title)}에 기존 태스크 연결"`, "small ghost", "link") : "") +button("이력", `data-history="${esc(item.id)}" aria-label="${esc(item.title)} 이력"`, "small ghost", "history") + (canEdit(item) ? button("수정", `data-edit="${esc(item.id)}" aria-label="${esc(item.title)} 수정"`, "small", "edit") : "");
  const isTask = item.kind === task;
  const milestone = isTask && projectUI.taskName(item.milestoneId);
  const markers = badge(item.status, badgeStyles[item.status]) + badge(item.priority) + (isTask ? badge(typeOf(item)) : "");
  const schedule = isTask ? `<div class="task-deadlines">
    ${!["완료", "취소"].includes(item.status) ? projectUI.dueBadge(item.due, item.status) : ""}
    ${badge(milestone || "마일스톤 미지정")}
    ${!item.week ? badge("주차 미배정") : ""}</div>` : "";
  const body = `${item.kind === "회의록" ? meetingUI.details(item, readOnly) : item.note ? `<p class="task-note">${esc(item.note)}</p>` : ""}${details ? `<dl class="scrum-entry">${details}</dl>` : ""}
    ${collab ? `<div class="meta">협업 \xB7 ${esc(collab)}</div>` : ""}${evidence.length ? `<div class="row meta">${evidence.join(" ")}</div>` : ""}`;
  const content = isTask && !readOnly && body.trim() ? `<details class="task-details" data-task-details-id="${esc(item.id)}" ${expandedTasks.has(item.id) ? "open" : ""}><summary>업무 상세</summary>${body}</details>` : body;
  const audit = (label, id, date) => `<span><b>${label}</b> ${esc(nameOf(id))} \xB7 ${esc(timeOf(date))}</span>`;
  return `<article class="item task-record">
    <div class="item-heading"><div><strong class="item-title">${esc(item.title)}</strong><div class="item-markers">${markers}</div></div>
      ${actions ? `<div class="item-actions">${actions}</div>` : ""}</div>
    <div class="meta task-meta">${summary2.map(esc).join(" \xB7 ")}</div>
    ${schedule}${content}
    <footer class="task-audit">${audit("작성", item.createdBy, item.createdAt)}${audit("수정", item.updatedBy, item.updatedAt)}</footer>
  </article>`;
}
function itemList(items, message = "등록된 기록이 없어요.", sort = "priority") {
  if (!items.length) return empty(message);
  return sortItems(items, sort).map((item) => itemCard(item)).join("");
}
function summary(items, old) {
  const tasks = workInWeek(items, state.week).filter(validTask);
  const oldTasks = workInWeek(old, previousWeek()).filter(validTask);
  const issues = byKind(items, "미해결 이슈").filter((x2) => !["완료", "취소"].includes(x2.status));
  const oldIssues = byKind(old, "미해결 이슈").filter((x2) => !["완료", "취소"].includes(x2.status));
  const stats = [
    ["완료 태스크", "완료", "done", "good"],
    ["진행 중 태스크", "진행 중", "progress", "active"],
    ["지연 태스크", "지연", "late", "late"],
    ["미해결 이슈", "issues", "issues", "wait"]
  ].map(([label, key, iconName, tone]) => {
    const isIssue = key === "issues";
    const count = isIssue ? issues.length : taskCount(tasks, key);
    const delta = count - (isIssue ? oldIssues.length : taskCount(oldTasks, key));
    return `<button type="button" class="stat" ${isIssue ? 'data-weekly-issues="true"' : `data-stat="${key}"`}><span class="stat-label">${label}</span><strong>${count}</strong><span class="stat-icon ${tone}" aria-hidden="true">${icon(iconName)}</span><small>${old.length ? `지난주 대비 ${delta > 0 ? "+" : ""}${delta}건` : "지난주 기록 없음"}</small></button>`;
  }).join("");
  const parts = state.data.parts.map(({ id, name }) => `<button type="button" class="small" data-part="${esc(id)}"><strong>${esc(name)}</strong><span>${tasks.filter((x2) => x2.part === id).length}건</span></button>`).join("");
  return hero("이번 주 운영 현황", "회의에서 확인할 작업, 결정과 다음 주 우선순위를 한곳에 모았습니다.", true) + projectUI.summary() + scrumUI.overview() + `<div class="stats">${stats}</div><p class="meta stat-caption">선택한 주의 개발\xB7운영 태스크만 집계해요.</p>` + grid(
    panel("이번 주 요약", '<p class="meta">주요 목표\xB7공지\xB7회의 결정 사항을 공유해요. 실행이 필요한 항목은 태스크로 연결할 수 있어요.</p>' + itemList(byKind(items, "주간 요약"), "요약을 추가해 회의에서 공유할 내용을 정리해 주세요."), (aiOn() ? button("AI 초안", 'data-ai-brief="1" title="AI(KRAFTON Raon · Workers AI)로 이번 주 기록을 요약한 초안을 만들어요"', "small ghost") : "") + add("주간 요약", "", "요약 추가")),
    panel("파트별 현황", `<div class="part-list">${parts}</div>`, open("parts", "파트 보드")),
    panel("주요 결정 사항", itemList(byKind(items, "주요 결정")), add("주요 결정")),
    panel("미해결 이슈", itemList(issues), open("issues")),
    panel("협업 확인 필요", itemList(outstanding(byKind(items, "협업 확인"))), open("collab")),
    panel(priorityKind, itemList(byKind(items, priorityKind)), open("priorities")),
    panel("팀원별 현황", `<div class="part-list">${state.data.people.map(({ id, name }) => `<button type="button" class="small" data-person-filter="${esc(id)}"><strong>${esc(name)}</strong><span>${tasks.filter((x2) => assigned(x2, id)).length}건</span></button>`).join("")}</div>`, open("people", "팀원별 업무"))
  );
}
function options(items, selected, placeholder) {
  const rows = items.map((value) => typeof value === "string" ? { id: value, name: value } : value);
  return (placeholder ? `<option value="">${esc(placeholder)}</option>` : "") + rows.map(({ id, name }) => `<option value="${esc(id)}" ${id === selected ? "selected" : ""}>${esc(name)}</option>`).join("");
}
var filter = (key, label, items, defaultValue) => `<select aria-label="${label}" data-filter="${key}">${options(
  items,
  state.filters[key] || defaultValue,
  defaultValue ? "" : label
)}</select>`;
var textFilter = (key, label) => `<label>${label}<input type="date" data-filter="${key}" value="${esc(state.filters[key])}"></label>`;
var searchControls = (placeholder) => `<input type="search" id="search" aria-label="${placeholder}" placeholder="${placeholder}" value="${esc(state.filters.q)}"><button class="small">검색</button>${button("초기화", 'id="resetFilters"', "small ghost")}`;
var taskBoardScope = () => state.filters.scope || "project";
function boards(items, isPart) {
  const key = isPart ? "part" : "person";
  const groups = isPart ? state.data.parts : state.data.people;
  const f = state.filters;
  const query = (f.q || "").toLocaleLowerCase();
  const scope = taskBoardScope();
  const sort = f.sort || "due";
  const todayDate = today();
  const filtered = scopedTasks(scope, state.project?.tasks || [], workInWeek(items, state.week)).filter((item) => (!f.group || (isPart ? (item.part || "-") === f.group : f.group === "-" ? !item.person && !item.coowners?.length : assigned(item, f.group))) && (!f.cross || (isPart ? f.cross === "-" ? !item.person && !item.coowners?.length : assigned(item, f.cross) : (item.part || "-") === f.cross)) && (!f.workType || typeOf(item) === f.workType) && (!f.status || item.status === f.status) && (!f.priority || item.priority === f.priority) && (!f.category || item.category === f.category) && (!f.milestone || (item.milestoneId || "unassigned") === f.milestone) && (!f.deadline || matchesDeadline(item, f.deadline, todayDate)) && (!query || [item.title, item.note, item.evidence].filter(Boolean).join(" ").toLocaleLowerCase().includes(query)));
  const unassigned = { id: "-", name: isPart ? "파트 미지정" : "담당 미지정" };
  const visible = [...groups, unassigned].filter((group) => !f.group || f.group === group.id);
  const toolbar = `<form id="filterForm" class="toolbar board-filters">
    ${filter("scope", "업무 조회 범위", taskScopes, scope)}
    ${filter("group", isPart ? "전체 파트" : "전체 팀원", [...groups, unassigned])}
    ${filter("cross", isPart ? "전체 담당자" : "전체 파트", [...isPart ? state.data.people : state.data.parts, { id: "-", name: "미지정" }])}
    ${filter("workType", "개발\xB7운영 전체", ["개발", "운영"])}${filter("status", "전체 상태", taskStatuses)}
    ${filter("priority", "전체 우선순위", priorities)}${filter("category", "전체 업무 유형", categories)}
    ${filter("milestone", "전체 마일스톤", [{ id: "unassigned", name: "마일스톤 미지정" }, ...projectUI.milestoneOptions()])}
    ${filter("deadline", "전체 마감", [{ id: "soon", name: "마감 임박" }, { id: "overdue", name: "기한 초과" }, { id: "unset", name: "마감일 미정" }])}
    ${filter("sort", "정렬", taskSorts, sort)}${searchControls("태스크 검색")}
  </form>`;
  const view = boardView();
  const hideEmpty = getPref("hideEmpty", "1") === "1" && !f.group;
  const panels = view === "kanban" ? [] : visible.map(({ id, name, position: role }) => {
    const inGroup = (item) => isPart ? (item.part || "-") === id : id === "-" ? !item.person && !item.coowners?.length : assigned(item, id);
    const records = filtered.filter(inGroup);
    if (hideEmpty && !records.length) return "";
    const counts = ["완료", "진행 중", "지연"].map((value) => badge(`${value} ${taskCount(records, value)}`, badgeStyles[value])).join("");
    const completion = progress((state.project?.tasks || []).filter(inGroup));
    const percent = completion.total ? `프로젝트 업무 완료율 ${completion.percent}% \xB7 ${completion.done}/${completion.total}건` : "프로젝트 업무 미등록";
    const controls = (!isPart && id !== "-" ? button("스크럼", `data-person-scrum="${esc(id)}"`, "small ghost", "sources") : "") + add(task, `data-${key}="${id === "-" ? "" : esc(id)}"`, "태스크 추가");
    const list = view === "compact" ? workList(sortItems(records, sort), "조건에 맞는 태스크가 없어요.") : isPart ? itemList(records, "조건에 맞는 태스크가 없어요.", sort) : ["개발", "운영"].filter((type) => !f.workType || type === f.workType).map((type) => `<section class="board-group"><h3>${type} 업무</h3>${itemList(records.filter((item) => typeOf(item) === type), "조건에 맞는 태스크가 없어요.", sort)}</section>`).join("");
    return `<section class="panel board-card"><header class="board-heading">
      <div class="section-title"><div class="board-identity"><span class="board-icon">${icon(isPart ? "parts" : "people")}</span>
        <div><h2>${esc(name)}</h2>${role ? `<p class="meta board-role">${esc(role)}</p>` : ""}</div></div>${panelActions(controls)}</div>
      <div class="counts">${counts}${badge(percent)}</div></header><div class="board-list">${list}</div></section>`;
  });
  if (!isPart && !groups.length) panels.unshift(panel("팀원 등록", empty("팀원을 추가하면 담당 업무를 사람별로 모아 볼 수 있어요."), open("settings", "팀원 설정")));
  const shownPanels = panels.filter(Boolean);
  const hiddenCount = visible.length - shownPanels.length;
  const caption = scope === "week" ? range(state.week) : taskScopes.find((entry) => entry.id === scope).name;
  const quickDefaults = isPart ? { part: f.group && f.group !== "-" ? f.group : "", person: f.cross && f.cross !== "-" ? f.cross : "" } : { person: f.group && f.group !== "-" ? f.group : "", part: f.cross && f.cross !== "-" ? f.cross : "" };
  const body = view === "kanban" ? kanban(filtered, sort) : grid(...shownPanels) + (view !== "kanban" && hideEmpty && hiddenCount > 0 ? `<p class="meta board-hidden-note">조건에 맞는 태스크가 없는 ${isPart ? "파트" : "팀원"} ${hiddenCount}곳을 숨겼어요.</p>` : "");
  return hero(isPart ? "파트별 보드" : "팀원별 담당 업무", "조회 범위와 마일스톤을 선택해 개발\xB7운영 태스크를 확인합니다.", false, caption) + quickAddForm(quickDefaults) + toolbar + (scope !== "week" && !state.project ? (state.projectError ? empty(state.projectError) : loader("프로젝트 업무를 불러오는 중이에요.")) : "") + `<div class="row task-batch-actions">${viewSwitch(view)}
      <label class="inline-check"><input type="checkbox" data-board-hide ${getPref("hideEmpty", "1") === "1" ? "checked" : ""}> 빈 그룹 숨기기</label>
      <span class="flex"></span>${workspaceTools.addBatchButton()}
      ${view === "cards" ? button("상세 모두 펼치기", 'data-expand-tasks="open"', "small ghost") + button("상세 모두 접기", 'data-expand-tasks="close"', "small ghost") : ""}</div>` + `<p class="meta board-count" role="status">조건에 맞는 태스크 ${filtered.length}건</p>` + body;
}
function compare(current, previous) {
  const oldBySeries = new Map(previous.map((item) => [item.series, item]));
  const newBySeries = new Map(current.map((item) => [item.series, item]));
  const fields = ["title", "kind", "status", "priority", "part", "person", "category", "workType", "start", "due", "note", "evidence", "link", "source", "coowners", "collabPeople", "collabParts", "relatedTasks", "milestoneId", "goalId"];
  const comparisonLabels = { ...labels, workType: "개발\xB7운영 유형", start: "시작일", coowners: "공동 담당", collabPeople: "협업 팀원", collabParts: "협업 파트", relatedTasks: "연결 태스크", milestoneId: "목표 마일스톤", goalId: "파트 목표" };
  const value = (key, val) => Array.isArray(val) ? val.map((id) => key === "collabParts" ? groupName(state.data.parts, id) : key === "relatedTasks" ? find(state.data.taskRefs, id)?.title || "연결 태스크" : nameOf(id)).join(", ") || "없음" : key === "milestoneId" ? projectUI.taskName(val) || "미지정" : key === "goalId" ? (state.data.goals || []).find((g) => g.id === val)?.title || (val ? "보관된 목표" : "미지정") : key === "part" ? groupName(state.data.parts, val) : key === "person" ? groupName(state.data.people, val) : key === "source" ? find(state.data.refs, val)?.title || "없음" : val || "없음";
  const changed = current.flatMap((item) => {
    const old = oldBySeries.get(item.series);
    if (!old) return [];
    const keys = fields.filter((key) => JSON.stringify(old[key] || "") !== JSON.stringify(item[key] || ""));
    if (!keys.length) return [];
    return [`<article class="item"><div class="row"><strong>${esc(item.title)}</strong><span class="flex"></span>${canEdit(item) ? button("수정", `data-edit="${esc(item.id)}"`, "small ghost") : ""}</div>${keys.map((key) => `<p><span class="meta">${comparisonLabels[key]}</span> ${esc(value(key, old[key]))} \u2192 ${esc(value(key, item[key]))}</p>`).join("")}</article>`];
  });
  const priorOnly = previous.filter((item) => !newBySeries.has(item.series));
  const deltas = state.data.parts.map((part) => {
    const counts = (list) => byKind(list, task).filter((x2) => x2.part === part.id);
    const format = (status) => `${taskCount(counts(previous), status)} \u2192 ${taskCount(counts(current), status)}`;
    return `<tr><th scope="row">${esc(part.name)}</th>${["완료", "진행 중", "지연"].map((status) => `<td>${format(status)}</td>`).join("")}</tr>`;
  }).join("");
  return hero("지난주 비교", `${range(previousWeek())}와 비교합니다. 이어온 기록의 상태와 우선순위 변경을 확인할 수 있어요.`) + panel("파트별 작업 건수", `<div class="table-wrap"><table><thead><tr><th scope="col">파트</th><th scope="col">완료</th><th scope="col">진행 중</th><th scope="col">지연</th></tr></thead><tbody>${deltas}</tbody></table></div>`) + `<div class="compare-grid">${grid(
    panel("이어온 기록의 변경", changed.join("") || empty("이어온 기록에서 변경된 항목이 없어요.")),
    panel("이번 주 신규 기록", itemList(current.filter((item) => !oldBySeries.has(item.series)))),
    panel("이번 주로 이어오지 않은 기록", priorOnly.length ? priorOnly.map((item) => `<div class="item row"><strong>${esc(item.title)}</strong>${badge(item.status, badgeStyles[item.status])}<span class="flex"></span>${canEdit(item) ? button("이번 주에 이어오기", `data-carry="${esc(item.id)}"`) : ""}</div>`).join("") : empty("이어올 지난주 기록이 없어요.")),
    panel("지난주 기록", itemList(previous), button("지난주 열기", `data-week="${previousWeek()}"`))
  )}</div>`;
}
function directory() {
  const manage = (kind, title, label) => panel(title, state.data[kind].map((entry) => {
    const team = kind === "people";
    const detail = team ? [entry.position, entry.operations?.length ? "운영 \xB7 " + entry.operations.join(", ") : "", entry.development?.length ? "개발 \xB7 " + entry.development.join(", ") : "", entry.email || (isManager() ? "이메일 미등록" : ""), roleLabel(entry), entry.active ? "활성" : "미활성"].filter(Boolean).join(" / ") : "";
    const allowed = isManager() && (!team || state.data.viewer.role === "owner" || entry.access_role === "member");
    return `<div class="item row"><strong>${esc(entry.name)}</strong><span class="meta">${esc(detail)}</span><span class="flex"></span>${allowed ? button("수정", `data-directory="${kind}" data-id="${esc(entry.id)}" aria-label="${esc(entry.name)} 수정"`, "small ghost") : ""}</div>`;
  }).join("") || empty("등록된 항목이 없어요."), isManager() ? button(`\uFF0B ${label} 추가`, `data-directory="${kind}"`) : "");
  const settings = isManager() ? panel("프로젝트 설정 및 백업", empty("프로젝트·팀 이름, 근거 정책과 주요 결정 확정 권한을 설정하고 전체 기록을 내려받아요."), `<div class="row">${button("프로젝트 설정", 'id="projectSettings"')}${button("전체 JSON 백업", 'id="backup"')}${button("증빙 포함 ZIP 백업", 'id="backupZip"')}</div>`) : "";
  return hero("팀\xB7파트 설정", "직책, 운영 역할, 개발 담당과 계정 권한을 확인합니다.") + grid(manage("people", "팀원과 역할", "팀원"), manage("parts", "업무 파트", "파트")) + (isManager() ? '<div class="signups">' + workspaceTools.signupView() + "</div>" : "") + settings;
}
function archive() {
  const records = state.project?.archived || state.data.archived;
  return hero("보관함", "전체 기간에 보관된 기록을 조회하고 복구합니다.", false, "전체 누적 기록") + panel("보관된 기록", (state.projectError ? empty(state.projectError) : "") + (records.length ? records.map((item) => `<div class="item row"><strong>${esc(item.title)}</strong><span class="meta">${esc(item.kind)} \xB7
        ${esc(dateLabel(item.week) || "주차 미배정")} \xB7 ${esc(timeOf(item.deletedAt))}</span><span class="flex"></span>
        ${button("복구", `data-restore="${esc(item.id)}"`)}</div>`).join("") : empty("보관된 기록이 없어요."))) + scrumUI.archivePanel();
}
function legacyScrum(current) {
  const f = state.filters;
  const kinds2 = Object.keys(scrum);
  const scope = f.scope || "all";
  const sort = f.sort || "newest";
  const query = (f.q || "").toLocaleLowerCase();
  const records = scope === "week" ? current : state.project?.records || [];
  const shown = records.filter((item) => {
    const date = recordDate(item);
    const matchesText = !query || [item.title, item.note, item.evidence, ...Object.keys(scrum[item.kind] || {}).map((key) => item[key])].filter(Boolean).join(" ").toLocaleLowerCase().includes(query);
    return (!f.scrumPerson || item.person === f.scrumPerson) && (!f.author || item.createdBy === f.author) && (scope !== "period" || (!f.from || date && date >= f.from) && (!f.to || date && date <= f.to)) && matchesText;
  });
  const filters = `<form id="filterForm" class="toolbar record-query">
    ${filter("scope", "기록 조회 범위", [{ id: "all", name: "전체 기간" }, { id: "week", name: "선택 주간" }, { id: "period", name: "기간 지정" }], scope)}
    ${scope === "period" ? textFilter("from", "시작일") + textFilter("to", "종료일") : ""}
    ${filter("recordKind", "전체 기록 유형", kinds2)}${filter("author", "전체 작성자", state.data.people)}
    ${filter("scrumPerson", "전체 담당 팀원", state.data.people)}
    ${filter("sort", "기록 정렬", [{ id: "newest", name: "최신순" }, { id: "oldest", name: "오래된순" }], sort)}
    ${searchControls("제목\xB7본문 검색")}</form>`;
  const dateError = scope === "period" && f.from && f.to && f.from > f.to;
  return filters + (scope !== "week" && state.projectError ? empty(state.projectError) : "") + (dateError ? empty("종료일을 시작일과 같거나 이후로 선택해 주세요.") : grid(...kinds2.filter((kind) => !f.recordKind || kind === f.recordKind).map((kind) => panel(
    kind,
    itemList(byKind(shown, kind), "조회 조건에 맞는 기록이 없어요.", sort)
  ))));
}
function kindsView(current, screen) {
  const kind = screenKinds[screen];
  const cumulative = ["issues", "collab"].includes(screen);
  const scope = cumulative ? state.filters.scope || "all" : "week";
  const all = byKind(scope === "all" ? state.project?.records || [] : current, kind);
  const views = {
    issues: ["미해결 이슈", "지연 원인과 다음 조치, 담당 팀원을 정리합니다.", all.filter((x2) => !["완료", "취소"].includes(x2.status)), "해결된 이슈"],
    collab: ["협업 확인 필요", "다른 파트의 확인이 필요한 항목과 합의된 내용을 기록합니다.", all.filter(unclosed), "확인된 항목"],
    priorities: [priorityKind, `대상 주간 ${range(shift(state.week, 7))}`, all, ""]
  };
  const [title, desc, pending, closedTitle] = views[screen];
  const closed = all.filter((x2) => !pending.includes(x2));
  const selector = cumulative ? `<form class="toolbar">${filter(
    "scope",
    "기록 조회 범위",
    [{ id: "all", name: screen === "issues" ? "전체 미해결" : "전체 기간" }, { id: "week", name: "선택 주간" }],
    scope
  )}</form>` : "";
  return hero(title, desc, false, scope === "all" ? "프로젝트 전체" : range(state.week)) + selector + (scope === "all" && state.projectError ? empty(state.projectError) : "") + panel(title, itemList(pending), add(kind)) + (closedTitle && closed.length && (screen !== "issues" || scope === "week") ? panel(closedTitle, itemList(closed)) : "");
}
function render() {
  updateMenu();
  if (!state.data || state.loading) return;
  const current = state.data.items.filter((x2) => x2.week === state.week);
  const old = state.data.items.filter((x2) => x2.week === previousWeek());
  applyBrand(state.data.settings);
  const setupMode = !state.data.settings.setup_done;
  $("workspace").classList.toggle("setup-mode", setupMode);
  if (setupMode) {
    if (!$("setupForm")) $("view").innerHTML = setupView();
    state.renderedDate = today();
    state.needsRender = false;
    return;
  }
  renderReleaseBar();
  const views = {
    home: homeView,
    add: addView,
    inbox: inboxView,
    me: meView,
    mine: myWork,
    news: newsView,
    summary: () => summary(current, old),
    pulse: pulseView,
    approvals: approvalsView,
    goals: goalsView,
    investor: investorView,
    kudos: kudosView,
    rewards: rewardsView,
    design: designView,
    perks: perksView,
    billing: billingView,
    product: productView,
    present: presentView,
    opportunities: opportunitiesView,
    import: importView,
    launch: launchView,
    myrecord: myRecordView,
    parts: () => boards(current, true),
    people: () => boards(current, false),
    compare: () => compare(current, old),
    settings: directory,
    archive,
    finance: finance.view,
    daily: () => scrumUI.view(() => legacyScrum(current)),
    sources: () => meetingUI.view(current)
  };
  $("viewer").textContent = state.data.viewer.name + " \xB7 " + roleLabel(state.data.viewer);
  const scroll = window.scrollY;
  $("view").innerHTML = !screenOn(state.screen) ? state.screen === "billing" ? panel("요금제·결제", empty("워크스페이스 소유자만 요금제를 바꿀 수 있어요.")) : planLockedView(state.screen)
    : views[state.screen]?.() ?? kindsView(current, state.screen);
  if (state.screen === "daily") window.scrollTo(0, scroll);
  state.renderedDate = today();
  state.needsRender = false;
  projectUI.renderDrawer();
}
var field = (title, control, wide = false) => `<label class="${wide ? "wide" : ""}">${esc(title)}${control}</label>`;
var input = (key, value, attrs = "") => `<input name="${esc(key)}" value="${esc(value)}" ${attrs}>`;
var select = (key, list, value, placeholder) => `<select name="${key}">${options(list, value, placeholder)}</select>`;
var submitEditor;
var saving = false;
function modal(title, fields, action, submitLabel = "저장") {
  delete $("editor").dataset.design;
  $("modalTitle").textContent = title;
  $("fields").innerHTML = fields;
  $("editorError").hidden = true;
  $("editor").querySelector(".dialog-actions").hidden = !action;
  submitEditor = action;
  $("save").textContent = submitLabel;
  $("save").classList.toggle("finance-danger", ["삭제 확인", "영구 삭제", "증빙 삭제 확인"].includes(submitLabel));
  if (!$("editor").open) $("editor").showModal();
  $("fields").querySelector("input,select")?.focus();
}
var check = (key, active, disabled = false) => `<input type="checkbox" name="${key}" ${active ? "checked" : ""} ${disabled ? "disabled" : ""}>`;
var multiple = (key, entries, values = []) => `<select name="${key}" multiple>${entries.map((x2) => `<option value="${esc(x2.id)}" ${values.includes(x2.id) ? "selected" : ""}>${esc(x2.name)}</option>`).join("")}</select>`;
var area = (key, value, max = 2e3) => `<textarea name="${key}" maxlength="${max}">${esc(value)}</textarea>`;
var multiKeys = ["coowners", "collabPeople", "collabParts", "relatedTasks", "lead_parts"];
var listNames = (value) => (value || "").split(/[,\n]/).map((x2) => x2.trim()).filter(Boolean);
function edit(item = {}, mode = "new", origin) {
  const boardPart = state.screen === "parts" ? state.filters.group : state.screen === "people" ? state.filters.cross : "";
  const boardPerson = state.screen === "people" ? state.filters.group : state.screen === "parts" ? state.filters.cross : "";
  const kind = item.kind || screenKinds[state.screen] || task;
  const isScrum = Boolean(scrum[kind]);
  const defaultDate = monday(today()) === state.week ? today() : state.week;
  const x2 = { ...{ kind, week: state.week, date: defaultDate, status: "미확정", priority: "미지정", part: boardPart === "-" ? "" : boardPart, person: boardPerson === "-" ? "" : boardPerson, category: "개발", workType: "개발" }, ...item };
  if (mode === "new" && kind === task && state.filters.scope === "unassigned") x2.week = null;
  if (!item.workType && item.category && item.category !== "개발") x2.workType = "운영";
  if (mode === "new" && x2.part === "p7") {
    x2.category = "기타 운영";
    x2.workType = "운영";
  }
  if (mode === "carry") Object.assign(x2, { week: state.week, date: defaultDate, status: "미확정", evidence: "", link: "", source: "" });
  if (mode === "duplicate") Object.assign(x2, {
    week: state.week,
    date: defaultDate,
    status: "미확정",
    title: [...x2.title].slice(0, 153).join("") + " (복사본)",
    start: "",
    due: "",
    evidence: "",
    link: "",
    source: ""
  });
  if (isScrum && (!x2.person || !isManager())) x2.person = state.data.viewer.id;
  const refs = state.data.refs.filter((r) => r.id !== x2.id).map((r) => ({ id: r.id, name: `${dateLabel(r.week)} \xB7 ${r.kind} \xB7 ${r.title}` }));
  const taskRefs = state.data.taskRefs.filter((r) => r.id !== x2.id).map((r) => ({ id: r.id, name: `${dateLabel(r.week) || "주차 미배정"} \xB7 ${r.title}` }));
  if (origin) {
    x2.kind = task;
    x2.week = origin.week;
    x2.status = origin.status === "진행 중" ? "진행 중" : "미확정";
    x2.source = "";
    x2.relatedTasks = [];
  }
  const lockedKind = Boolean(origin || x2.linkedTaskId || x2.sourceSummaryId);
  const kindNames = {
    "주간 요약": "이번 주 요약 \xB7 목표\xB7공지\xB7결정 사항",
    "태스크": "태스크 \xB7 실제 개발\xB7운영 업무",
    "오전 스크럼": "오전 스크럼 \xB7 개인 업무 공유",
    "저녁 스크럼": "저녁 스크럼 \xB7 개인 업무 공유"
  };
  const kindOptions = kinds.filter((id) => id !== "회의록" && (!scrum[id] || mode === "edit" && id === x2.kind)).map((id) => ({ id, name: kindNames[id] || id }));
  const canArchive = mode === "edit" && (isManager() || x2.createdBy === state.data.viewer.id);
  modal(
    origin ? "주간 요약에서 태스크 만들기" : mode === "edit" ? "기록 수정" : mode === "carry" ? "이번 주에 이어오기" : mode === "duplicate" ? "태스크 복제" : kind + " 추가",
    (mode === "carry" ? '<p class="meta wide">지난주 기록과 연결됩니다. 이번 주의 상태와 근거를 입력해 주세요.</p>' : "") + (origin ? `<p class="meta wide">원본 요약 \xB7 ${esc(origin.title)}<br>제목, 내용, 담당자와 일정을 가져왔어요. 저장하면 원본에 태스크가 연결됩니다.</p>` : "") + field("제목 *", input("title", x2.title, 'required maxlength="160"'), true) + field("기록 유형", select("kind", kindOptions, x2.kind).replace("<select ", lockedKind ? "<select disabled " : "<select ")) + field("기준 주 (월요일)", input("week", x2.week, `type="date" ${origin || mode === "carry" ? "readonly" : ""}`)) + `<div class="wide"><p class="meta" id="recordKindHint"></p></div>` + field("상태", select("status", taskStatuses, x2.status)) + field("담당 팀원 \xB7 선택", select("person", state.data.people, x2.person, "미지정")) + `<div id="driField">${field("최종 책임자(DRI) \xB7 선택", select("dri", state.data.people.filter((p) => p.active || p.id === x2.dri), x2.dri, "담당 팀원과 같음"))}</div>` + field("목표 완료일 \xB7 선택", input("due", x2.due, 'type="date"')) + '<p class="meta wide evidence-hint" id="evidenceHint" hidden></p><div class="wide" id="scrumFields"></div>' + field("내용 및 다음 조치 \xB7 선택", area("note", x2.note, 12e3), true) + `<details class="wide record-options"><summary>상세 설정 \xB7 파트, 마일스톤${goalsOn() ? ", 목표" : ""}, 우선순위, 협업 및 근거</summary><div class="record-options-grid">
      <div id="taskMilestoneField">${state.project ? field("목표 마일스톤", select("milestoneId", projectUI.milestoneOptions(), x2.milestoneId, "미지정")) : ""}</div>
      <div id="taskGoalField">${goalsOn() ? field("파트 목표", select("goalId", [...goalOptions(), ...x2.goalId && !goalOptions().some((g) => g.id === x2.goalId) ? [{ id: x2.goalId, name: "보관된 목표" }] : []], x2.goalId, "미지정")) : ""}</div>
      ${field("담당 파트", select("part", state.data.parts, x2.part, "미지정"))}
      ${field("업무 유형", select("workType", ["개발", "운영"], x2.workType))}
      ${field("시작일", input("start", x2.start, 'type="date"'))}
      ${field("우선순위", select("priority", priorities, x2.priority))}
      ${field("업무 분류", select("category", categories, x2.category))}
      ${field("기록일", input("date", x2.date, 'type="date"'))}
      ${field("근거 기록", select("source", refs, x2.source, "회의록\xB7스크럼\xB7태스크 기록"))}
      ${field("공동 담당자", multiple("coowners", state.data.people, x2.coowners))}
      ${field("협업 필요 팀원", multiple("collabPeople", state.data.people, x2.collabPeople))}
      ${field("협업 필요 파트", multiple("collabParts", state.data.parts, x2.collabParts))}
      ${origin ? "" : field("연결 태스크", multiple("relatedTasks", taskRefs, x2.relatedTasks))}
      <p class="meta wide">여러 항목은 Ctrl 또는 \u2318 키로 선택할 수 있어요.</p>
      ${field("근거 메모", input("evidence", x2.evidence, 'maxlength="500"'), true)}
      ${evidenceChips()}
      ${field("관련 자료 링크", input("link", x2.link, 'type="url" maxlength="1000" placeholder="https://"'), true)}
      <label class="inline-check wide">${check("keepPrivate", x2.keepPrivate)} 개인 기록 내보내기에서 제외 (팀 안에서만 보관)</label>
    </div></details>` + (canArchive ? '<div class="wide">' + button("보관함으로 이동", 'id="archiveRecord"') + "</div>" : ""),
    async (values) => {
      values.week = values.week ? monday(values.week) : null;
      if (lockedKind) values.kind = x2.kind;
      if (needsEvidence(values, evidencePolicy()) && !values.source && !values.link && !values.evidence) {
        $("fields").querySelector(".record-options").open = true;
        $("fields").querySelector("[name=evidence]").focus();
        throw Error("확정 또는 완료의 근거를 기록해 주세요.");
      }
      if (origin) return rpc("gs_link_weekly_task", { input: { summary_id: origin.id, version: origin.version, task: values } });
      return api("/api/records", { ...values, id: mode === "edit" ? x2.id : void 0, version: mode === "edit" ? x2.version : 0, carryFrom: mode === "carry" ? x2.id : void 0 });
    }
  );
  if (kind === task) $("editor").dataset.design = "task";
  const kindInput = $("fields").querySelector("[name=kind]");
  const personInput = $("fields").querySelector("[name=person]");
  const weekInput = $("fields").querySelector("[name=week]");
  const statusInput = $("fields").querySelector("[name=status]");
  const milestoneField = $("taskMilestoneField");
  function updateScrum() {
    const holder = $("scrumFields");
    const saved = Object.fromEntries([...holder.querySelectorAll("[name]")].map((el) => [el.name, el.value]));
    Object.assign(x2, saved);
    const fields = scrum[kindInput.value] || {};
    const isTask = kindInput.value === task;
    weekInput.required = !isTask || Boolean(origin) || mode === "carry";
    milestoneField.hidden = !isTask || !state.project;
    $("taskGoalField").hidden = !isTask;
    const goalInput = $("taskGoalField").querySelector("select");
    if (goalInput) goalInput.disabled = !isTask;
    $("driField").hidden = !driKinds.includes(kindInput.value);
    const milestoneInput = milestoneField.querySelector("select");
    if (milestoneInput) milestoneInput.disabled = !isTask;
    const cancelStatus = Array.from(statusInput.options).find((option) => option.value === "취소");
    cancelStatus.hidden = cancelStatus.disabled = !isTask;
    if (!isTask && statusInput.value === "취소") statusInput.value = "미확정";
    $("recordKindHint").textContent = {
      "주간 요약": "목표, 공지와 회의 결정 사항을 공유해요.",
      "태스크": weekInput.required ? "개발\xB7운영 태스크가 선택 주간에 집계돼요." : "기준 주를 비우면 주차 미배정 업무로 저장돼요.",
      "오전 스크럼": "팀원별 오늘의 목표와 예정 업무를 공유해요.",
      "저녁 스크럼": "팀원별 완료 업무와 남은 이슈를 공유해요."
    }[kindInput.value] || "";
    if (scrum[kindInput.value]) {
      $("fields").querySelector(".record-options").open = true;
      if (!isManager() || !personInput.value) personInput.value = state.data.viewer.id;
    }
    holder.innerHTML = Object.entries(fields).map(([key, label]) => field(label, area(key, x2[key]), true)).join("");
  }
  const categoryInput = $("fields").querySelector("[name=category]");
  function updateEvidenceHint() {
    const hint = $("evidenceHint");
    const required = needsEvidence({ kind: kindInput.value, status: statusInput.value, category: categoryInput.value }, evidencePolicy());
    hint.hidden = !required;
    hint.textContent = required ? "이 상태로 저장하려면 근거가 필요해요. 상세 설정에서 근거 메모·링크·근거 기록 중 하나를 남겨 주세요." : "";
  }
  kindInput.onchange = () => {
    updateScrum();
    updateEvidenceHint();
  };
  statusInput.addEventListener("change", updateEvidenceHint);
  categoryInput.addEventListener("change", updateEvidenceHint);
  updateScrum();
  updateEvidenceHint();
  if (canArchive) $("archiveRecord").onclick = async () => {
    if (!window.confirm("이 기록을 보관함으로 옮길까요? 나중에 복구할 수 있어요.")) return;
    try {
      await rpc("gs_archive_record", { record_id: x2.id, expected: x2.version, restore: false });
      $("editor").close();
      await refresh(false, true);
    } catch (error) {
      showEditorError(error.message);
    }
  };
}
function linkSummary(summary2) {
  const existing = state.data.taskRefs.filter((r) => r.week === summary2.week);
  const previous = (summary2.relatedTasks || []).find((id) => existing.some((r) => r.id === id));
  modal(
    "주간 요약 \xB7 태스크 만들기\xB7연결",
    `<p class="wide"><strong>${esc(summary2.title)}</strong></p>
     <p class="meta wide">요약 한 건에 태스크 하나를 연결합니다. 요약은 원래 위치에 보존돼요.</p>
     <div class="row wide">${previous ? "" : button("새 태스크 만들기", 'id="createFromSummary"', "small primary")}</div>` + (existing.length ? field("같은 주의 기존 태스크", select(
      "task_id",
      existing.map((r) => ({ id: r.id, name: r.title })),
      previous,
      "태스크 선택"
    ).replace("<select ", "<select required "), true) : ""),
    existing.length ? (values) => rpc("gs_link_weekly_task", { input: { summary_id: summary2.id, version: summary2.version, task_id: values.task_id } }) : void 0,
    "기존 태스크 연결"
  );
  const create = $("createFromSummary");
  if (create) create.onclick = () => edit({ ...summary2, id: void 0, kind: task }, "from-summary", summary2);
}
function editDirectory(kind, id) {
  const entry = find(state.data[kind], id);
  const person = kind === "people", owner = entry?.access_role === "owner";
  const accessEditable = state.data.viewer.role === "owner" && !owner;
  modal(
    (person ? "팀원" : "파트") + (entry ? " 수정" : " 추가"),
    field("이름 또는 활동명", input("name", entry?.name, 'required maxlength="80"'), true) + (person ? field("계정 이메일", input("email", entry?.email, `type="email" maxlength="254" ${owner ? "readonly" : ""}`), true) + field("팀 내 직책", input("position", entry?.position, 'maxlength="100"')) + field("계정 활성화", check("active", entry?.active, owner)) + field("팀 운영 역할", area("operations", entry?.operations?.join(", ")), true) + field("개발 담당 파트", area("development", entry?.development?.join(", ")), true) + field("리드로 맡은 파트", multiple("lead_parts", state.data.parts, entry?.lead_parts || []), true) + '<p class="meta wide">리드는 맡은 파트의 주요 결정을 확정하고 그 파트 기록을 수정할 수 있어요. 마일스톤·예산·팀 설정은 관리자만 바꿔요.</p>' + (accessEditable ? field("사이트 권한", select("access_role", [{ id: "member", name: "일반 팀원" }, { id: "admin", name: "공동 관리자" }], entry?.access_role || "member")) : "") + '<p class="meta wide">역할을 여러 개 지정하려면 쉼표나 줄바꿈으로 구분해 주세요. 이메일은 팀원이 인증한 주소와 일치해야 해요.</p>' : ""),
    (values) => api("/api/directory", {
      ...values,
      kind,
      id: entry?.id,
      version: entry?.version || 0,
      ...person ? {
        operations: listNames(values.operations),
        development: listNames(values.development),
        active: owner || values.active === "on",
        access_role: owner ? "owner" : values.access_role || "member"
      } : {}
    })
  );
}
function editSettings() {
  const settings = state.data.settings;
  modal(
    "프로젝트 설정",
    field("팀 유형", select("preset", Object.entries(presets).map(([id, p]) => ({ id, name: `${p.name} — ${p.desc}` })), currentPreset()), true) +
      field("프로젝트 이름", input("title", settings.title, 'required maxlength="80"'), true) + field("팀 이름", input("brand", settings.brand, 'required maxlength="60"'), true) + field("완료·확정 근거 정책", select("evidence_policy", evidencePolicies, settings.evidence_policy || "strict"), true) + field("일반 팀원의 주요 결정 확정 허용", check("members_confirm_decisions", settings.members_confirm_decisions), true) +
      `<fieldset class="wide settings-ai"><legend>AI 제안함</legend><p class="meta">제안은 받는 사람이 고르기 전까지 기록을 바꾸지 않아요.</p>${Object.entries(suggestionKinds).map(([kind, info]) => `<label class="settings-ai-row">${check("ai_kind_" + kind, settings.ai_kinds?.[kind] !== false)}<span><strong>${esc(info.label)}</strong><small class="meta">${esc(info.desc)}</small></span></label>`).join("")}</fieldset>` +
      field("AI 사용 범위", select("ai_provider", [{ id: "auto", name: "KRAFTON Raon 우선, 안 되면 Workers AI" }, { id: "workers", name: "Workers AI만 사용 (기록을 KRAFTON API로 보내지 않음)" }], settings.ai_provider || "auto"), true),
    (values) => rpc("gs_save_settings", { input: {
      preset: values.preset, title: values.title, brand: values.brand, evidence_policy: values.evidence_policy, members_confirm_decisions: values.members_confirm_decisions === "on",
      ai_kinds: Object.fromEntries(Object.keys(suggestionKinds).map((kind) => [kind, values["ai_kind_" + kind] === "on"])), ai_provider: values.ai_provider
    } })
  );
}
function showEditorError(message) {
  $("editorError").textContent = message;
  $("editorError").hidden = false;
  $("editorError").scrollIntoView({ block: "nearest" });
}
async function exportBackup() {
  const data = await rpc("gs_export");
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "workspace-backup-" + today() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
function readHash() {
  const id = location.hash.slice(1);
  if (id === "mine") return "home";
  if (screens.some(([screen]) => screen === id) || memberScreenIds.includes(id)) return id;
  return "home";
}
function go(screen, filters = {}) {
  state.screen = screen;
  state.filters = filters;
  if (location.hash !== `#${screen}`) history.pushState(null, "", `#${screen}`);
  if (needsFullData(screen)) {
    refresh(true);
  } else {
    render();
    loadCurrentExtras();
  }
  document.querySelector("[aria-current=page]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  window.scrollTo(0, 0);
}
function loadCurrentExtras() {
  if (!state.data) return;
  syncPushLang();
  const fin = planAllows("finance");
  if (state.screen === "finance" && fin) finance.load();
  if (state.screen === "billing") loadBilling(true);
  if (state.screen === "product") loadProducts(true);
  if (state.screen === "present") loadPresentations(true);
  if (state.screen === "opportunities") loadOpportunities(true);
  if (state.screen === "import" && isManager()) loadImports(true);
  if (state.screen === "launch" && isManager()) loadLaunch(true);
  if (state.screen === "myrecord") { loadMyRecord(true); loadReflections(true); mrLinks = null; mrLog = null; }
  if (usesScrum() && !state.scrumData && !state.scrumError) refresh();
  // Back on a member tab with full data: reload through gs_home (suggestions, fresh counts).
  if (homeScreen() && !state.data.partial && !state.loading) refresh();
  if (state.screen === "settings" && isManager()) workspaceTools.loadQueue();
  if (state.screen === "kudos") loadRecognition(true);
  if (state.screen === "perks" && planAllows("perks")) loadPerks(true);
  if (state.screen === "rewards" && isManager() && planAllows("rewards")) loadRewards(true);
  if (["approvals", "pulse", "investor"].includes(state.screen) && isManager() && fin) finance.load();
  if (state.screen === "approvals" && isManager()) {
    workspaceTools.loadQueue();
  }
}
window.addEventListener("popstate", () => {
  state.screen = readHash();
  state.filters = {};
  if (needsFullData()) return refresh(true);
  render();
  loadCurrentExtras();
});
document.addEventListener("click", async (event) => {
  const button2 = event.target.closest("button, a");
  if (!button2) return;
  const d = button2.dataset;
  if (d.go) {
    event.preventDefault();
    go(d.go);
    if (d.scrumToday) scrumUI.act("day", today());
    return;
  }
  if (button2.id === "prevWeek") chooseWeek(previousWeek());
  if (button2.id === "nextWeek") chooseWeek(shift(state.week, 7));
  if (button2.id === "retry" || button2.id === "sync") refresh(true);
  if (button2.id === "signOut") {
    await auth.signOut({ scope: "local" });
    return;
  }
  if (!state.data || state.loading) return;
  if (d.scrum) {
    if (saving) return;
    try {
      await scrumUI.act(d.scrum, d.scrumId);
    } catch (error) {
      modal("스크럼을 열지 못했어요", `<p class="wide">${esc(error.message)}</p>`);
    }
    return;
  }
  if (d.meetingShared) return meetingUI.linkShared(d.meetingShared);
  if (d.meetingFollowup) return meetingUI.followup(d.meetingFollowup);
  if (d.roadmap || d.milestoneSelect) {
    projectUI.show(d.roadmap || d.milestoneSelect);
    return;
  }
  if (d.milestoneEdit) {
    projectUI.edit(d.milestoneEdit);
    return;
  }
  if (d.milestoneBoard) {
    go("parts", { milestone: d.milestoneBoard });
    return;
  }
  if (d.expandTasks) {
    $("view").querySelectorAll("[data-task-details-id]").forEach((details) => setTaskDetails(details, d.expandTasks === "open"));
    return;
  }
  if (d.finance) {
    if (saving) return;
    try {
      await finance.act(d.finance, d.fid, button2);
    } catch (error) {
      modal("회계 작업을 처리하지 못했어요", `<p class="wide">${esc(error.message)}</p>`);
    }
    return;
  }
  if (button2.id === "batchCreate") return workspaceTools.batchCreate();
  if (button2.id === "batchUpdate") return workspaceTools.batchUpdate();
  if (d.signup && isManager()) return workspaceTools.decide(d.signup);
  if (button2.id === "backupZip" && isManager()) {
    button2.disabled = true;
    try {
      await finance.backup();
    } catch (error) {
      modal("백업 오류", `<p class="wide">${esc(error.message)}</p>`);
    } finally {
      button2.disabled = false;
    }
    return;
  }
  if (d.linkSummary) {
    const item = lookupRecord(d.linkSummary);
    if (item && canEdit(item)) linkSummary(item);
    return;
  }
  if (d.duplicate) {
    const item = lookupRecord(d.duplicate);
    if (item) edit({ ...item, id: void 0, kind: task, sourceSummaryId: void 0 }, "duplicate");
    return;
  }
  if (d.stat) go("parts", { scope: "week", status: d.stat });
  if (d.weeklyIssues) go("issues", { scope: "week" });
  if (d.part && !d.add) go("parts", { scope: "week", group: d.part });
  if (d.personFilter) go("people", { scope: "week", group: d.personFilter });
  if (d.personScrum) go("daily", { scrumPerson: d.personScrum });
  if (button2.id === "projectSettings" && isManager()) editSettings();
  if (button2.id === "backup" && isManager()) {
    try {
      await exportBackup();
    } catch (error) {
      modal("백업 오류", `<p class="wide">${esc(error.message)}</p>`);
    }
  }
  if (d.restore) {
    const item = find(state.project?.archived || state.data.archived, d.restore);
    if (item) try {
      await rpc("gs_archive_record", { record_id: item.id, expected: item.version, restore: true });
      await refresh();
    } catch (error) {
      modal("복구 오류", `<p class="wide">${esc(error.message)}</p>`);
    }
  }
  if (d.week) chooseWeek(d.week);
  if (d.add) edit({ kind: d.add, ...d.part !== void 0 ? { part: d.part } : {}, ...d.person !== void 0 ? { person: d.person } : {} });
  if (d.directory) editDirectory(d.directory, d.id);
  if (d.edit || d.carry) {
    const item = lookupRecord(d.edit || d.carry);
    if (item && canEdit(item)) {
      if (d.edit && item.kind === "회의록") meetingUI.edit(item);
      else edit(item, d.edit ? "edit" : "carry");
    }
  }
  if (d.viewSource || d.history) {
    try {
      let historyRow = function(entry) {
        const old = entry.before_payload;
        return `<div class="item"><strong>${esc(label[entry.action])}</strong><div class="meta">${esc(nameOf(entry.actor))} \xB7 ${esc(timeOf(entry.happened_at))}</div>${old ? `<details><summary>이전 내용</summary><p>${esc([old.title, old.status, old.priority, old.note].filter(Boolean).join(" \xB7 "))}</p><pre>${esc(JSON.stringify(old, null, 2))}</pre></details>` : ""}</div>`;
      };
      const ref = await api("/api/records/" + encodeURIComponent(d.viewSource || d.history));
      const label = { create: "추가", edit: "수정", carry: "이월", delete: "보관", restore: "복구", link: "태스크 연결" };
      if (!$("editor").open) modal(d.history ? "변경 이력 \xB7 " + ref.title : ref.title, `<div class="wide ${d.history ? "history-content" : ""}">${d.history ? ref.history.map(historyRow).join("") || empty("이전 변경 이력이 없어요.") : itemCard(ref, true)}</div>`);
    } catch (error) {
      if (!$("editor").open) modal("기록을 열지 못했어요", `<p class="wide">${esc(error.message)}</p>`);
    }
  }
  if (button2.id === "new") {
    if (state.screen === "sources") meetingUI.edit();
    else edit(["summary", "mine"].includes(state.screen) ? { kind: task } : {});
  }
  if (d.release) return releaseAction(d.release);
  if (d.quickStatus) return quickStatus(d.quickStatus, d.to);
  if (d.linkExisting) return linkExistingTask(d.linkExisting);
  if (d.aiMeeting) return aiMeetingTasks(d.aiMeeting);
  if (d.aiBrief) return aiWeeklyBrief(button2);
  if (d.boardView) {
    setPref("boardView", d.boardView);
    render();
    return;
  }
  if (d.evidenceChip) {
    const field2 = $("fields").querySelector("[name=evidence]");
    if (field2) {
      field2.value = d.evidenceChip;
      field2.focus();
    }
    return;
  }
  if (d.setupTemplate) {
    const parts = $("setupParts");
    if (parts) parts.value = (partTemplates[d.setupTemplate] || []).join("\n");
    for (const chip of document.querySelectorAll("[data-setup-template]")) chip.setAttribute("aria-pressed", String(chip === button2));
    return;
  }
  if (d.setupAddMilestone) {
    const rows = $("setupMilestones");
    if (rows && rows.children.length < 12) rows.insertAdjacentHTML("beforeend", setupMilestoneRow());
    rows?.lastElementChild?.querySelector("input")?.focus();
    return;
  }
  if (d.setupAddMember) {
    const rows = $("setupMembers");
    if (rows && rows.children.length < 30) rows.insertAdjacentHTML("beforeend", setupMemberRow());
    rows?.lastElementChild?.querySelector("input")?.focus();
    return;
  }
  if (button2.id === "resetFilters") {
    state.filters = {};
    render();
  }
});
function setTaskDetails(details, open2) {
  const id = details.dataset.taskDetailsId;
  if (open2) expandedTasks.add(id);
  else expandedTasks.delete(id);
  for (const node of document.querySelectorAll(`[data-task-details-id="${CSS.escape(id)}"]`)) {
    if (node.open !== open2) node.open = open2;
  }
}
document.addEventListener("toggle", (event) => {
  scrumUI.track(event);
  if (event.target.dataset?.taskDetailsId) setTaskDetails(event.target, event.target.open);
}, true);
document.addEventListener("change", (event) => {
  if (event.target.id === "week") chooseWeek(event.target.value);
  if (event.target.id === "scrumDate") scrumUI.act("day", event.target.value);
  if (event.target.dataset.boardHide !== void 0) {
    setPref("hideEmpty", event.target.checked ? "1" : "0");
    render();
    document.querySelector("[data-board-hide]")?.focus();
    return;
  }
  if (event.target.name === "person" && event.target.closest("#editorForm")) suggestPart(event.target.form);
  const key = event.target.dataset.filter;
  if (key) {
    state.filters.q = $("search")?.value.trim() ?? state.filters.q;
    state.filters[key] = event.target.value;
    render();
    document.querySelector(`[data-filter="${key}"]`)?.focus();
  }
});
document.addEventListener("submit", (event) => {
  if (event.target.id === "financeFilter") {
    event.preventDefault();
    try {
      finance.applyFilters(event.target);
    } catch (error) {
      modal("기간을 확인해 주세요", `<p class="wide">${esc(error.message)}</p>`);
    }
    return;
  }
  if (event.target.id === "scrumSearch") {
    event.preventDefault();
    scrumUI.search(event.target);
    return;
  }
  if (event.target.id === "quickAdd") {
    event.preventDefault();
    quickAdd(event.target);
    return;
  }
  if (event.target.id === "setupForm") {
    event.preventDefault();
    submitSetup(event.target);
    return;
  }
  if (event.target.id !== "filterForm") return;
  event.preventDefault();
  state.filters.q = $("search").value.trim();
  render();
  $("search")?.focus();
});
function close() {
  if (!saving) $("editor").close();
}
$("cancel").onclick = close;
$("closeEditor").onclick = close;
$("editor").addEventListener("cancel", (event) => {
  if (saving) event.preventDefault();
});
$("editorForm").onsubmit = async (event) => {
  event.preventDefault();
  if (saving || !submitEditor) return;
  saving = true;
  $("save").disabled = $("cancel").disabled = $("closeEditor").disabled = true;
  $("editorError").hidden = true;
  try {
    const form = new FormData(event.target, event.submitter);
    const values = Object.fromEntries([...form].filter(([, value]) => typeof value === "string").map(([key, value]) => [key, value.trim()]));
    for (const key of multiKeys) values[key] = form.getAll(key);
    const data = await submitEditor(values, form);
    if (data === null) return;
    $("editor").close();
    $("notice").textContent = "기록을 저장했어요.";
    if (data?.week && data.week !== state.week && !$("roadmap").open && (!["mine", "parts", "people", "sources", "daily", "issues", "collab"].includes(state.screen) || state.filters.scope === "week")) chooseWeek(data.week);
    else await refresh(false, true);
  } catch (error) {
    showEditorError(error.message);
  } finally {
    saving = false;
    $("save").disabled = $("cancel").disabled = $("closeEditor").disabled = false;
  }
};
var finance = initFinance({ rpc, esc, button, badge, panel, empty, field, input, select, area, check, modal, getWorkspace: () => state.data, today, render });
var projectUI = initProject({ rpc, esc, badge, button, field, input, select, area, modal, getState: () => state, today, empty, itemList });
var scrumUI = initScrum({ rpc, esc, button, badge, field, input, area, select, modal, empty, panel, getState: () => state, today, render, nameOf, timeOf });
var meetingUI = initMeetings({
  rpc,
  esc,
  button,
  badge,
  field,
  input,
  area,
  select,
  multiple,
  modal,
  empty,
  panel,
  getState: () => state,
  today,
  canEdit,
  itemList,
  nameOf,
  milestoneOptions: projectUI.milestoneOptions,
  priorities,
  lookupRecord,
  hero,
  filter,
  textFilter,
  searchControls
});
var workspaceTools = initWorkspaceTools({
  rpc,
  esc,
  button,
  field,
  input,
  select,
  area,
  modal,
  getState: () => state,
  today,
  canEdit,
  render,
  panel,
  empty,
  categories,
  priorities,
  statuses: taskStatuses,
  milestoneOptions: projectUI.milestoneOptions
});
