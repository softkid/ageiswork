// V3.0 member shell (docs/PRD-v3.md F1, F2, F4 toggle):
// members get four tabs — 홈 · 등록 · 알림 · 나 — on one mobile-first screen each;
// managers keep the full console ("관리자 모드") and can switch to the member shell for their own work.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var memberTabs = [
  ["home", "홈"],
  ["add", "등록"],
  ["inbox", "알림"],
  ["me", "나"]
];
var memberScreenIds = memberTabs.map(([id]) => id);
// Read-only-ish team screens members can still open from 나 (and from the desktop rail).
var teamScreens = [
  ["myrecord", "내 기록"],
  ["summary", "주간 현황"],
  ["parts", "파트별 보드"],
  ["people", "팀원별 업무"],
  ["product", "제품·피드백"],
  ["present", "발표 자료"],
  ["opportunities", "해커톤·기회"],
  ["kudos", "칭찬·배지"],
  ["perks", "혜택 포인트"],
  ["daily", "데일리 스크럼"],
  ["sources", "회의록"],
  ["finance", "지출 요청·회계"],
  ["news", "업데이트 소식"]
];
Object.assign(iconPaths, {
  home: "M3 9.5 10 4l7 5.5V17H3z M8 17v-4h4v4",
  add: "M10 4v12M4 10h12",
  inbox: "M3 11h4l1.5 2.5h3L13 11h4 M3 11l2-6h10l2 6v5H3z",
  me: "M10 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M4 17v-1.5a6 6 0 0 1 12 0V17",
  product: "M10 2 17 6v8l-7 4-7-4V6z M3 6l7 4 7-4 M10 10v8",
  billing: "M3 5h14v10H3z M3 8h14 M6 12h3",
  present: "M3 3h14v10H3z M10 13v4 M6 17h8 M6 10l3-3 2 2 3-3",
  opportunities: "M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z M2 10h16 M10 2c2.5 2.5 2.5 13.5 0 16 M10 2c-2.5 2.5-2.5 13.5 0 16"
});

// "member" | "admin". Members are always "member"; managers default to the admin console.
function shellMode() {
  if (!state.data?.viewer || !isManager()) return "member";
  return getPref("shell", "admin") === "member" ? "member" : "admin";
}
function setShell(mode) {
  setPref("shell", mode);
  go(mode === "member" ? "home" : "pulse");
  flash(mode === "member" ? "내 업무 모드로 바꿨어요." : "관리자 모드로 바꿨어요.");
}
// Part leads also get 승인함 (PRD-v3 F4/F5).
var teamScreenList = () => [...isLead() ? [["approvals", "승인함"], ...goalsOn() ? [["goals", "목표"]] : []] : [], ...teamScreens.filter(([id]) => screenOn(id)), ...ownsBilling() ? [["billing", "요금제·결제"]] : []];
var memberNav = () => [...memberTabs.map(([id, title]) => [id, title]), ...teamScreenList().map(([id, title], i2) => [id, title, i2 === 0 ? "TEAM" : void 0])];
var screenTitle = (id) => (memberTabs.find(([key]) => key === id) || screens.find(([key]) => key === id) || teamScreens.find(([key]) => key === id) || [id, "워크스페이스"])[1];
function shellSwitch() {
  if (!state.data?.viewer || !isManager()) return "";
  const member = shellMode() === "member";
  return `<button type="button" class="small shell-switch" data-shell="${member ? "admin" : "member"}">${member ? "관리자 모드로" : "내 업무 모드로"}</button>`;
}
function renderTabbar(member) {
  const bar = $("tabbar");
  const show = member && Boolean(state.data?.settings?.setup_done);
  bar.hidden = !show;
  if (!show) return;
  const unread = inboxItems().filter((item) => item.at > getPref("inboxSeen", "")).length;
  bar.innerHTML = memberTabs.map(([id, title]) => `<a href="#${id}" data-go="${id}" class="tab" ${state.screen === id ? 'aria-current="page"' : ""}>
    <span aria-hidden="true">${icon(id)}</span><span>${esc(title)}</span>${id === "inbox" && unread ? `<b class="tab-badge" aria-label="새 알림 ${unread}건">${unread > 9 ? "9+" : unread}</b>` : ""}</a>`).join("");
}

// ── gs_home ──
// The member tabs load from one RPC with only my work; any other screen needs the full snapshots.
var homeScreen = (screen = state.screen) => memberScreenIds.includes(screen);
var needsFullData = (screen = state.screen) => Boolean(state.data?.partial) && !homeScreen(screen);
// Map gs_home onto the shapes the shared views read (state.data / state.project / state.scrumData).
function applyHome(data) {
  const { home, ...header } = data;
  state.data = { ...header, items: [], archived: [], partial: true };
  state.project = { milestones: home.milestones, tasks: home.tasks, records: home.records, archived: [], milestoneHistory: [], partial: true };
  state.projectError = "";
  state.scrumData = { records: home.checkin.records, shared: [], archived: [], settings: home.checkin.settings, partial: true };
  state.scrumError = "";
  state.suggestions = home.suggestions || [];
  state.badges = home.badges || [];
}

// ── Offline: the last home, read-only (docs/PRD-v3.md F2) ──
// The service worker caches the app shell only; the last gs_home answer is kept per account
// in this browser and shown when the network is unavailable. Cleared on sign-out.
var homeCachePrefix = "aw.home.";
var homeCacheKey = () => homeCachePrefix + signedIn + (currentWorkspace ? "." + currentWorkspace : "");
function saveHome(data) {
  try {
    if (signedIn) localStorage.setItem(homeCacheKey(), JSON.stringify({ at: new Date().toISOString(), data }));
  } catch {
  }
}
function cachedHome() {
  try {
    const saved = signedIn && JSON.parse(localStorage.getItem(homeCacheKey()) || "null");
    return saved?.data?.home && saved.data.viewer ? saved : null;
  } catch {
    return null;
  }
}
function clearHomeCache() {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith(homeCachePrefix)) localStorage.removeItem(key);
  } catch {
  }
}
// supabase-js reports a failed fetch without a PostgREST error code.
var isNetworkError = (error) => !navigator.onLine || !error?.code;
// refresh() failed on a member tab: keep what is on screen, or fall back to the saved home.
function useOfflineHome(error) {
  if (!homeScreen() || !isNetworkError(error)) return false;
  if (!state.data) {
    const saved = cachedHome();
    if (!saved) return false;
    applyHome(saved.data);
    state.homeRaw = "";
    state.loadedAt = saved.at;
  }
  state.offline = true;
  return true;
}
var offlineMessage = "오프라인에서는 읽기만 할 수 있어요. 연결되면 다시 시도해 주세요.";
function offlineBanner() {
  if (!state.offline) return "";
  const at = state.loadedAt ? relativeTime(state.loadedAt) : "";
  return `<p class="offline-banner" role="status"><b>오프라인</b> ${at ? esc(at === "방금" ? at : at + "에") + " 불러온 기록을 " : "마지막 기록을 "}읽기 전용으로 보여 줘요. 연결되면 바로 새로 불러올게요.</p>`;
}
// Read-only guard for changes while offline (buttons are also hidden by .offline-mode).
document.addEventListener("click", (event) => {
  if (!state.offline) return;
  const control = event.target.closest("[data-quick-status],[data-edit],[data-carry],[data-add],[data-scrum-today],[data-from-advice],[data-sugg],[data-sugg-unmute]");
  if (!control) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  flash(offlineMessage);
}, true);
document.addEventListener("submit", (event) => {
  if (!state.offline || event.target.id !== "quickAdd") return;
  event.preventDefault();
  event.stopImmediatePropagation();
  flash(offlineMessage);
}, true);

// ── Data helpers ──
var stalledHours = 24;
function myOpenTasks() {
  const me = state.data.viewer.id;
  const source = state.project?.tasks || state.data.items.filter((item) => item.kind === task);
  return source.filter((item) => validTask(item) && assigned(item, me) && item.status !== "완료");
}
function stalledDays(item) {
  if (item.status !== "진행 중" || !item.updatedAt) return 0;
  const hours = (Date.now() - Date.parse(item.updatedAt)) / 36e5;
  return hours >= stalledHours ? Math.max(1, Math.floor(hours / 24)) : 0;
}
function requestsForMe() {
  const me = state.data.viewer.id;
  const records = [...state.project?.records || [], ...state.project?.tasks || []];
  // Collaboration asks, and records I am DRI of (PRD-v3 F5) that someone else carries.
  const collab = records.filter((item) => !item.deletedAt && unclosed(item) && !assigned(item, me) && ((item.collabPeople || []).includes(me) || item.dri === me));
  // Decisions waiting for confirmation: managers see all, part leads their parts.
  const decisions = records.filter((item) => !item.deletedAt && item.kind === "주요 결정" && item.status === "미확정" && (isManager() || leadsPart(item.part)));
  return [...collab, ...decisions.filter((item) => !collab.includes(item))];
}
function checkinState() {
  const data = state.scrumData;
  if (!data) return null;
  const me = state.data.viewer.id;
  const day = today();
  const mine = (data.records || []).filter((row) => row.member_id === me && row.day === day);
  const cfg = data.settings || {};
  const slot = (phase, start, end) => ({ phase, label: phase === "morning" ? "오전 체크인" : "오후 체크인", hint: phase === "morning" ? "오늘의 목표" : "결과와 내일 할 일", window: start && end ? `${start.slice(0, 5)}–${end.slice(0, 5)}` : "", row: mine.find((row) => row.phase === phase) });
  return [slot("morning", cfg.morning_start, cfg.morning_end), slot("evening", cfg.evening_start, cfg.evening_end)];
}
// One-sentence nudge (rule-based; AI suggestions arrive with F3).
function homeAdvice(open, overdue, stalled, checkins) {
  if (overdue.length) return { text: `기한이 지난 업무가 ${overdue.length}건 있어요. 마감을 조정하거나 먼저 끝내 볼까요?`, action: "" };
  if (stalled.length) return { text: `'${stalled[0].title}'가 ${stalledDays(stalled[0])}일째 그대로예요. 막혔다면 이슈로 올려 도움을 받아 보세요.`, action: add("미해결 이슈", 'data-from-advice="1"', "이슈 올리기") };
  const morning = checkins?.[0];
  if (morning && !morning.row) return { text: "오늘 목표를 오전 체크인으로 공유해 주세요.", action: button("체크인 쓰기", 'data-go="daily" data-scrum-today="1"', "small") };
  if (!open.length) return { text: "맡은 업무가 모두 정리됐어요. 새 할 일이 생기면 등록 탭에서 바로 적어 주세요.", action: "" };
  return { text: `오늘 할 일 ${open.length}건이에요. 마감이 가까운 것부터 처리해 볼까요?`, action: "" };
}

// ── 홈 ──
function homeView() {
  const now = today();
  const open = myOpenTasks();
  const daysLeft = (item) => deadline(item.due, now, item.status).days;
  const overdue = open.filter((item) => daysLeft(item) !== null && daysLeft(item) < 0);
  const stalled = open.filter((item) => stalledDays(item) > 0).sort((a, b) => stalledDays(b) - stalledDays(a));
  // 지금 할 일: overdue → due soon → blocked/stalled → this week → rest; max 5 (+ more).
  const score = (item) => {
    const days = daysLeft(item);
    if (days !== null && days < 0) return 0;
    if (days !== null && days <= 3) return 1;
    if (["지연", "보류"].includes(item.status) || stalledDays(item)) return 2;
    if (item.week === monday(now)) return 3;
    return 4;
  };
  const todo = [...open].sort((a, b) => score(a) - score(b) || sorters.due(a, b));
  const requests = requestsForMe();
  const checkins = checkinState();
  const advice = homeAdvice(open, overdue, stalled, checkins);
  const expanded = state.filters.more === "todo";
  const section = (title, body, extra = "") => `<section class="home-card"><header><h2>${esc(title)}</h2>${extra}</header>${body}</section>`;
  const count = (n, label, tone) => `<span class="pulse-chip ${tone}"><b>${n}</b> ${label}</span>`;
  const blocked = open.filter((item) => ["지연", "보류"].includes(item.status) || stalledDays(item)).length;
  const summaryLine = `<div class="home-pulse">${count(todo.length, "할 일", "active")}${count(blocked, "막힘", blocked ? "late" : "")}${count(requests.length, "요청", requests.length ? "wait" : "")}</div>`;
  const todoList = todo.length ? workList(expanded ? todo : todo.slice(0, 5), "", { swipe: true }) + (todo.length > 5 ? button(expanded ? "접기" : `${todo.length - 5}건 더 보기`, `data-home-more="${expanded ? "" : "todo"}"`, "small ghost home-more") : "") : `<p class="empty">맡은 업무가 없어요. 아래 빠른 등록으로 시작해 보세요.</p>`;
  const checkinBody = checkins ? `<ul class="checkin-list">${checkins.map((slot) => `<li><div><strong>${slot.label}</strong><span class="meta">${esc(slot.hint)}${slot.window ? " · " + slot.window : ""}</span></div>${slot.row?.status === "submitted" ? badge("작성 완료", "good") : button(slot.row ? "이어 쓰기" : "쓰기", 'data-go="daily" data-scrum-today="1"', "small")}</li>`).join("")}</ul>` : state.scrumError ? empty(state.scrumError) : '<p class="meta">체크인 정보를 불러오는 중이에요.</p>';
  return offlineBanner() + `<section class="home-hero"><p class="kicker">${esc(dateLabel(now))} · ${esc(state.data.viewer.name)}</p><h1>오늘의 업무</h1>${summaryLine}
    <div class="advice" role="note"><span class="advice-mark" aria-hidden="true">✦</span><p>${esc(advice.text)}</p>${advice.action}</div></section>
    ${badgeCelebration()}
    ${section("지금 할 일", todoList, `<span class="meta">${todo.length}건<span class="swipe-help"> · 밀어서 → 시작·완료, ← 보류</span></span>`)}
    ${requests.length ? section("나에게 온 요청", workList(requests.slice(0, 5), "", { quick: false }), `<span class="meta">${requests.length}건</span>`) : ""}
    ${suggestionSection()}
    ${reflectHomeCard()}
    ${section("오늘의 체크인", checkinBody)}
    ${section("빠른 등록", quickAddForm())}`;
}

// ── 등록 ──
function addView() {
  const action = (title, desc, attrs, iconName) => `<button type="button" class="add-action" ${attrs}><span class="add-icon" aria-hidden="true">${icon(iconName)}</span><span><strong>${esc(title)}</strong><small>${esc(desc)}</small></span></button>`;
  return offlineBanner() + `<section class="home-hero"><h1>무엇을 기록할까요?</h1><p class="meta">할 일은 제목만 적어도 돼요. 나머지는 나중에 채워도 괜찮아요.</p></section>
    <section class="home-card"><header><h2>할 일</h2></header>${quickAddForm()}</section>
    <div class="add-grid">
      ${action("오늘 체크인", "오전 목표 · 오후 결과 공유", 'data-go="daily" data-scrum-today="1"', "daily")}
      ${action("이슈 올리기", "막힌 일, 도움이 필요한 일", 'data-add="미해결 이슈"', "issues")}
      ${action("협업 요청", "다른 파트·팀원의 확인이 필요한 일", 'data-add="협업 확인"', "collab")}
      ${action("회의록", "회의 내용과 후속 업무", 'data-go="sources"', "sources")}
      ${action("지출 요청", "구매·구독 신청", 'data-go="finance"', "finance")}
      ${action("주요 결정 제안", "팀이 합의할 사항", 'data-add="주요 결정"', "priorities")}
    </div>`;
}

// ── 알림 ──
// Activity on my work by others + collaboration requests + decisions waiting (managers).
function inboxItems() {
  if (!state.data?.viewer) return [];
  const me = state.data.viewer.id;
  const since = new Date(Date.now() - 14 * 864e5).toISOString();
  const records = [...state.project?.tasks || [], ...state.project?.records || []].filter((item) => !item.deletedAt);
  const out = [];
  for (const item of records) {
    const mine = assigned(item, me);
    if (mine && item.createdBy !== me && item.createdAt >= since) out.push({ item, at: item.createdAt, why: `${nameOf(item.createdBy)}님이 나에게 배정했어요` });
    else if (mine && item.updatedBy !== me && item.updatedAt >= since && item.updatedAt !== item.createdAt) out.push({ item, at: item.updatedAt, why: `${nameOf(item.updatedBy)}님이 수정했어요` });
    if ((item.collabPeople || []).includes(me) && unclosed(item) && item.updatedAt >= since && item.updatedBy !== me) out.push({ item, at: item.updatedAt, why: `${nameOf(item.createdBy)}님이 확인을 요청했어요` });
  }
  for (const item of records) {
    if (item.kind === "주요 결정" && item.status === "미확정" && item.createdBy !== me && (isManager() || leadsPart(item.part))) out.push({ item, at: item.createdAt, why: isManager() ? "확정을 기다리는 결정이에요" : "내가 리드인 파트의 결정이 확정을 기다려요" });
    if (item.dri === me && !assigned(item, me) && item.createdBy !== me && item.createdAt >= since) out.push({ item, at: item.createdAt, why: `${nameOf(item.createdBy)}님이 나를 최종 책임자(DRI)로 정했어요` });
  }
  const seen = new Set();
  return out.filter((entry) => !seen.has(entry.item.id + entry.why) && seen.add(entry.item.id + entry.why)).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 40);
}
function relativeTime(iso) {
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 6e4));
  const days = Math.floor(minutes / 1440);
  if (isEn()) return minutes < 1 ? "just now" : minutes < 60 ? `${minutes}m ago` : minutes < 1440 ? `${Math.floor(minutes / 60)}h ago` : days < 7 ? `${days}d ago` : dateLabel(seoulDate(iso));
  if (minutes < 1) return "방금";
  if (minutes < 60) return `${minutes}분 전`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}시간 전`;
  return days < 7 ? `${days}일 전` : dateLabel(seoulDate(iso));
}
function inboxView() {
  const items = inboxItems();
  const lastSeen = getPref("inboxSeen", "");
  if (items[0]) setPref("inboxSeen", items[0].at);
  queueMicrotask(() => renderTabbar(shellMode() === "member"));
  const row = (entry) => `<li class="inbox-row ${entry.at > lastSeen ? "unread" : ""}"><div class="inbox-meta"><span>${esc(entry.why)}</span><time datetime="${esc(entry.at)}" title="${esc(timeOf(entry.at))}">${esc(relativeTime(entry.at))}</time></div><ul class="work-list">${workRow(entry.item)}</ul></li>`;
  return offlineBanner() + `<section class="home-hero"><h1>알림</h1><p class="meta">최근 2주 동안 내 업무에 생긴 변화와 나에게 온 요청이에요.</p></section>` + (items.length ? `<ul class="inbox-list">${items.map(row).join("")}</ul>` : panel("새 알림이 없어요", empty("누군가 나에게 업무를 배정하거나 확인을 요청하면 여기에 모여요.")));
}

// ── 나 ──
function meView() {
  const viewer = state.data.viewer;
  const person = find(state.data.people, viewer.id) || {};
  const links = teamScreenList().map(([id, title]) => `<li><a href="#${id}" data-go="${id}"><span aria-hidden="true">${icon(id)}</span>${esc(title)}</a></li>`).join("");
  return `<section class="home-hero me-hero"><span class="me-mark" aria-hidden="true">${esc(monogram(viewer.name))}</span><div><h1>${esc(viewer.name)}</h1><p class="meta">${esc([person.position, roleLabel(viewer), person.email].filter(Boolean).join(" · "))}</p></div></section>
    ${isManager() ? `<section class="home-card"><header><h2>화면 모드</h2></header><p class="meta">관리자 모드에서는 전체 운영 메뉴를, 내 업무 모드에서는 내 일만 간단히 봐요.</p>${shellSwitch()}</section>` : ""}
    ${myRecognitionSection()}
    ${teamRewardSection()}
    ${workspaceSection()}
    ${pushSection()}
    ${myThemeSection()}
    <section class="home-card" data-raw><header><h2>Language · 언어</h2></header>${langSwitch()}</section>
    ${mutedSection()}
    <section class="home-card"><header><h2>팀 화면</h2></header><ul class="me-links">${links}</ul></section>
    <section class="home-card"><header><h2>앱</h2></header><p class="meta">버전 v${esc(APP_VERSION)} · 휴대폰에서는 브라우저 메뉴의 "홈 화면에 추가"로 앱처럼 쓸 수 있어요.</p>
      <div class="row">${button("업데이트 소식", 'data-go="news"', "small")}${button("로그아웃", 'id="signOutMe"', "small ghost")}</div></section>`;
}

document.addEventListener("click", async (event) => {
  const control = event.target.closest("button, a");
  if (!control) return;
  if (control.dataset.shell) return setShell(control.dataset.shell);
  if (control.id === "signOutMe") return auth.signOut({ scope: "local" });
  if (control.dataset.homeMore !== void 0) {
    state.filters = { ...state.filters, more: control.dataset.homeMore };
    render();
  }
});
