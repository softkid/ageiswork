// Sysnal Pulse plans & billing (docs/PRD-pulse.md P3): plan-aware menus, the 요금제·결제 screen
// (owner), and trial / read-only banners. The Worker enforces the same rules (src/billing.js).
var billingData = null;
var billingInterval = "year";
var planFeatureNames = { finance: "지출·증빙", investor: "투자자 업데이트", ai: "AI 어시스트", rewards: "성과 보상", perks: "혜택 포인트" };
var planIncludes = {
  team: ["업무·스탠드업·주간 현황", "로드맵·회의·결정", "모바일 앱과 푸시 알림", "칭찬 카드와 배지"],
  growth: ["Team의 모든 기능", "지출 승인과 증빙", "런웨이·목표·투자자 업데이트", "AI 어시스트"],
  scale: ["Growth의 모든 기능", "기여 보상과 지급액", "혜택·보너스 구간·베스팅", "맞춤 템플릿과 우선 지원"]
};
// Which plan feature a screen needs.
var screenFeature = { finance: "finance", investor: "investor", rewards: "rewards", perks: "perks" };

// Read-only workspaces keep every screen readable; otherwise the plan decides.
function planAllows(feature) {
  const info = currentWorkspaceInfo();
  if (!info || !feature) return true;
  return info.access === "read_only" || (info.features || []).includes(feature);
}
var ownsBilling = () => {
  const info = currentWorkspaceInfo();
  return Boolean(info && info.storage === "do" && info.role === "owner");
};
function screenOn(id) {
  if (id === "billing") return ownsBilling();
  return planAllows(screenFeature[id]);
}
var trialDaysLeft = (info) => info?.trial_ends_at ? Math.max(0, Math.ceil((Date.parse(info.trial_ends_at) - Date.now()) / 864e5)) : null;

// Banner above every screen: read-only, payment problem, trial ending.
function renderPlanBar() {
  const bar = $("planBar");
  if (!bar) return;
  const info = currentWorkspaceInfo();
  let text = "";
  let tone = "wait";
  if (info?.access === "archived" || info?.access === "closed") {
    const until = info.archive_until ? dateLabel(info.archive_until.slice(0, 10)) : "";
    text = info.access === "closed" ? "보관 기간이 끝났어요. 소유자만 백업을 받을 수 있어요."
      : until ? `프로젝트가 끝나 보관 중이에요. ${until}까지 내 기록을 내보내 두세요.` : "프로젝트가 끝나 보관 중이에요. 읽기와 내보내기만 할 수 있어요.";
    bar.hidden = false;
    bar.className = "plan-bar late";
    bar.innerHTML = `<span>${esc(text)}</span>${info.access === "archived" && state.screen !== "myrecord" ? button("내 기록 내보내기", 'data-go="myrecord"', "small primary") : ""}${ownsBilling() && state.screen !== "billing" ? button("보관 설정", 'data-go="billing"', "small") : ""}`;
    return;
  }
  if (info?.access === "read_only") {
    text = "무료 체험이 끝나 읽기 전용이에요. 기록은 그대로 있고 내보내기도 할 수 있어요.";
    tone = "late";
  } else if (info?.access === "past_due") {
    text = "결제가 실패해 다시 시도하고 있어요. 결제 수단을 확인해 주세요.";
    tone = "late";
  } else if (info?.access === "trial" && trialDaysLeft(info) <= 3) {
    text = `무료 체험이 ${trialDaysLeft(info)}일 남았어요.`;
  }
  bar.hidden = !text;
  bar.className = `plan-bar ${tone}`;
  bar.innerHTML = text ? `<span>${esc(text)}</span>${ownsBilling() && state.screen !== "billing" ? button("요금제 선택", 'data-go="billing"', "small primary") : ownsBilling() ? "" : '<span class="meta">워크스페이스 소유자가 요금제를 선택할 수 있어요.</span>'}` : "";
}

function planLockedView(screen) {
  const feature = screenFeature[screen];
  const plan = ["rewards", "perks"].includes(feature) ? "Scale" : "Growth";
  return panel(`${planFeatureNames[feature] || "이 기능"}은 ${plan} 요금제부터 쓸 수 있어요`, empty(ownsBilling() ? "요금제를 바꾸면 바로 쓸 수 있어요." : "워크스페이스 소유자에게 요금제 변경을 요청해 주세요."), ownsBilling() ? button("요금제 보기", 'data-go="billing"', "small primary") : "");
}

async function loadBilling(force = false) {
  if (billingData && !force) return;
  const info = currentWorkspaceInfo();
  if (!info) return;
  billingData = { loading: true };
  try {
    const [data] = await Promise.all([rpc("gs_platform", { action: "billing", id: info.id }), refreshPlatform()]);
    billingData = data;
    if (data.interval) billingInterval = data.interval;
  } catch (error) {
    billingData = { error: error.message };
  }
  if (state.screen === "billing") render();
}
// Re-read plan / access (after checkout or a portal change) without reloading the app.
async function refreshPlatform() {
  try {
    const me = await rpc("gs_platform", { action: "me" });
    platform = me;
    renderWorkspaceSwitch();
  } catch {
  }
}

var usd = (n) => "$" + n;
function billingView() {
  if (!billingData) {
    loadBilling();
    return `<div class="loading">요금제 정보를 불러오는 중이에요.</div>`;
  }
  const b = billingData;
  if (b.loading) return `<div class="loading">요금제 정보를 불러오는 중이에요.</div>`;
  if (b.error) return panel("요금제 정보를 불러오지 못했어요", empty(b.error), button("다시 시도", 'data-billing="reload"', "small"));
  const info = currentWorkspaceInfo();
  const days = trialDaysLeft(info);
  if (b.archived_at) return archiveView(b);
  const statusLine = b.access === "trial" ? `무료 체험 중 · ${days}일 남음 · 모든 기능을 쓸 수 있어요.`
    : b.access === "read_only" ? "무료 체험이 끝나 읽기 전용이에요. 요금제를 선택하면 바로 다시 기록할 수 있어요."
    : `${(b.plans.find((p) => p.id === b.plan) || {}).name || b.plan} · ${b.interval === "year" ? "연간" : "월간"} · 팀원 ${b.seats || b.members}명${b.current_period_end ? ` · ${b.cancel_at_period_end ? "해지 예정일" : "다음 결제일"} ${dateLabel(b.current_period_end.slice(0, 10))}` : ""}${b.access === "past_due" ? " · 결제 재시도 중" : ""}`;
  const head = `<section class="home-hero billing-head"><p class="section-code">PLAN &amp; BILLING</p><h1>요금제·결제</h1><p class="meta">${esc(statusLine)}</p>
    <div class="row">${b.subscribed || b.status ? button("결제 관리 (Polar)", 'data-billing="portal"', "small") : ""}${button("상태 새로고침", 'data-billing="reload"', "small ghost")}</div></section>`;
  if (!b.configured) return head + panel("결제 준비 중", empty("아직 결제가 열리지 않았어요. 체험 기간 동안 모든 기능을 그대로 쓸 수 있어요."));
  const toggle = `<div class="billing-interval" role="group" aria-label="결제 주기">${["year", "month"].map((i) => `<button type="button" class="small ${billingInterval === i ? "primary" : "ghost"}" data-billing-interval="${i}" aria-pressed="${billingInterval === i}">${i === "year" ? "연간 결제" : "월간 결제"}</button>`).join("")}</div>`;
  const cards = b.plans.map((p) => {
    const current = b.subscribed && b.plan === p.id;
    const available = p.available[billingInterval];
    const action = current ? `<span class="chip good">지금 쓰는 요금제</span>`
      : b.subscribed ? button("결제 관리에서 변경", 'data-billing="portal"', "small ghost")
      : available ? button(`${p.name} 선택`, `data-billing="checkout" data-plan="${p.id}"`, p.id === "growth" ? "small primary" : "small")
      : `<span class="meta">이 결제 주기로는 준비 중이에요.</span>`;
    return `<article class="billing-plan ${p.id === "growth" ? "featured" : ""} ${current ? "current" : ""}">
      <h2>${esc(p.name)}</h2>
      <p class="billing-price"><strong>${usd(p[billingInterval])}</strong><span>/ 팀원 / 월</span></p>
      <p class="meta">${billingInterval === "year" ? `연간 결제 · 월간 결제 시 ${usd(p.month)}` : `연간 결제 시 ${usd(p.year)}`}</p>
      <ul>${planIncludes[p.id].map((line) => `<li>${esc(line)}</li>`).join("")}</ul>
      <div class="row">${action}</div></article>`;
  }).join("");
  return head + panel("요금제", `<p class="meta">팀원 수(활성 ${esc(b.members)}명)만큼 결제돼요. 팀원이 늘거나 줄면 다음 결제에 일할 계산돼요. 결제는 판매 대행사 Polar가 처리하며 부가세·판매세가 포함될 수 있어요.</p>
    <div class="billing-plans">${cards}</div>`, toggle) + endProjectPanel();
}

// v5 F5 · project end: archive mode, the Archive plan, reopen.
var endProjectPanel = () => panel("프로젝트 끝내기", `<p class="meta">마지막 마일스톤이 끝났거나 활동을 마무리할 때 써요. 끝내면 워크스페이스는 읽기 전용 보관 모드가 돼요. 새 기록·수정·알림·AI는 멈추고, 읽기와 내 기록 내보내기·전체 백업은 계속돼요. 90일 동안 열 수 있고, Archive 요금제로 더 오래 보관할 수 있어요. 언제든 다시 열 수 있어요.</p>
  <div class="row">${button("프로젝트 끝내기", 'data-billing="end"', "small")}</div>`);
function archiveView(b) {
  const until = b.archive_until ? dateLabel(b.archive_until.slice(0, 10)) : "";
  const paid = b.subscribed && b.plan === "archive";
  const status = b.access === "closed" ? "보관 기간이 끝났어요. 지금은 소유자만 백업을 받을 수 있어요. Archive 요금제를 고르거나 프로젝트를 다시 열면 팀이 다시 볼 수 있어요."
    : paid ? "Archive 요금제로 보관 중이에요. 팀원 모두 읽고 내보낼 수 있어요."
    : `${dateLabel(b.archived_at.slice(0, 10))}에 프로젝트를 끝냈어요. ${until}까지 팀원 모두 읽고 내보낼 수 있어요.`;
  const otherPlan = b.subscribed && b.plan !== "archive";
  const archiveAction = paid ? `<span class="chip good">지금 쓰는 요금제</span>`
    : otherPlan ? button("결제 관리에서 Archive로 바꾸기", 'data-billing="portal"', "small")
    : !b.configured ? `<span class="meta">아직 결제가 열리지 않았어요.</span>`
    : ["year", "month"].filter((i) => b.archive.available[i]).map((i) => button(`${t(i === "year" ? "Archive 연간 결제" : "Archive 월간 결제")} · ${usd(b.archive[i])}`, `data-billing="checkout" data-plan="archive" data-interval="${i}"`, i === "year" ? "small primary" : "small")).join("") || `<span class="meta">Archive 요금제는 준비 중이에요.</span>`;
  return `<section class="home-hero billing-head"><p class="section-code">ARCHIVE</p><h1>보관 중인 프로젝트</h1><p class="meta">${esc(status)}</p>
    <div class="row">${b.subscribed || b.status ? button("결제 관리 (Polar)", 'data-billing="portal"', "small") : ""}${button("상태 새로고침", 'data-billing="reload"', "small ghost")}</div></section>` +
    panel("Archive 요금제", `<p class="meta">팀원 수와 관계없이 워크스페이스 하나에 ${usd(b.archive.month)}/월 또는 ${usd(b.archive.year)}/년이에요. 결제하는 동안 보관한 프로젝트를 팀원 모두 읽고 내보낼 수 있어요.</p>${otherPlan ? `<p class="meta">${esc("지금 쓰는 요금제는 그대로 결제되니 결제 관리에서 Archive로 바꾸거나 해지해 주세요.")}</p>` : ""}<div class="row">${archiveAction}</div>`) +
    panel("다시 열기", `<p class="meta">프로젝트를 다시 열면 기록과 알림이 돌아와요. 요금제는 다시 골라야 할 수 있어요.</p><div class="row">${button("프로젝트 다시 열기", 'data-billing="reopen"', "small")}</div>`);
}

document.addEventListener("click", async (event) => {
  const control = event.target.closest("[data-billing], [data-billing-interval]");
  if (!control) return;
  if (control.dataset.billingInterval) {
    billingInterval = control.dataset.billingInterval;
    return render();
  }
  const act = control.dataset.billing;
  if (act === "reload") {
    billingData = null;
    return loadBilling(true);
  }
  const info = currentWorkspaceInfo();
  if (act === "end") return endProjectForm(info);
  if (act === "reopen") {
    if (!confirm("프로젝트를 다시 열까요?")) return;
    try {
      billingData = await rpc("gs_platform", { action: "reopen", id: info.id });
      await refreshPlatform();
      flash("프로젝트를 다시 열었어요.");
      await refresh();
      render();
    } catch (error) {
      flash(error.message);
    }
    return;
  }
  control.disabled = true;
  try {
    const result = act === "checkout"
      ? await rpc("gs_platform", { action: "checkout", id: info.id, plan: control.dataset.plan, interval: control.dataset.interval || billingInterval })
      : await rpc("gs_platform", { action: "portal", id: info.id });
    location.href = result.url;
  } catch (error) {
    flash(error.message);
    control.disabled = false;
  }
});

function endProjectForm(info) {
  const name = info.name || "";
  modal("프로젝트 끝내기",
    `<p class="meta wide">끝내면 읽기 전용 보관 모드가 돼요. 팀원 모두 90일 동안 읽고 내 기록을 내보낼 수 있어요. 진행 중인 요금제 결제는 자동으로 멈추지 않으니 결제 관리에서 Archive로 바꾸거나 해지해 주세요.</p>` +
    field(`확인을 위해 워크스페이스 이름 "${name}"을(를) 입력해 주세요`, input("confirm", "", 'required autocomplete="off"'), true),
    async (values) => {
      billingData = await rpc("gs_platform", { action: "end_project", id: info.id, confirm: values.confirm });
      await refreshPlatform();
      flash("프로젝트를 끝냈어요. 보관 모드로 바꿨어요.");
      render();
      return {};
    }, "프로젝트 끝내기");
}
