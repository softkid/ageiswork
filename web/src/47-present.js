// v4 · presentation day (docs/PRD-v4.md F7). The PM picks a date and audience; Pulse drafts a
// slide deck and a progress report from the records. Everyone on the team can read, present and
// print it; managers edit (one text box per deck), rebuild from facts, polish with AI, and share.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var presentData = null;
var presentOpen = "";   // selected presentation id
var presentTab = "slides";

async function loadPresentations(force = false) {
  if (presentData && !presentData.error && !force) return;
  try {
    presentData = await rpc("gs_presentation", { input: { action: "list" } });
    if (!presentData.presentations.some((p) => p.id === presentOpen)) presentOpen = upcomingPresentation()?.id || presentData.presentations[0]?.id || "";
  } catch (error) {
    presentData = { error: error.message };
  }
  if (state.screen === "present") render();
}
var upcomingPresentation = () => [...(presentData?.presentations || [])].filter((p) => p.present_on >= today()).sort((a, b) => a.present_on.localeCompare(b.present_on))[0];
var dDay = (date) => {
  const n = Math.round((Date.parse(date) - Date.parse(today())) / 864e5);
  return n === 0 ? "D-DAY" : n > 0 ? `D-${n}` : `D+${-n}`;
};
var slideHtml = (s, i, total) => `<div class="deck-slide${i === 0 ? " cover" : ""}"><span class="deck-no">${i + 1} / ${total}</span><h3>${esc(s.title)}</h3><ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`;
var sourceLabel = { facts: "기록에서 자동 생성", ai: "AI로 다듬음", edited: "직접 수정함" };

// Deck ⇄ text: "# 제목", "- 항목", "> 발표자 메모".
var deckToText = (slides) => slides.map((s) => [`# ${s.title}`, ...s.bullets.map((b) => `- ${b}`), ...s.notes ? s.notes.split("\n").map((n) => `> ${n}`) : []].join("\n")).join("\n\n");
function textToDeck(text) {
  const slides = [];
  for (const raw of String(text || "").split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#")) slides.push({ title: line.replace(/^#+\s*/, ""), bullets: [], notes: "" });
    else {
      if (!slides.length) slides.push({ title: "", bullets: [], notes: "" });
      const s = slides.at(-1);
      if (line.startsWith(">")) s.notes = [s.notes, line.replace(/^>\s?/, "")].filter(Boolean).join("\n");
      else s.bullets.push(line.replace(/^[-*•]\s*/, ""));
    }
  }
  return slides;
}

function presentView() {
  if (!presentData) {
    loadPresentations();
    return `<div class="loading">발표 자료를 불러오는 중이에요.</div>`;
  }
  if (presentData.error) return panel("발표 자료를 불러오지 못했어요", empty(presentData.error));
  const manage = presentData.can_manage;
  const list = presentData.presentations;
  const p = list.find((x) => x.id === presentOpen);
  const tabs = list.length ? `<div class="present-list" role="tablist" aria-label="발표">${list.map((x) => `<button type="button" role="tab" class="present-pick ${x.id === presentOpen ? "on" : ""}" aria-selected="${x.id === presentOpen}" data-present="pick" data-id="${esc(x.id)}"><strong>${esc(x.title)}</strong><span class="meta">${esc(dateLabel(x.present_on))} · ${dDay(x.present_on)}${x.shared_at ? " · 최종 공유" : ""}</span></button>`).join("")}</div>` : "";
  let body = panel("아직 발표 일정이 없어요", empty(manage ? "발표일을 정하면 그동안의 기록으로 진행 보고서와 슬라이드 초안을 바로 만들어 팀에 공유해요." : "PM이 발표일을 정하면 여기에서 자료를 볼 수 있어요."));
  if (p) {
    const ai = aiOn();
    const actions = `<div class="row present-actions">${button("발표 모드", 'data-present="show"', "small primary")}${button("PDF로 저장·인쇄", 'data-present="print"', "small")}${manage ? button("수정", 'data-present="edit"', "small") + button("기록으로 다시 만들기", 'data-present="facts"', "small ghost") + (ai ? button("AI로 다듬기", 'data-present="ai"', "small ghost") : "") + button(p.shared_at ? "다시 공유" : "팀에 최종 공유", 'data-present="share"', "small ghost") + button("보관", 'data-present="archive"', "small ghost") : ""}</div>`;
    const viewTabs = `<div class="view-switch" role="group" aria-label="보기">${[["slides", `슬라이드 ${p.slides.length}장`], ["report", "진행 보고서"]].map(([id, label]) => `<button type="button" class="small" data-present-tab="${id}" aria-pressed="${presentTab === id}">${label}</button>`).join("")}</div>`;
    const content = presentTab === "report" ? `<pre class="present-report" data-raw>${esc(p.report)}</pre>` : `<div class="deck-grid">${p.slides.map((s, i) => slideHtml(s, i, p.slides.length)).join("")}</div>`;
    body = `<section class="home-card present-card"><header><div><p class="section-code">${dDay(p.present_on)} · ${esc(dateLabel(p.present_on))}</p><h2 data-raw>${esc(p.title)}</h2><p class="meta">${p.audience ? `대상 ${esc(p.audience)} · ` : ""}보고 기간 ${esc(dateLabel(p.period_from))} ~ ${esc(dateLabel(p.present_on))} · ${esc(sourceLabel[p.source] || "")} · ${esc(timeOf(p.updated_at))}${p.shared_at ? ` · 최종 공유 ${esc(timeOf(p.shared_at))}` : ""}</p></div></header>${actions}${viewTabs}${content}</section>`;
  }
  return hero("발표 자료", "외부 경영진 발표를 위한 진행 보고서와 슬라이드예요. 발표일을 정하면 기록에서 자동으로 만들고 팀 모두에게 공유돼요.", false, "오늘 " + dateLabel(today())) +
    (manage ? `<div class="row product-add">${button("＋ 발표 일정 만들기", 'data-present="new"', "primary")}</div>` : "") + tabs + body;
}

function presentDeck(p, start = 0) {
  let i = start;
  const box = document.createElement("div");
  box.className = "deck-show";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "발표 모드");
  box.tabIndex = -1;
  const draw = () => {
    box.innerHTML = `${slideHtml(p.slides[i], i, p.slides.length)}${p.slides[i].notes ? `<p class="deck-notes">${esc(p.slides[i].notes)}</p>` : ""}<div class="deck-controls"><button type="button" data-deck="prev" aria-label="이전">‹</button><button type="button" data-deck="close">닫기 (Esc)</button><button type="button" data-deck="next" aria-label="다음">›</button></div>`;
  };
  const close = () => {
    document.removeEventListener("keydown", keys);
    box.remove();
    document.exitFullscreen?.().catch(() => {});
  };
  const move = (d) => {
    i = Math.max(0, Math.min(p.slides.length - 1, i + d));
    draw();
  };
  const keys = (e) => {
    if (e.key === "Escape") close();
    if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); move(1); }
    if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); move(-1); }
  };
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-deck]")?.dataset.deck;
    if (b === "close") return close();
    move(b === "prev" ? -1 : 1);
  });
  document.addEventListener("keydown", keys);
  draw();
  document.body.append(box);
  box.requestFullscreen?.().catch(() => {});
  box.focus();
}

function printDeck(p) {
  const holder = document.createElement("div");
  holder.id = "deckPrint";
  holder.innerHTML = p.slides.map((s, i) => slideHtml(s, i, p.slides.length)).join("") + `<section class="deck-print-report"><h2>${esc(p.title)} · 진행 보고서</h2><pre>${esc(p.report)}</pre></section>`;
  document.body.append(holder);
  document.body.classList.add("printing-deck");
  const done = () => {
    document.body.classList.remove("printing-deck");
    holder.remove();
    window.removeEventListener("afterprint", done);
  };
  window.addEventListener("afterprint", done);
  window.print();
  setTimeout(done, 1500);
}

function editPresentation(p) {
  modal("발표 자료 수정",
    field("발표 제목", input("title", p.title, 'required maxlength="120"')) + field("발표 대상", input("audience", p.audience, 'maxlength="120"')) + field("발표일", input("present_on", p.present_on, 'type="date" required')) +
    `<label class="wide">슬라이드 · "# 제목", "- 항목", "> 발표자 메모"<textarea name="deck" rows="18" maxlength="40000" class="deck-text">${esc(deckToText(p.slides))}</textarea></label>` +
    `<label class="wide">진행 보고서<textarea name="report" rows="12" maxlength="20000">${esc(p.report)}</textarea></label>`,
    async (values) => {
      const slides = textToDeck(values.deck);
      if (!slides.length) throw new Error("슬라이드가 한 장 이상 있어야 해요. '# 제목'으로 시작해 주세요.");
      await rpc("gs_presentation", { input: { action: "save", id: p.id, version: p.version, title: values.title, audience: values.audience, present_on: values.present_on, report: values.report, slides } });
      await loadPresentations(true);
      return {};
    });
}

document.addEventListener("click", async (event) => {
  const tab = event.target.closest("[data-present-tab]");
  if (tab) {
    presentTab = tab.dataset.presentTab;
    return render();
  }
  const control = event.target.closest("[data-present]");
  if (!control || !presentData) return;
  const act = control.dataset.present;
  const p = presentData.presentations.find((x) => x.id === presentOpen);
  if (act === "pick") {
    presentOpen = control.dataset.id;
    return render();
  }
  if (act === "new") {
    const nextMs = (state.data?.milestones || state.project?.milestones || []).find((m) => !m.completed_on && m.due_on >= today());
    return modal("발표 일정 만들기",
      field("발표 제목", input("title", "프로젝트 진행 발표", 'required maxlength="120"')) + field("발표 대상", input("audience", "", 'maxlength="120" placeholder="예: 경영진 정기 보고, 투자사 월간 미팅"')) + field("발표일", input("present_on", nextMs?.due_on || "", 'type="date" required')) +
      `<p class="meta wide">지난 발표 다음 날(처음이면 4주 전)부터 발표일까지의 기록으로 보고서와 슬라이드를 바로 만들고, 팀 모두에게 알려요. 만든 뒤 자유롭게 고칠 수 있어요.</p>`,
      async (values) => {
        const created = await rpc("gs_presentation", { input: { action: "create", ...values } });
        presentOpen = created.id;
        presentTab = "slides";
        await loadPresentations(true);
        return {};
      }, "만들기");
  }
  if (!p) return;
  if (act === "show") return presentDeck(p);
  if (act === "print") return printDeck(p);
  if (act === "edit") return editPresentation(p);
  if (act === "archive" && !confirm("이 발표 자료를 보관할까요?")) return;
  if ((act === "facts" || act === "ai") && p.source === "edited" && !confirm("직접 고친 내용이 새 초안으로 바뀌어요. 계속할까요?")) return;
  control.disabled = true;
  const label = control.textContent;
  if (act === "ai") control.textContent = "AI가 다듬는 중…";
  try {
    if (act === "facts" || act === "ai") await rpc("gs_presentation", { input: { action: "regenerate", id: p.id, version: p.version, ai: act === "ai" } });
    if (act === "share") {
      await rpc("gs_presentation", { input: { action: "share", id: p.id } });
      flash("팀 모두에게 최종 자료를 알렸어요.");
    }
    if (act === "archive") await rpc("gs_presentation", { input: { action: "archive", id: p.id } });
    await loadPresentations(true);
  } catch (error) {
    flash(error.message);
    control.disabled = false;
    control.textContent = label;
  }
});
