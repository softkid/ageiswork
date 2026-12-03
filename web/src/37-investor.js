// V3.1 · investor update (docs/PRD-v3.md F9), on for the startup preset. The draft is built from
// pulse data — overall progress, milestones, confirmed decisions, squad goals and (if chosen) runway.
// Task titles and people are never included. AI can rewrite the draft; the manager edits it, then
// shares a read-only link that expires, or copies the text into an e-mail.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var investorDraft = null; // { title, body, includeRunway, model }
var investorLinks = null;
var investorFreshLink = null; // { id, url } — the full link is shown once, right after publishing

function investorFacts(includeRunway) {
  const now = today();
  const week = monday(now);
  const tasks = (state.project?.tasks || []).filter((t) => !t.deletedAt && t.status !== "취소");
  const all = progress(tasks);
  const inWeek = (iso) => iso && seoulDate(iso) >= week;
  const doneWeek = tasks.filter((t) => t.status === "완료" && inWeek(t.updatedAt)).length;
  const milestones = (state.project?.milestones || []).filter((m) => m.outcome === "pending" || (m.completed_on && m.completed_on >= shift(week, -7)))
    .sort((a, b) => a.due_on.localeCompare(b.due_on)).slice(0, 4).map((m) => {
      const p = progress(tasks.filter((t) => t.milestoneId === m.id));
      const state2 = m.outcome === "met" ? "달성" : m.outcome === "not_met" ? "미달성" : m.due_on < now ? "기한 지남" : "진행 중";
      return `${m.title} (${dateLabel(m.due_on)} 마감, ${state2}${p.percent === null ? "" : `, 진행률 ${p.percent}%`})`;
    });
  const decisions = (state.project?.records || []).filter((r) => !r.deletedAt && r.kind === "주요 결정" && r.status === "확정" && inWeek(r.updatedAt)).map((r) => r.title);
  const goals = (state.data.goals || []).map((g) => {
    const metrics = g.metrics.map((m) => `${m.name} ${metricValue(m.current, m.unit)} / 목표 ${metricValue(m.target, m.unit)}`).join(", ");
    return `${groupName(state.data.parts, g.part_id, "")} · ${g.title}${metrics ? ` — ${metrics}` : ""}`;
  });
  const runway = includeRunway && finance.ready() ? runwayModel(finance.snapshot()) : null;
  return { week, all, doneWeek, milestones, decisions, goals, runway };
}
function investorTemplate(f) {
  const list = (items) => items.map((x) => `- ${x}`).join("\n");
  const parts = [
    `이번 주 태스크 ${f.doneWeek}건을 마쳤고, 전체 진행률은 ${f.all.percent ?? 0}%예요.`,
    "## 하이라이트\n- (직접 작성)",
    f.goals.length ? `## 지표\n${list(f.goals)}` : "",
    f.milestones.length ? `## 마일스톤\n${list(f.milestones)}` : "",
    f.decisions.length ? `## 이번 주 결정\n${list(f.decisions)}` : "",
    f.runway ? `## 런웨이\n- ${runwayMonths(f.runway)}${runwayEnd(f.runway) ? ` (${runwayEnd(f.runway)}까지)` : ""}, 월 번레이트 ${money(f.runway.burn)}` : "",
    "## 리스크와 대응\n- (직접 작성)",
    "## 도움 요청\n- (직접 작성)"
  ];
  return parts.filter(Boolean).join("\n\n");
}
var investorTitle = () => `${state.data.settings.brand} 주간 업데이트 · ${dateLabel(monday(today()))} 주`;

function investorView() {
  if (!isManager()) return hero("투자자 업데이트", "관리자만 쓸 수 있어요.") + empty("관리자에게 요청해 주세요.");
  if (!state.project) return hero("투자자 업데이트", "주간 업데이트 초안을 만들고 공유해요.") + (state.projectError ? empty(state.projectError) : loader("기록을 불러오는 중이에요."));
  if (!investorLinks) loadInvestorLinks();
  const d = investorDraft;
  const runwayChoice = hasModule("runway") && finance.ready() && finance.snapshot()?.runway?.cash_on_hand != null
    ? `<label class="inline-check"><input type="checkbox" id="investorRunway" ${d?.includeRunway ? "checked" : ""}> 런웨이 수치 넣기</label>` : "";
  const editor = d ? `<form id="investorForm" class="investor-form">
      ${field("제목", input("title", d.title, 'required maxlength="160"'), true)}
      <label class="wide">본문 · "## "는 소제목, "- "는 목록이 돼요<textarea name="body" rows="18" maxlength="20000" required data-raw>${esc(d.body)}</textarea></label>
      ${d.model ? `<p class="meta wide">${esc(modelName(d.model))}로 다듬은 초안이에요. 숫자와 내용을 꼭 확인해 주세요.</p>` : ""}
      <div class="row wide">${field("공개 기간", select("days", [{ id: "7", name: "7일" }, { id: "14", name: "14일" }, { id: "30", name: "30일" }, { id: "90", name: "90일" }], d.days || "14"))}</div>
      <div class="sugg-actions wide">${button("링크로 공유", 'data-investor="publish"', "primary")}${button("메일용으로 복사", 'data-investor="copy"', "ghost")}${aiOn() ? button("AI로 다듬기", 'data-investor="ai"', "ghost") : ""}${button("초안 다시 만들기", 'data-investor="draft"', "ghost")}</div>
    </form>` : `<p class="meta">진행률·마일스톤·확정된 결정·파트 목표로 초안을 만들어요. 태스크 제목과 사람별 정보는 넣지 않아요.</p>`;
  const fresh = investorFreshLink ? `<div class="investor-fresh" role="status"><strong>공유 링크를 만들었어요.</strong> 이 주소는 지금만 보여 줘요. 복사해 두세요.<input id="investorUrl" readonly value="${esc(investorFreshLink.url)}" aria-label="공유 링크">${button("링크 복사", 'data-investor="copy-link"', "small primary")}</div>` : "";
  const statusBadge = (l) => l.status === "active" ? badge("공개 중", "good") : l.status === "expired" ? badge("만료") : badge("중지", "late");
  const links = investorLinks === null ? '<p class="meta">불러오는 중이에요.</p>' : investorLinks.length ? `<ul class="approval-list">${investorLinks.map((l) => `<li class="approval-row"><div class="approval-main"><strong data-raw>${esc(l.title)}</strong><span class="meta">${esc(timeOf(l.created_at))} 공유 · ${esc(dateLabel(l.expires_at.slice(0, 10)))}까지 · 열람 ${l.views}회</span></div><div class="approval-actions">${statusBadge(l)}${l.status === "active" ? button("공유 중지", `data-investor="revoke" data-id="${esc(l.id)}"`, "small ghost") : ""}</div></li>`).join("")}</ul>` : '<p class="meta">아직 공유한 업데이트가 없어요.</p>';
  return hero("투자자 업데이트", "진행 상황을 바깥에 알리는 주간 업데이트예요. 고친 뒤 만료되는 읽기 전용 링크로 공유해요.", false, "오늘 " + dateLabel(today())) +
    `<section class="home-card"><header><h2>이번 주 초안</h2><div class="row">${runwayChoice}${d ? "" : button("초안 만들기", 'data-investor="draft"', "small primary")}</div></header>${fresh}${editor}</section>` +
    `<section class="home-card"><header><h2>공유한 링크</h2><span class="meta">로그인 없이 열려요</span></header>${links}</section>`;
}
async function loadInvestorLinks() {
  investorLinks = investorLinks || null;
  try {
    investorLinks = await rpc("gs_share_links", { input: { action: "list" } });
  } catch (error) {
    investorLinks = [];
    flash(error.message);
  }
  if (state.screen === "investor") render();
}
var investorFormValues = () => {
  const form = $("investorForm");
  return form ? { title: form.elements.title.value.trim(), body: form.elements.body.value.trim(), days: form.elements.days.value } : null;
};
async function investorAction(control) {
  const act = control.dataset.investor;
  const includeRunway = Boolean($("investorRunway")?.checked);
  const values = investorFormValues();
  if (values && investorDraft) Object.assign(investorDraft, { title: values.title, body: values.body, days: values.days });
  if (act === "draft") {
    investorDraft = { title: investorTitle(), body: investorTemplate(investorFacts(includeRunway)), includeRunway, model: "" };
    investorFreshLink = null;
    return render();
  }
  if (act === "copy" || act === "copy-link") {
    const textValue = act === "copy" ? `${values.title}\n\n${values.body.replace(/^#{1,3}\s+/gm, "")}` : investorFreshLink?.url;
    try {
      await navigator.clipboard.writeText(textValue);
      flash(act === "copy" ? "메일 본문으로 붙여 넣을 수 있게 복사했어요." : "링크를 복사했어요.");
    } catch {
      if (act === "copy-link") $("investorUrl")?.select();
      flash("복사하지 못했어요. 직접 선택해서 복사해 주세요.");
    }
    return;
  }
  if (saving) return;
  saving = control.disabled = true;
  try {
    if (act === "ai") {
      control.textContent = "다듬는 중…";
      const result = await rpc("gs_ai_assist", { input: { action: "investor_update", facts: values.body } });
      Object.assign(investorDraft, { body: result.body, model: result.model });
    } else if (act === "publish") {
      if (!values.title || !values.body) throw Error("제목과 본문을 채워 주세요.");
      if (/\(직접 작성\)/.test(values.body) && !confirm("'(직접 작성)' 자리가 남아 있어요. 그대로 공유할까요?")) return;
      const link = await rpc("gs_share_links", { input: { action: "create", title: values.title, body: values.body, days: Number(values.days) } });
      investorFreshLink = { id: link.id, url: new URL(link.path, location.origin).href };
      investorLinks = [link, ...investorLinks || []];
      flash("공유 링크를 만들었어요.");
    } else if (act === "revoke") {
      const link = await rpc("gs_share_links", { input: { action: "revoke", id: control.dataset.id } });
      investorLinks = (investorLinks || []).map((l) => l.id === link.id ? link : l);
      if (investorFreshLink?.id === link.id) investorFreshLink = null;
      flash("공유를 중지했어요. 이 링크는 더 이상 열리지 않아요.");
    }
  } catch (error) {
    flash(error.message);
  } finally {
    saving = false;
    render();
  }
}
document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-investor]");
  if (control) investorAction(control);
});
document.addEventListener("submit", (event) => {
  if (event.target.id === "investorForm") event.preventDefault();
});
// Keep edits in memory so a background refresh (which re-renders the screen) doesn't lose them.
document.addEventListener("change", (event) => {
  if (event.target.closest?.("#investorForm") && investorDraft && event.target.name === "days") investorDraft.days = event.target.value;
});
document.addEventListener("input", (event) => {
  const form = event.target.closest?.("#investorForm");
  if (form && investorDraft && ["title", "body", "days"].includes(event.target.name)) investorDraft[event.target.name] = event.target.value;
});
