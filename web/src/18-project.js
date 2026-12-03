// Project roadmap / milestones UI
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var outcomes2 = { pending: "진행 중", met: "목표 달성", not_met: "목표 미달성" };
var outcomeTones = { pending: "active", met: "good", not_met: "late" };
function initProject(ui) {
  const { esc: esc2, badge: badge2, button: button2, empty: empty2, itemList: itemList2, modal: modal2, input: input2, area: area2, select: select2, field: field2, rpc: rpc2, today: today2, getState } = ui;
  const drawer = document.getElementById("roadmap");
  const drawerBody = document.getElementById("roadmapBody");
  let selected = "", lastView = "";
  const data = () => getState().project;
  const milestoneOptions = () => (data()?.milestones || []).map((m) => ({ id: m.id, name: `${m.round_no}차 마감 \xB7 ${m.title}` }));
  const taskName = (id) => milestoneOptions().find((m) => m.id === id)?.name;
  const dueBadge = (due, status) => {
    const { label, tone } = deadline(due, today2(), status);
    return badge2(label, tone);
  };
  const percentText = ({ total, done, percent }) => total ? `${percent}% \xB7 ${done}/${total}건` : "업무 미등록";
  const percentBar = ({ total, done }, label) => total ? `<progress max="${total}" value="${done}" aria-label="${esc2(label)}"></progress>` : "";
  const openButton = (label, id = "open") => button2(label, `data-roadmap="${esc2(id)}" aria-haspopup="dialog"`);
  const dateTime = (value) => value ? `<time datetime="${esc2(value)}">${esc2(value.replaceAll("-", "."))}</time>` : "\u2014";
  const scopeTasks = (m, tasks = data()?.tasks || []) => tasks.filter((task2) => task2.milestoneId === m.id);
  const milestoneDue = (m) => m.outcome === "pending" ? dueBadge(m.due_on) : badge2(outcomes2[m.outcome], outcomeTones[m.outcome]);
  function timeline(milestones, isDrawer = false) {
    return `<ol class="milestone-timeline">${milestones.map((m) => {
      const attrs = isDrawer ? `data-milestone-select="${esc2(m.id)}" aria-pressed="${m.id === selected}"` : `data-roadmap="${esc2(m.id)}" aria-haspopup="dialog"`;
      return `<li><button type="button" ${attrs}>
        <span class="milestone-round">${m.round_no}차 \xB7 ${dateTime(m.due_on)}</span>
        <strong>${esc2(m.title)}</strong>
        <span class="meta">${esc2(percentText(progress(scopeTasks(m))))}</span>
        ${badge2(outcomes2[m.outcome], outcomeTones[m.outcome])}
      </button></li>`;
    }).join("")}</ol>`;
  }
  function summary2() {
    const project = data();
    if (!project) return `<section class="panel project-progress"><h2>프로젝트 진행도</h2>
      ${(getState().projectError ? empty2(getState().projectError) : loader("프로젝트 현황을 불러오는 중이에요."))}</section>`;
    const { milestones, tasks } = project;
    const total = progress(tasks);
    const unassigned = tasks.filter((item) => validTask(item) && !item.milestoneId).length;
    const next = nextMilestone(milestones, today2());
    const final = milestones.at(-1);
    const deadlineSummary = (label, m) => `<div><span class="meta">${label}</span><strong>${m ? esc2(m.title) : "남은 일정 없음"}</strong>
      ${m ? milestoneDue(m) : ""}</div>`;
    return `<section class="panel project-progress" aria-label="프로젝트 전체 진행도">
      <header class="section-title"><h2>프로젝트 진행도</h2>${openButton("상세 로드맵 열기")}</header>
      <div class="project-measures">
        <div><span class="meta">전체 등록 업무 완료율</span><strong id="projectProgressValue">${esc2(percentText(total))}</strong>
          ${percentBar(total, "전체 등록 업무 완료율")}
          <span class="meta">${["개발", "운영"].map((type) => type + " " + percentText(progress(tasks.filter((task2) => taskType(task2) === type)))).join(" \xB7 ")}</span>
          <button type="button" class="small ghost" data-milestone-board="unassigned">마일스톤 미지정 ${unassigned}건</button>
        </div>
        ${deadlineSummary("다음 마일스톤", next)}${deadlineSummary("최종 마감", final)}
      </div>
      ${timeline(milestones)}
    </section>`;
  }
  function renderDrawer() {
    if (!drawer.open) return;
    const project = data();
    const state2 = getState();
    const signature = JSON.stringify([selected, today2(), state2.projectError, project, state2.data?.parts]);
    if (signature === lastView) return;
    lastView = signature;
    if (!project) {
      drawerBody.innerHTML = (state2.projectError ? empty2(state2.projectError) : loader("로드맵을 불러오는 중이에요."));
      return;
    }
    const { milestones, tasks, milestoneHistory } = project;
    const chosen = milestones.find((m) => m.id === selected) || nextMilestone(milestones, today2()) || milestones[0];
    selected = chosen?.id || "";
    const manager = state2.data.viewer.manager;
    const related = chosen ? scopeTasks(chosen) : [];
    const linked = related.filter(validTask);
    const next = nextMilestone(milestones, today2());
    const groupName2 = (entry) => state2.data.parts.find((part) => part.id === entry)?.name || "파트 미지정";
    const byPart = [...new Set(linked.map((item) => item.part || ""))].map((part) => `<li><span>${esc2(groupName2(part))}</span><strong>${esc2(percentText(progress(linked.filter((entry) => (entry.part || "") === part))))}</strong></li>`);
    const overdue = linked.filter((item) => matchesDeadline(item, "overdue", today2())).length;
    const lateNote = `<p class="meta">미완료 ${linked.filter((task2) => task2.status !== "완료").length}건 \xB7 기한 초과 ${overdue}건</p>`;
    const audit = manager && chosen ? milestoneHistory.filter((h) => h.milestone_id === chosen.id) : [];
    const auditView = audit.length ? `<details class="milestone-audit"><summary>일정 변경 이력 (${audit.length})</summary><ol>${audit.map((h) => {
      const actor = state2.data.people.find((person) => person.id === h.actor)?.name || h.actor;
      const stamp = new Date(h.happened_at).toLocaleString(LOCALE, { timeZone: "Asia/Seoul" });
      return `<li><span class="meta">${esc2(actor)} \xB7 ${esc2(stamp)}</span>
        <div>${h.before ? esc2(h.before.title) + " \xB7 " + dateTime(h.before.due_on) + " \xB7 " + esc2(outcomes2[h.before.outcome]) + " \u2192 " : ""}
        ${esc2(h.after.title)} \xB7 ${dateTime(h.after.due_on)} \xB7 ${esc2(outcomes2[h.after.outcome])}
        ${h.after.completed_on ? " \xB7 완료 " + dateTime(h.after.completed_on) : ""}</div>
        ${h.before?.goal !== h.after.goal ? `<p class="meta">상세 목표 ${h.before?.goal ? esc2(h.before.goal) + " \u2192 " : ""}${esc2(h.after.goal) || "미등록"}</p>` : ""}
      </li>`;
    }).join("")}</ol></details>` : "";
    const final = milestones.at(-1);
    const count = (m) => m ? milestoneDue(m) : badge2("남은 일정 없음");
    const restoreTab = drawerBody.querySelector("[data-milestone-select]:focus");
    drawerBody.innerHTML = `<div class="roadmap-dates"><div><span class="meta">다음 마감</span> ${next ? esc2(next.title) : ""} ${count(next)}</div>
      <div><span class="meta">최종 마감</span> ${final ? esc2(final.title) : ""} ${count(final)}</div></div>
      ${timeline(milestones, true)}
      ${manager ? `<div class="row">${button2("마일스톤 등록", 'data-milestone-edit="new"')}</div>` : ""}
      ${chosen ? `<section class="roadmap-detail"><div class="section-title">
        <div><p class="meta">${chosen.round_no}차 마감 \xB7 ${dateTime(chosen.due_on)}</p><h3>${esc2(chosen.title)}</h3></div>
        ${manager ? button2("일정 수정\xB7완료 처리", `data-milestone-edit="${esc2(chosen.id)}"`) : ""}</div>
        ${chosen.goal ? `<p class="task-note">${esc2(chosen.goal)}</p>` : ""}
        <div class="counts">${badge2(outcomes2[chosen.outcome], outcomeTones[chosen.outcome])}
        ${badge2("업무 완료율 " + percentText(progress(linked)))}${chosen.completed_on ? badge2("실제 완료 " + chosen.completed_on) : ""}</div>
        ${lateNote}
        <h4>파트별 업무 완료율</h4>${byPart.length ? `<ul class="roadmap-parts">${byPart.join("")}</ul>` : empty2("업무 미등록")}
        <h4>관련 태스크 <span class="meta">${related.length}건</span></h4>
        ${related.length ? [
      ["기한 초과", (task2) => matchesDeadline(task2, "overdue", today2())],
      ["진행 중", (task2) => !matchesDeadline(task2, "overdue", today2()) && task2.status === "진행 중"],
      ["미완료", (task2) => validTask(task2) && !matchesDeadline(task2, "overdue", today2()) && !["진행 중", "완료"].includes(task2.status)],
      ["완료", (task2) => task2.status === "완료"],
      ["취소", (task2) => task2.status === "취소"]
    ].map(([title, include]) => {
      const items = related.filter(include);
      return items.length ? `<div class="roadmap-task-group"><h5>${title} \xB7 ${items.length}건</h5>${itemList2(items, "업무 미등록", "due")}</div>` : "";
    }).join("") : empty2("이 마일스톤에 지정된 업무가 없어요.")}
        ${auditView}
      </section>` : empty2("마일스톤을 등록해 주세요.")}`;
    if (restoreTab) drawerBody.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
  }
  function show(id) {
    if (id !== "open") selected = id;
    if (!drawer.open) {
      lastView = "";
      drawer.showModal();
    }
    renderDrawer();
  }
  function edit2(id) {
    if (!getState().data.viewer.manager) return;
    const current = data()?.milestones.find((m) => m.id === id);
    if (id !== "new" && !current) return;
    modal2(
      current ? "마일스톤 수정" : "마일스톤 등록",
      field2("차수 *", input2("round_no", current?.round_no, 'type="number" min="1" max="99" required' + (current ? " readonly" : ""))) + field2("제목 *", input2("title", current?.title, 'maxlength="160" required')) + field2("마감일 *", input2("due_on", current?.due_on, 'type="date" required')) + field2("실제 완료일", input2("completed_on", current?.completed_on, `type="date" max="${today2()}"`)) + field2("목표 달성 여부", select2("outcome", Object.entries(outcomes2).map(([id2, name]) => ({ id: id2, name })), current?.outcome || "pending")) + field2("상세 목표", area2("goal", current?.goal, 4e3), true) + '<p class="meta wide">목표 달성 처리는 등록 업무 완료율과 별도로 관리해요.</p>',
      async (values) => {
        const saved = await rpc2("gs_milestone_save", { input: { ...values, id: current?.id, version: current?.version || 0 } });
        selected = saved.id;
        return saved;
      }
    );
  }
  function reset() {
    if (drawer.open) drawer.close();
    selected = "";
    lastView = "";
    drawerBody.replaceChildren();
  }
  document.getElementById("closeRoadmap").addEventListener("click", () => drawer.close());
  return { summary: summary2, show, edit: edit2, renderDrawer, reset, milestoneOptions, taskName, dueBadge };
}
