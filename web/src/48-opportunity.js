// v4 F8 · global opportunity board (docs/PRD-v4.md). Live global hackathons (Devpost feed),
// hand-picked global programs (hackathon hubs, accelerators, crowdfunding, competitions; Korea
// after global), and the team's applications with drafts built from the records.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var oppData = null;
var oppFilter = { theme: "", online: false, q: "", kind: "all" };
var trackStates = { interested: ["관심", "draft"], preparing: ["준비 중", "active"], submitted: ["제출함", "wait"], won: ["선정·수상", "good"], lost: ["미선정", "late"], dropped: ["접음", "draft"] };
var kindNames = { hackathon: "해커톤", accelerator: "액셀러레이터·초기 투자", crowdfunding: "크라우드펀딩·런칭", competition: "창업대회·경진대회" };

async function loadOpportunities(force = false) {
  if (oppData && !oppData.error && !force) return;
  try {
    oppData = await rpc("gs_opportunity", { input: { action: "board" } });
    if (!oppFilter.init) {
      oppFilter.online = oppData.prefs.online_only;
      oppFilter.init = true;
    }
  } catch (error) {
    oppData = { error: error.message };
  }
  if (state.screen === "opportunities") render();
}
var daysTo = (date) => date ? Math.round((Date.parse(date) - Date.parse(today())) / 864e5) : null;
var dueChip = (date) => {
  const n = daysTo(date);
  if (n == null) return "";
  return badge(n < 0 ? "마감" : n === 0 ? "오늘 마감" : `마감 D-${n}`, n <= 7 ? "late" : n <= 21 ? "wait" : "");
};

function liveCard(o, tracked, manage) {
  const prefs = oppData.prefs.themes;
  // External images stay off (CSP img-src 'self'); a monogram tile stands in.
  return `<article class="opp-card"><span class="opp-thumb" aria-hidden="true">${esc(monogram(o.title))}</span>
    <div class="opp-body"><h3><a href="${esc(o.url)}" target="_blank" rel="noopener noreferrer">${esc(o.title)}</a></h3>
      <p class="meta">${[o.organizer, o.online ? "온라인" : o.location, o.period].filter(Boolean).map(esc).join(" · ")}</p>
      <div class="opp-tags">${dueChip(o.ends_on)}${o.prize ? badge(`상금 ${o.prize}`, "good") : ""}${o.registrations ? badge(`참가 ${o.registrations.toLocaleString("en-US")}명`) : ""}${o.invite_only ? badge("초대제") : ""}${o.themes.map((t) => `<span class="chip ${prefs.includes(t) ? "active" : "draft"}">${esc(t)}</span>`).join("")}</div>
      <div class="row">${button("공식 페이지", `data-opp="open" data-url="${esc(o.url)}"`, "small ghost")}${tracked ? badge("지원 목록에 있음", "good") : manage ? button("지원 준비", `data-opp="track" data-ref="${esc(o.id)}"`, "small primary") : ""}</div></div></article>`;
}

function trackCard(t, manage) {
  const [label, tone] = trackStates[t.status] || trackStates.interested;
  return `<li class="opp-track"><div class="opp-track-head"><strong>${t.url ? `<a href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">${esc(t.title)}</a>` : esc(t.title)}</strong>${badge(label, tone)}${dueChip(t.deadline)}<span class="meta">${esc(kindNames[t.kind] || t.kind)}</span></div>
    ${t.notes ? `<p class="meta" data-raw>${esc(t.notes)}</p>` : ""}
    ${t.application ? `<details><summary>지원서 초안 (${t.lang === "ko" ? "한국어" : "English"})</summary><pre class="present-report" data-raw>${esc(t.application)}</pre></details>` : ""}
    <div class="row">${t.application ? button("복사", `data-opp="copy" data-id="${esc(t.id)}"`, "small ghost") : ""}${manage ? button(t.application ? "지원서 다시 만들기" : "지원서 초안 만들기", `data-opp="draft" data-id="${esc(t.id)}"`, "small") + (aiOn() ? button("AI로 지원서 쓰기", `data-opp="ai" data-id="${esc(t.id)}"`, "small") : "") + button("상태·수정", `data-opp="edit" data-id="${esc(t.id)}"`, "small ghost") + button("삭제", `data-opp="remove" data-id="${esc(t.id)}"`, "small ghost") : ""}${t.url ? button("공식 페이지에서 제출", `data-opp="open" data-url="${esc(t.url)}"`, "small ghost") : ""}</div></li>`;
}

function opportunitiesView() {
  if (!oppData) {
    loadOpportunities();
    return `<div class="loading">글로벌 해커톤과 프로그램을 불러오는 중이에요.</div>`;
  }
  if (oppData.error) return panel("기회 보드를 불러오지 못했어요", empty(oppData.error));
  const manage = oppData.can_manage;
  const tracked = new Set(oppData.tracks.map((t) => t.ref));
  const prefs = oppData.prefs.themes;
  const q = oppFilter.q.toLocaleLowerCase();
  const live = oppData.live
    .filter((o) => !oppFilter.online || o.online)
    .filter((o) => !oppFilter.theme || o.themes.includes(oppFilter.theme))
    .filter((o) => !q || [o.title, o.organizer, ...o.themes].join(" ").toLocaleLowerCase().includes(q))
    .map((o) => ({ o, score: o.themes.filter((t) => prefs.includes(t)).length }))
    .sort((a, b) => b.score - a.score || String(a.o.ends_on || "9").localeCompare(String(b.o.ends_on || "9")))
    .map(({ o }) => o);
  const themes = [...new Set(oppData.live.flatMap((o) => o.themes))].sort();
  const sync = oppData.sync.devpost;
  const syncLine = sync ? `${sync.ok ? `Devpost에서 ${sync.count}개 동기화` : `동기화 실패 (${esc(sync.error)})`} · ${esc(timeOf(sync.synced_at))}` : "아직 동기화하지 않았어요";
  const tracks = oppData.tracks;
  const active = tracks.filter((t) => !["won", "lost", "dropped"].includes(t.status));
  const done = tracks.filter((t) => ["won", "lost", "dropped"].includes(t.status));
  const trackSection = `<section class="home-card"><header><h2>우리 팀 지원 현황</h2>${manage ? button("＋ 직접 추가", 'data-opp="custom"', "small ghost") : ""}</header>
    ${tracks.length ? `<ul class="opp-tracks">${active.map((t) => trackCard(t, manage)).join("")}</ul>${done.length ? `<details><summary class="meta">끝난 지원 ${done.length}건</summary><ul class="opp-tracks">${done.map((t) => trackCard(t, manage)).join("")}</ul></details>` : ""}`
      : `<p class="meta">아래에서 해커톤이나 프로그램의 "지원 준비"를 누르면 여기에 모이고, 팀 기록으로 지원서 초안을 만들 수 있어요.</p>`}
    <p class="meta">이 플랫폼들은 외부 제출 API가 없어서 제출은 각 공식 페이지에서 해요. Pulse는 초안 작성과 마감·상태 관리를 맡아요.</p></section>`;
  const filters = `<div class="opp-filters"><label class="platform-search">검색<input type="search" id="oppSearch" value="${esc(oppFilter.q)}" placeholder="이름, 주최, 분야 (예: AI, Web3, Health)"></label>
    <label>분야<select id="oppTheme"><option value="">전체</option>${themes.map((t) => `<option value="${esc(t)}" ${t === oppFilter.theme ? "selected" : ""}>${esc(t)}${prefs.includes(t) ? " ★" : ""}</option>`).join("")}</select></label>
    <label class="inline-check"><input type="checkbox" id="oppOnline" ${oppFilter.online ? "checked" : ""}> 온라인만</label>
    ${manage ? button("관심 분야 저장", 'data-opp="prefs"', "small ghost") : ""}</div>`;
  const liveSection = `<section class="panel"><div class="section-title"><h2>지금 열린 글로벌 해커톤</h2><span class="meta">${syncLine}${manage ? " · " + button("새로 고침", 'data-opp="refresh"', "small ghost") : ""}</span></div>
    ${prefs.length ? `<p class="meta">관심 분야(${prefs.map(esc).join(", ")})와 맞는 해커톤이 먼저 보여요.</p>` : ""}${filters}
    ${live.length ? `<div class="opp-grid">${live.slice(0, 60).map((o) => liveCard(o, tracked.has(o.id), manage)).join("")}</div>` : empty(oppData.live.length ? "조건에 맞는 해커톤이 없어요." : "아직 받은 목록이 없어요. 새로 고침을 눌러 주세요.")}</section>`;
  const group = (kind) => {
    const items = oppData.catalog.filter((c) => c.kind === kind && (oppFilter.kind === "all" || oppFilter.kind === kind));
    if (!items.length) return "";
    const row = (c) => `<li class="opp-program"><div><a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(c.title)}</strong></a>${c.region === "kr" ? badge("한국") : badge("Global", "active")}<p class="meta">${esc(c.desc)}</p></div>${tracked.has("catalog:" + c.id) ? badge("지원 목록에 있음", "good") : manage ? button("지원 준비", `data-opp="track" data-ref="catalog:${esc(c.id)}"`, "small") : ""}</li>`;
    return `<section class="home-card"><header><h2>${esc(kindNames[kind])}</h2></header><ul class="opp-programs">${items.filter((c) => c.region !== "kr").map(row).join("")}${items.filter((c) => c.region === "kr").map(row).join("")}</ul></section>`;
  };
  return hero("글로벌 해커톤·기회", "전 세계 해커톤, 액셀러레이터, 크라우드펀딩, 창업대회를 한곳에서 찾고, 팀 기록으로 지원서를 만들어 마감까지 관리해요.", false, "오늘 " + dateLabel(today())) +
    trackSection + liveSection + `<h2 class="goal-title">글로벌 프로그램</h2><div class="pulse-grid">${["hackathon", "accelerator", "crowdfunding", "competition"].map(group).join("")}</div>`;
}

function editTrack(t) {
  modal("지원 상태·지원서",
    field("상태", select("status", Object.entries(trackStates).map(([id, [name]]) => ({ id, name })), t.status)) + field("마감일", input("deadline", t.deadline || "", 'type="date"')) +
    field("언어", select("lang", [{ id: "en", name: "English" }, { id: "ko", name: "한국어" }], t.lang)) +
    field("메모 · 팀 구성, 제출물, 결과", area("notes", t.notes, 2000), true) +
    `<label class="wide">지원서<textarea name="application" rows="16" maxlength="12000">${esc(t.application)}</textarea></label>`,
    async (values) => {
      await rpc("gs_opportunity", { input: { action: "update", id: t.id, version: t.version, ...values } });
      await loadOpportunities(true);
      return {};
    });
}

document.addEventListener("input", (event) => {
  if (event.target.id !== "oppSearch") return;
  oppFilter.q = event.target.value;
  clearTimeout(oppFilter.timer);
  oppFilter.timer = setTimeout(() => {
    render();
    const box = $("oppSearch");
    box?.focus();
    box?.setSelectionRange(box.value.length, box.value.length);
  }, 250);
});
document.addEventListener("change", (event) => {
  if (event.target.id === "oppTheme") oppFilter.theme = event.target.value;
  else if (event.target.id === "oppOnline") oppFilter.online = event.target.checked;
  else return;
  render();
});
document.addEventListener("click", async (event) => {
  const control = event.target.closest("[data-opp]");
  if (!control || !oppData) return;
  const act = control.dataset.opp;
  const t = oppData.tracks?.find((x) => x.id === control.dataset.id);
  if (act === "open") return window.open(control.dataset.url, "_blank", "noopener,noreferrer");
  if (act === "edit") return editTrack(t);
  if (act === "copy") {
    await navigator.clipboard?.writeText(t.application).then(() => flash("지원서를 복사했어요. 공식 페이지에 붙여 넣으세요."), () => flash("복사하지 못했어요. 상태·수정에서 직접 선택해 복사해 주세요."));
    return;
  }
  if (act === "custom") {
    return modal("직접 추가", field("이름 *", input("title", "", 'required maxlength="200" placeholder="예: Seoul AI Hackathon 2027"')) + field("종류", select("kind", Object.entries(kindNames).map(([id, name]) => ({ id, name })), "hackathon")) +
      field("공식 페이지", input("url", "", 'type="url" placeholder="https://"'), true) + field("마감일", input("deadline", "", 'type="date"')),
      async (values) => {
        await rpc("gs_opportunity", { input: { action: "track", ...values } });
        await loadOpportunities(true);
        return {};
      }, "추가");
  }
  if (act === "remove" && !confirm(`'${t.title}'을(를) 지원 목록에서 뺄까요?`)) return;
  control.disabled = true;
  const label = control.textContent;
  try {
    if (act === "refresh") {
      control.textContent = "불러오는 중…";
      oppData = { ...await rpc("gs_opportunity", { input: { action: "refresh" } }) };
      flash(oppData.sync.devpost?.ok ? "해커톤 목록을 새로 받았어요." : "Devpost에서 목록을 받지 못했어요. 잠시 후 다시 시도해 주세요.");
      return render();
    }
    if (act === "prefs") {
      const themes = oppFilter.theme ? [...new Set([...oppData.prefs.themes, oppFilter.theme])] : oppData.prefs.themes;
      await rpc("gs_opportunity", { input: { action: "prefs", themes, online_only: oppFilter.online } });
      flash(oppFilter.theme ? `'${oppFilter.theme}'을(를) 관심 분야에 넣었어요.` : "온라인 조건을 저장했어요.");
    }
    if (act === "track") {
      await rpc("gs_opportunity", { input: { action: "track", ref: control.dataset.ref } });
      flash("지원 목록에 넣었어요. 지원서 초안을 만들어 보세요.");
    }
    if (act === "draft" || act === "ai") {
      if (act === "ai") control.textContent = "AI가 쓰는 중…";
      await rpc("gs_opportunity", { input: { action: "draft", id: t.id, version: t.version, lang: t.lang, ai: act === "ai" } });
      flash("지원서 초안을 만들었어요. 펼쳐서 확인하고 고쳐 주세요.");
    }
    if (act === "remove") await rpc("gs_opportunity", { input: { action: "remove", id: t.id } });
    await loadOpportunities(true);
  } catch (error) {
    flash(error.message);
    control.disabled = false;
    control.textContent = label;
  }
});
