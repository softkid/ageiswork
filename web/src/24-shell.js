// V6 shell (docs/PRD-v6.md "Information architecture"): one shell for everyone.
// Six places in the side menu — 오늘 · 받은함 · 작업 · 기록 · 목표·출시 · 팀 — plus 설정 at the bottom.
// Each place holds the screens that used to be separate menu lines; the active place lists them
// under its menu item (desktop) or as tabs above the page (phones). ⌘K / Ctrl K opens anything.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

Object.assign(iconPaths, {
  today: "M10 3v2M10 15v2M3 10h2M15 10h2M5 5l1.4 1.4M13.6 13.6 15 15M5 15l1.4-1.4M13.6 6.4 15 5M10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  work: "M4 5h12M4 10h12M4 15h8",
  records: "M5 3h8l2 2v12H5z M8 8h4M8 11h4M8 14h2",
  team: "M7 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z M2 17v-1.5a5 5 0 0 1 10 0V17 M14 4a2.5 2.5 0 0 1 0 5 M15 11a4 4 0 0 1 3 4v2",
  prefs: "M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4",
  search: "M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z M17 17l-3.5-3.5",
  plus: "M10 4v12M4 10h12"
});

// Places and the screens each one holds, in order. The first allowed screen opens on click.
var spaces = [
  { id: "today", title: "오늘", screens: ["home"] },
  { id: "inbox", title: "받은함", screens: ["inbox", "approvals"] },   // tabs inside the page (web/src/54-inbox.js)
  { id: "work", title: "작업", screens: ["work", "pulse", "summary"] },
  { id: "records", title: "기록", screens: ["timeline", "daily", "sources", "myrecord", "archive"] },
  { id: "goals", title: "목표·출시", group: "프로젝트", screens: ["goals", "product", "present", "launch", "investor", "opportunities"] },
  { id: "team", title: "팀", group: "프로젝트", screens: ["settings", "kudos", "rewards", "perks", "finance"] },
  { id: "prefs", title: "설정", bottom: true, screens: ["me", "design", "billing", "import", "news"] }
];
// Short names inside a place (the old menu names were written for one long list).
var screenNames = {
  home: "오늘", add: "등록", inbox: "알림", approvals: "승인", work: "작업 목록", mine: "내 작업", pulse: "팀 현황", summary: "주간 현황",
  parts: "파트별", people: "팀원별", issues: "이슈", collab: "협업 확인", compare: "지난주 비교", priorities: "다음 주 우선순위",
  timeline: "타임라인", daily: "체크인", sources: "회의록", myrecord: "내 기록", archive: "보관함",
  goals: "마일스톤", product: "제품 피드백", present: "발표 자료", launch: "런치 키트", investor: "투자자 업데이트", opportunities: "해커톤·기회",
  settings: "팀·파트", kudos: "칭찬·배지", rewards: "성과 보상", perks: "혜택 포인트", finance: "지출·회계",
  me: "내 정보", design: "화면", billing: "요금제·결제", import: "가져오기", news: "업데이트 소식"
};
// Screens a member (not a manager) can open. Managers can open every screen the plan allows.
var memberAllowed = new Set(["home", "add", "inbox", "me", "work", "timeline", "mine", "summary", "parts", "people", "issues", "collab", "daily", "sources", "myrecord",
  "product", "present", "opportunities", "kudos", "perks", "finance", "news", "design"]);
function screenAllowed(id) {
  if (!state.data?.viewer) return memberAllowed.has(id);
  if (id === "investor" && !hasModule("investor")) return false;
  if (id === "billing") return ownsBilling();
  if (!screenOn(id)) return false;
  if (isManager()) return true;
  if (id === "approvals") return isLead();
  if (id === "goals") return isLead() && goalsOn();
  return memberAllowed.has(id);
}
var spaceOf = (screen) => spaces.find((s) => s.screens.includes(screen)) || (screen === "add" ? spaces[0] : spaces[0]);
var spaceScreens = (space) => space.screens.filter(screenAllowed);
var screenTitle = (id) => screenNames[id] || (screens.find(([key]) => key === id) || [id, "워크스페이스"])[1];
// Space-level counts on the menu: unread notifications + approvals waiting.
function inboxCount() {
  if (!state.data?.viewer) return 0;
  loadCommentInbox();
  const unread = inboxItems().filter((item) => item.at > getPref("inboxSeen", "")).length;
  return unread + (screenAllowed("approvals") && state.project ? approvalsCount() : 0);
}

function renderNav() {
  const current = spaceOf(state.screen);
  const link = (space) => {
    const list = spaceScreens(space);
    if (!list.length) return "";
    const on = space === current;
    const count = space.id === "inbox" ? inboxCount() : 0;
    // 작업 lists its saved views first, then the other screens of the place.
    const entries = space.id === "work" ? [...workViews.map((v) => ({ go: "work", view: v.id, title: v.name, on: state.screen === "work" && workView().id === v.id })), ...list.filter((id) => id !== "work").map((id) => ({ go: id, title: screenTitle(id), on: state.screen === id }))]
      : list.map((id) => ({ go: id, title: screenTitle(id), on: state.screen === id }));
    const subs = on && entries.length > 1 && space.id !== "inbox" ? `<div class="nav-subs">${entries.map((e) => `<a class="nav-sub" data-go="${e.go}" ${e.view ? `data-work-view="${e.view}"` : ""} href="#${e.go}" ${e.on ? 'aria-current="page"' : ""}>${esc(e.title)}</a>`).join("")}</div>` : "";
    return `<a class="nav-link" data-go="${list[0]}" href="#${list[0]}" ${on ? 'aria-current="true"' : ""}><span class="nav-icon" aria-hidden="true">${icon(space.id)}</span>${esc(space.title)}${count ? `<b class="nav-badge" aria-label="새 항목 ${count}건">${count > 99 ? "99+" : count}</b>` : ""}</a>${subs}`;
  };
  let group = "";
  const main = spaces.filter((s) => !s.bottom).map((s) => {
    const heading = s.group && s.group !== group ? `<div class="nav-title">${esc(s.group)}</div>` : "";
    group = s.group || group;
    return (spaceScreens(s).length ? heading : "") + link(s);
  }).join("");
  $("nav").innerHTML = `<button type="button" class="nav-search" data-palette="open"><span aria-hidden="true">${icon("search")}</span>검색<kbd>${/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl "}K</kbd></button>` + main;
  $("navBottom").innerHTML = spaces.filter((s) => s.bottom).map(link).join("");
}

// Tabs above the page inside a place (phones, where the side menu is hidden).
function spaceTabs() {
  const list = spaceScreens(spaceOf(state.screen));
  if (list.length < 2 || !list.includes(state.screen) || spaceOf(state.screen).id === "inbox") return "";
  return `<nav class="space-tabs" aria-label="${esc(spaceOf(state.screen).title)}">${list.map((id) => `<a href="#${id}" data-go="${id}" ${state.screen === id ? 'aria-current="page"' : ""}>${esc(screenTitle(id))}</a>`).join("")}</nav>`;
}

// Phone tab bar: 오늘 · 작업 · ＋ · 받은함 · 나.
function renderTabbar() {
  const bar = $("tabbar");
  const show = Boolean(state.data?.settings?.setup_done);
  bar.hidden = !show;
  if (!show) return;
  const place = spaceOf(state.screen).id;
  const count = inboxCount();
  const tab = (id, title, go, on) => `<a href="#${go}" data-go="${go}" class="tab" ${on ? 'aria-current="page"' : ""}><span aria-hidden="true">${icon(id)}</span><span>${esc(title)}</span>${id === "inbox" && count ? `<b class="tab-badge" aria-label="새 항목 ${count}건">${count > 9 ? "9+" : count}</b>` : ""}</a>`;
  bar.innerHTML = tab("today", "오늘", "home", place === "today")
    + tab("work", "작업", "work", place === "work")
    + `<button type="button" class="tab tab-add" data-compose="1" aria-label="기록하기"><span aria-hidden="true">${icon("plus")}</span></button>`
    + tab("inbox", "받은함", "inbox", place === "inbox")
    + tab("me", "나", "me", ["prefs", "records", "goals", "team"].includes(place));
}

// ＋ (and "c" on the keyboard): go to 오늘 and put the cursor in the composer.
function compose() {
  const focus = () => { const box = $("captureText"); if (box) { box.focus(); box.scrollIntoView({ block: "center" }); } };
  if (state.screen !== "home") { go("home"); setTimeout(focus, 60); } else focus();
}

// ── ⌘K palette ──
var paletteItems = [];
function paletteEntries(query) {
  const q = query.trim().toLocaleLowerCase();
  const out = [];
  const actions = [
    { label: "기록하기", hint: "오늘", run: compose },
    { label: "새 작업", hint: "작업", run: () => { if (!state.data.partial) return edit({ kind: task }); go("work"); setTimeout(() => state.data && !state.data.partial && edit({ kind: task }), 1200); }, when: () => !state.offline },
    { label: "프로젝트 로드맵", hint: "보기", run: () => document.querySelector('[data-roadmap="open"]')?.click() },
    { label: "밝은 화면", hint: "화면", run: () => setAppearance("light") },
    { label: "어두운 화면", hint: "화면", run: () => setAppearance("dark") },
    { label: "로그아웃", hint: "계정", run: () => auth.signOut({ scope: "local" }) }
  ].filter((a) => !a.when || a.when());
  for (const space of spaces) for (const id of spaceScreens(space)) if (id !== "work") out.push({ label: screenTitle(id), hint: space.title, run: () => go(id) });
  for (const v of workViews) out.push({ label: v.name, hint: "작업", run: () => go("work", { view: v.id }) });
  out.push(...actions);
  const words = (e) => `${t(e.label)} ${e.label} ${t(e.hint)} ${e.hint}`.toLocaleLowerCase();
  let list = q ? out.filter((e) => words(e).includes(q)) : out.slice(0, 14);
  // Records by title (whatever is loaded: my home or the full snapshots).
  if (q.length >= 2 && state.data) {
    const seen = new Set();
    const records = [...state.project?.tasks || [], ...state.project?.records || [], ...state.data.items || []].filter((r) => !r.deletedAt && !seen.has(r.id) && seen.add(r.id));
    list = list.concat(records.filter((r) => String(r.title || "").toLocaleLowerCase().includes(q)).slice(0, 8).map((r) => ({ label: r.title, hint: r.kind, raw: true, run: () => openRecord(r.id) })));
    // V4.5: everything else (notes, check-ins, comments, older records) is one Enter away.
    const typed = query.trim();
    list = list.slice(0, 19);
    list.push({ label: `"${typed}" 모든 기록에서 찾기`, hint: "검색", run: () => { search.results = null; go("timeline", { q: typed }); } });
  }
  return list.slice(0, 20);
}
function openRecord(id) {
  const btn = document.createElement("button");
  btn.dataset.viewSource = id;
  btn.hidden = true;
  document.body.append(btn);
  btn.click();
  btn.remove();
}
function renderPalette() {
  const input2 = $("paletteInput");
  paletteItems = paletteEntries(input2.value);
  const active = Math.min(Number($("palette").dataset.active || 0), Math.max(0, paletteItems.length - 1));
  $("paletteList").innerHTML = paletteItems.length ? paletteItems.map((e, i) => `<li role="option" id="pal-${i}" aria-selected="${i === active}" data-pal="${i}"><span ${e.raw ? "data-raw" : ""}>${esc(e.label)}</span><small>${esc(e.hint)}</small></li>`).join("") : `<li class="empty">찾는 항목이 없어요.</li>`;
  input2.setAttribute("aria-activedescendant", paletteItems.length ? `pal-${active}` : "");
  $("palette").dataset.active = String(active);
}
function openPalette() {
  if (!state.data || !$("palette")) return;
  $("paletteInput").value = "";
  $("palette").dataset.active = "0";
  renderPalette();
  $("palette").showModal();
  $("paletteInput").focus();
}
function runPalette(i) {
  const entry = paletteItems[i];
  if (!entry) return;
  $("palette").close();
  entry.run();
}
document.addEventListener("keydown", (event) => {
  const k = event.key.toLowerCase();
  if ((event.metaKey || event.ctrlKey) && k === "k") {
    event.preventDefault();
    if ($("palette")?.open) $("palette").close(); else openPalette();
    return;
  }
  if ($("palette")?.open && event.target.id === "paletteInput") {
    const n = paletteItems.length;
    let active = Number($("palette").dataset.active || 0);
    if (k === "arrowdown" || k === "arrowup") {
      event.preventDefault();
      active = n ? (active + (k === "arrowdown" ? 1 : n - 1)) % n : 0;
      $("palette").dataset.active = String(active);
      renderPalette();
      $(`pal-${active}`)?.scrollIntoView({ block: "nearest" });
    } else if (k === "enter") {
      event.preventDefault();
      runPalette(active);
    }
    return;
  }
  // "c" anywhere outside a field: write something.
  if (k === "c" && !event.metaKey && !event.ctrlKey && !event.altKey && state.data && !event.target.closest?.("input, textarea, select, [contenteditable], dialog")) {
    event.preventDefault();
    compose();
  }
});
document.addEventListener("input", (event) => {
  if (event.target.id !== "paletteInput") return;
  $("palette").dataset.active = "0";
  renderPalette();
});
document.addEventListener("click", (event) => {
  if (event.target.closest('[data-palette="open"]')) return openPalette();
  const item = event.target.closest("[data-pal]");
  if (item) return runPalette(Number(item.dataset.pal));
  if (event.target.id === "palette") $("palette").close(); // backdrop
  if (event.target.closest("[data-compose]")) compose();
});
