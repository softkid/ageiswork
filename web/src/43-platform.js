// Sysnal Pulse platform (docs/PRD-pulse.md P2): which workspace this session works in,
// self-serve workspace creation, the workspace switcher and the integrated admin console.
// The selected workspace travels to the Worker in the x-workspace header (10-connection.js).
var platform = null;
var WS_KEY = "pulse.ws";
var storedWorkspace = () => {
  try {
    return localStorage.getItem(WS_KEY) || "";
  } catch {
    return "";
  }
};
function useWorkspace(id) {
  currentWorkspace = id || "";
  try {
    if (id) localStorage.setItem(WS_KEY, id);
    else localStorage.removeItem(WS_KEY);
  } catch {
  }
}
var currentWorkspaceInfo = () => platform?.workspaces.find((w) => w.id === currentWorkspace) || null;

// Returns "ready" (a workspace is selected, or the original single team) or "create".
async function loadPlatform() {
  platform = await rpc("gs_platform", { action: "me" });
  const list = platform.workspaces;
  const pick = list.find((w) => w.id === storedWorkspace()) || list.find((w) => w.status === "active") || list[0];
  useWorkspace(pick?.id || "");
  renderWorkspaceSwitch();
  return pick || platform.tenancy !== "multi" ? "ready" : "create";
}

// Signed in: pick the workspace, then load it (or offer to create one).
async function startWorkspace() {
  try {
    const status = await loadPlatform();
    if (location.hash === "#platform" && platform.admin) return showPlatformConsole();
    if (status === "create") return showCreateWorkspace();
  } catch (error) {
    // Offline or platform unreachable: keep the last workspace so the saved home can show.
    currentWorkspace = storedWorkspace();
  }
  refresh(true);
}

// Errors from the workspace router (src/platform.js).
function workspaceRouteError(error) {
  if (error.code === "PT404") {
    useWorkspace("");
    startWorkspace();
    return true;
  }
  if (error.code === "PT423") {
    authCard("워크스페이스 일시 중지", esc(error.message), `<div class="row">${workspaceButtons()}<button type="button" data-auth="logout">로그아웃</button></div>`);
    return true;
  }
  return false;
}

function authCard(title, info, body) {
  const v = $("authView");
  $("boot").hidden = true;
  $("workspace").hidden = true;
  $("platformView").hidden = true;
  v.hidden = false;
  v.innerHTML = `<div class="auth-card panel"><span class="logo-mark auth-logo" aria-hidden="true"></span><p class="section-code">SYSNAL PULSE</p><h1>${title}</h1><p class="meta">${info}</p>${body}<p id="authNotice" role="status" class="meta"></p></div>`;
  v.onclick = async (event) => {
    const next = event.target.closest("button")?.dataset.auth;
    if (next === "retry") location.reload();
    if (next === "logout") await auth.signOut({ scope: "local" });
  };
}
var workspaceButtons = () => (platform?.workspaces || []).filter((w) => w.id !== currentWorkspace && w.status === "active").map((w) => `<button type="button" data-ws="${esc(w.id)}">${esc(w.name)}</button>`).join("");

function showCreateWorkspace(notice = "") {
  const email = platform?.email || "";
  const first = !(platform?.workspaces || []).length;
  authCard(
    first ? "워크스페이스 만들기" : "새 워크스페이스",
    `${platform?.trial_days || 14}일 동안 모든 기능을 무료로 써 볼 수 있어요. 카드 등록은 필요 없어요.`,
    `<form id="wsCreate">
      <label>워크스페이스 이름<input name="name" required maxlength="60" placeholder="예: Acme" autocomplete="organization"></label>
      <label>내 이름<input name="owner_name" required maxlength="80" autocomplete="name"></label>
      <button class="primary">워크스페이스 만들기</button>
    </form>
    ${first ? `<p class="meta">팀에 초대받으셨나요? PM에게 <strong>${esc(email)}</strong> 주소를 팀원으로 추가해 달라고 요청한 뒤 다시 확인하세요.</p>` : ""}
    <div class="row auth-links">${first ? '<button type="button" class="small ghost" data-auth="retry">초대 다시 확인</button>' : `<button type="button" class="small ghost" data-ws="${esc(currentWorkspace)}">돌아가기</button>`}${platform?.admin ? '<button type="button" class="small ghost" data-platform="open">관리자 콘솔</button>' : ""}<button type="button" class="small ghost" data-auth="logout">로그아웃</button></div>`
  );
  $("authNotice").textContent = notice;
  const form = $("wsCreate");
  form.onsubmit = async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const btn = form.querySelector("button");
    btn.disabled = true;
    try {
      const ws = await rpc("gs_platform", { action: "create", name: data.name, owner_name: data.owner_name });
      useWorkspace(ws.id);
      location.hash = "#home";
      location.reload();
    } catch (error) {
      $("authNotice").textContent = error.message;
      btn.disabled = false;
    }
  };
  form.querySelector("input").focus();
}

// Rail (desktop) and 나 tab (mobile): switch workspace / create / admin console.
function workspaceOptions() {
  const list = platform?.workspaces || [];
  return list.map((w) => `<option value="${esc(w.id)}" ${w.id === currentWorkspace ? "selected" : ""}>${esc(w.name)}${w.status === "suspended" ? " (중지됨)" : ""}</option>`).join("") + (platform?.tenancy === "multi" || list.length ? '<option value="+new">＋ 새 워크스페이스</option>' : "") + (platform?.admin ? '<option value="+admin">Pulse 관리자 콘솔</option>' : "");
}
function renderWorkspaceSwitch() {
  const el = $("workspaceSwitch");
  if (!el) return;
  const show = platform && (platform.workspaces.length > 1 || platform.admin || platform.tenancy === "multi" && platform.workspaces.length);
  el.hidden = !show;
  el.innerHTML = show ? `<label><span class="sr-only">워크스페이스</span><select data-ws-select>${workspaceOptions()}</select></label>` : "";
}
function workspaceSection() {
  if (!platform || !(platform.workspaces.length > 1 || platform.admin || platform.tenancy === "multi")) return "";
  const info = currentWorkspaceInfo();
  const trial = info?.access === "trial" ? trialDaysLeft(info) : null;
  const plan = info?.access === "read_only" ? "읽기 전용이에요. 요금제를 고르면 다시 기록할 수 있어요." : info && ["active", "past_due"].includes(info.access) && planNames[info.plan] ? `${planNames[info.plan]} 요금제를 쓰고 있어요.` : "";
  return `<section class="home-card"><header><h2>워크스페이스</h2>${ownsBilling() ? button("요금제·결제", 'data-go="billing"', "small ghost") : ""}</header>
    ${trial != null ? `<p class="meta">무료 체험 ${trial}일 남았어요.</p>` : plan ? `<p class="meta">${esc(plan)}</p>` : ""}
    <label>지금 보는 워크스페이스<select data-ws-select>${workspaceOptions()}</select></label></section>`;
}
function switchWorkspace(id) {
  if (id === "+new") return showCreateWorkspace();
  if (id === "+admin") {
    location.hash = "#platform";
    return showPlatformConsole();
  }
  if (!id || id === currentWorkspace && !$("workspace").hidden) return;
  useWorkspace(id);
  location.hash = "#home";
  location.reload();
}
document.addEventListener("change", (event) => {
  const sel = event.target.closest("[data-ws-select]");
  if (sel) switchWorkspace(sel.value);
});
document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-ws], [data-platform]");
  if (!control) return;
  if (control.dataset.ws != null) return switchWorkspace(control.dataset.ws);
  const act = control.dataset.platform;
  if (act === "open") {
    location.hash = "#platform";
    return showPlatformConsole();
  }
  if (act === "close") {
    $("platformView").hidden = true;
    location.hash = "#home";
    return platform.workspaces.length || platform.tenancy !== "multi" ? location.reload() : showCreateWorkspace();
  }
  if (act === "refresh") return showPlatformConsole();
  if (act === "detail") return platformDetail(control.dataset.id, control);
  if (act === "extend" || act === "endtrial") return platformTrial(control.dataset.id, act, control);
  if (act === "suspend" || act === "resume") return platformStatus(control.dataset.id, act === "suspend" ? "suspended" : "active", control);
});

// ── Integrated admin console (PLATFORM_ADMINS) ──
var platformFilter = "";
var presetLabels = { startup: "스타트업", game: "게임·콘텐츠", general: "일반" };
var dateOf = (iso) => iso ? new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: "Asia/Seoul" }).format(new Date(iso)) : "—";
var planNames = { team: "Team", growth: "Growth", scale: "Scale" };
var planLabel = (w) => w.plan === "legacy" || w.storage === "legacy" ? "기존 팀"
  : w.access === "trial" ? `체험 ${w.trial_days_left ?? ""}일`
  : w.access === "read_only" ? "읽기 전용"
  : `${planNames[w.plan] || w.plan} · ${w.interval === "year" ? "연" : "월"} ${w.seats || w.members}석${w.access === "past_due" ? " · 결제 실패" : w.cancel_at_period_end ? " · 해지 예정" : ""}`;
var planTone = (w) => w.access === "read_only" || w.access === "past_due" ? "late" : w.access === "trial" ? "wait" : "good";
async function showPlatformConsole() {
  const v = $("platformView");
  $("boot").hidden = true;
  $("authView").hidden = true;
  $("workspace").hidden = true;
  v.hidden = false;
  v.setAttribute("aria-busy", "true");
  v.innerHTML = `<div class="platform-shell"><p class="meta">불러오는 중이에요.</p></div>`;
  try {
    const data = await rpc("gs_platform", { action: "admin_list" });
    const t = data.totals;
    const stat = (label, value, note = "") => `<div class="platform-stat"><span>${esc(label)}</span><strong>${esc(value)}</strong>${note ? `<small>${esc(note)}</small>` : ""}</div>`;
    const rows = data.workspaces.map((w) => `<tr data-row="${esc([w.name, w.brand, w.owner_email, w.owner_name].join(" ").toLowerCase())}">
        <td><strong>${esc(w.name || "(설정 전)")}</strong><small>${esc([w.brand !== w.name ? w.brand : "", w.setup ? presetLabels[w.preset] || "" : "설정 전"].filter(Boolean).join(" · "))}</small></td>
        <td>${esc(w.owner_name || "")}<small>${esc(w.owner_email || "")}</small></td>
        <td class="num">${esc(w.members)}</td>
        <td class="num">${esc(w.records)}</td>
        <td class="num">${esc(w.milestones)}</td>
        <td><span class="chip ${planTone(w)}">${esc(planLabel(w))}</span>${w.access === "trial" || w.access === "read_only" ? `<small>체험 종료 ${esc(dateOf(w.trial_ends_at))}</small>` : w.current_period_end ? `<small>${w.cancel_at_period_end ? "해지" : "갱신"} ${esc(dateOf(w.current_period_end))}</small>` : ""}</td>
        <td>${esc(dateOf(w.created_at))}</td>
        <td>${esc(w.last_active_at ? relativeTime(w.last_active_at) : "—")}</td>
        <td>${w.status === "suspended" ? '<span class="chip late">중지됨</span>' : '<span class="chip good">사용 중</span>'}</td>
        <td class="platform-actions">${button("팀원", `data-platform="detail" data-id="${esc(w.id)}"`, "small ghost")}${w.storage === "do" && (w.access === "trial" || w.access === "read_only") ? button("체험 +14일", `data-platform="extend" data-id="${esc(w.id)}"`, "small ghost") + (w.access === "trial" ? button("체험 종료", `data-platform="endtrial" data-id="${esc(w.id)}"`, "small ghost") : "") : ""}${w.status === "suspended" ? button("재개", `data-platform="resume" data-id="${esc(w.id)}"`, "small") : button("중지", `data-platform="suspend" data-id="${esc(w.id)}"`, "small ghost")}</td>
      </tr><tr class="platform-detail" id="detail-${esc(w.id)}" hidden><td colspan="10"></td></tr>`).join("");
    v.innerHTML = `<div class="platform-shell">
      <header class="platform-head"><div><p class="section-code">SYSNAL PULSE · ADMIN</p><h1>전체 워크스페이스</h1><p class="meta">어떤 PM이 어떤 프로젝트를 운영하는지, 팀 규모와 활동, 체험 상태를 한눈에 봐요.</p></div>
        <div class="row">${button("새로고침", 'data-platform="refresh"', "small")}${button("앱으로", 'data-platform="close"', "small ghost")}</div></header>
      <div class="platform-stats">${stat("워크스페이스", t.workspaces)}${stat("최근 7일 활동", t.active_7d)}${stat("체험 중", t.trials)}${stat("유료", t.paid, `읽기 전용 ${t.read_only}`)}${stat("MRR", "$" + t.mrr.toLocaleString("en-US"))}${stat("활성 팀원", t.members)}${stat("가입 계정", t.accounts, `최근 7일 +${t.accounts_7d}`)}</div>
      <label class="platform-search">검색<input type="search" id="platformSearch" placeholder="워크스페이스, PM 이름, 이메일" value="${esc(platformFilter)}"></label>
      <div class="platform-table-wrap"><table class="platform-table">
        <thead><tr><th>워크스페이스 · 프로젝트</th><th>PM (소유자)</th><th class="num">팀원</th><th class="num">기록</th><th class="num">마일스톤</th><th>요금제</th><th>만든 날</th><th>최근 활동</th><th>상태</th><th><span class="sr-only">작업</span></th></tr></thead>
        <tbody>${rows || `<tr><td colspan="10">${empty("아직 워크스페이스가 없어요.")}</td></tr>`}</tbody></table></div>
      <p id="platformNotice" class="meta" role="status"></p></div>`;
    const search = $("platformSearch");
    search.oninput = () => {
      platformFilter = search.value.trim().toLowerCase();
      for (const tr of v.querySelectorAll("tr[data-row]")) {
        tr.hidden = Boolean(platformFilter) && !tr.dataset.row.includes(platformFilter);
        tr.nextElementSibling.hidden = true;
      }
    };
    if (platformFilter) search.oninput();
  } catch (error) {
    v.innerHTML = `<div class="platform-shell">${panel("관리자 콘솔을 열 수 없어요", empty(error.message), button("앱으로", 'data-platform="close"', "small"))}</div>`;
  } finally {
    v.setAttribute("aria-busy", "false");
  }
}
async function platformDetail(id, control) {
  const row = $("detail-" + id);
  if (!row.hidden) {
    row.hidden = true;
    return;
  }
  control.disabled = true;
  try {
    const d = await rpc("gs_platform", { action: "admin_detail", id });
    row.querySelector("td").innerHTML = d.members.length ? `<ul class="platform-members">${d.members.map((m) => `<li><span>${esc(m.email || "(이메일 없음)")}</span><span class="chip ${m.role === "owner" ? "good" : m.role === "admin" ? "active" : "draft"}">${esc({ owner: "소유자", admin: "관리자", member: "팀원" }[m.role] || m.role)}</span>${m.active ? m.joined ? "" : '<span class="meta">초대됨 · 미가입</span>' : '<span class="meta">비활성</span>'}</li>`).join("")}</ul>` : empty("팀원이 없어요.");
    row.hidden = false;
  } catch (error) {
    $("platformNotice").textContent = error.message;
  } finally {
    control.disabled = false;
  }
}
async function platformTrial(id, act, control) {
  if (act === "endtrial" && !confirm("체험을 지금 끝낼까요? 요금제를 고를 때까지 읽기 전용이 돼요.")) return;
  control.disabled = true;
  try {
    await rpc("gs_platform", act === "extend" ? { action: "admin_trial", id, days: 14 } : { action: "admin_trial", id, end: true });
    await showPlatformConsole();
    $("platformNotice").textContent = act === "extend" ? "체험을 14일 연장했어요." : "체험을 종료했어요.";
  } catch (error) {
    $("platformNotice").textContent = error.message;
    control.disabled = false;
  }
}
async function platformStatus(id, status, control) {
  if (status === "suspended" && !confirm("이 워크스페이스를 중지할까요? 팀원 모두 접속할 수 없게 돼요.")) return;
  control.disabled = true;
  try {
    await rpc("gs_platform", { action: "admin_status", id, status });
    await showPlatformConsole();
    $("platformNotice").textContent = status === "suspended" ? "워크스페이스를 중지했어요." : "워크스페이스를 다시 열었어요.";
  } catch (error) {
    $("platformNotice").textContent = error.message;
    control.disabled = false;
  }
}
