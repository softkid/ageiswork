// Daily scrum UI
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var phaseIcon = {
  morning: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="10" cy="10" r="3.4"/><path d="M10 1v3m0 12v3M1 10h3m12 0h3M3.5 3.5l2 2m9 9 2 2m0-13-2 2m-9 9-2 2"/></svg>',
  evening: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true"><path d="M17.6 12.6A8 8 0 0 1 7.4 2.4a8 8 0 1 0 10.2 10.2Z"/></svg>'
};
var nextText = { morning: "오늘의 학습 목표를 작성하고 팀원들과 공유합니다.", evening: "오늘 달성한 목표, 달성하지 못한 목표와 이유를 작성하며 오늘 하루를 돌아보고 내일의 목표도 함께 작성해봅니다." };
var topicLabels = { agenda: "논의할 내용", issue: "공유할 이슈" };
var statusTone = { draft: "wait", submitted: "good" };
var outcomeTone = { met: "good", partial: "wait", missed: "late", unrated: "draft" };
var blankGoal = () => ({ id: crypto.randomUUID(), text: "", schedule: "", taskId: "", checklist: [] });
function initScrum(ui) {
  const { esc: esc2, button: button2, badge: badge2, field: field2, input: input2, area: area2, select: select2, modal: modal2, rpc: rpc2, empty: empty2, panel: panel2, getState, today: today2, render: render2, nameOf: nameOf2, timeOf: timeOf2 } = ui;
  let selected = "", month = "", page = "day", phase = "all", filters = {}, guidance = false;
  const expanded = /* @__PURE__ */ new Set();
  const state2 = () => getState();
  const data = () => state2().scrumData;
  const teams = () => state2().data.people;
  const tasks = () => state2().project?.tasks || [];
  const day = () => selected || today2();
  const monthOf = () => month || day().slice(0, 7);
  const dayRows = (date = day()) => data()?.records.filter((record) => record.day === date) || [];
  const dayShared = (date = day()) => data()?.shared.filter((record) => record.day === date) || [];
  const getRecord = (member, kind) => dayRows().find((row) => row.member_id === member && row.phase === kind);
  const dateText = (value) => value.replaceAll("-", ".");
  const span = (current) => esc2(current.slice(0, 5));
  const timeRange = (kind) => span(data().settings[kind + "_start"]) + " ~ " + span(data().settings[kind + "_end"]);
  const action = (label, mode, value = "", style = "small") => button2(label, `data-scrum="${mode}" data-scrum-id="${esc2(value)}"`, style);
  const isMember = (id) => state2().data.viewer.manager || state2().data.viewer.id === id;
  const partNames = (person) => [.../* @__PURE__ */ new Set([...person.development || [], ...person.operations || []])];
  const roleText = (person) => partNames(person).join(" \xB7 ") || person.position || "파트 미지정";
  const allTaskRefs = () => state2().data.taskRefs;
  const taskTitle = (id) => allTaskRefs().find((item) => item.id === id)?.title || "보관됐거나 조회할 수 없는 태스크";
  const taskLink = (id) => id ? button2(taskTitle(id), `data-view-source="${esc2(id)}"`, "small ghost") : "";
  const relatedMeetings = (id) => (state2().project?.records || []).filter((item) => item.kind === "회의록" && item.meeting?.sharedIds.includes(id));
  const countLabel = (rows, kind, roster) => `${countsFor(rows, kind)} / ${roster.length}`;
  function overview() {
    if (!data()) return "";
    const rows = dayRows(today2());
    const roster = rosterFor(teams(), rows);
    const shared2 = dayShared(today2());
    return `<section class="panel scrum-overview" aria-label="오늘의 스크럼"><div class="section-title"><h2>오늘의 스크럼</h2>${button2("데일리 스크럼 바로가기", 'data-go="daily" data-scrum-today="true"')}</div>
      <div class="scrum-summary-line"><span>${dateText(today2())} \xB7 KST</span>
      <span>${phaseIcon.morning} 오전 <strong>${countLabel(rows, "morning", roster)}</strong></span>
      <span>${phaseIcon.evening} 오후 <strong>${countLabel(rows, "evening", roster)}</strong></span>
      <span>논의 예정 <strong>${shared2.filter((item) => item.kind === "agenda" && !item.resolved).length}건</strong></span>
      <span>공유 이슈 <strong>${shared2.filter((item) => item.kind === "issue").length}건</strong></span></div></section>`;
  }
  function goalView(goals) {
    return goals?.length ? `<ol class="scrum-goal-list">${goals.map((goal) => `<li><strong>${esc2(goal.text)}</strong>
      ${goal.schedule ? `<span class="meta">예상 일정 \xB7 ${esc2(goal.schedule)}</span>` : ""}${taskLink(goal.taskId)}
      ${goal.checklist?.length ? `<ul>${goal.checklist.map((item) => `<li>${item.done ? "\u2713" : "\u25A1"} ${esc2(item.text)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ol>` : empty2("등록된 목표가 없어요.");
  }
  function entry(person, kind, record = getRecord(person.id, kind), searchResult = false) {
    const current = record?.content || {};
    const key = record?.id || `${day()}|${person.id}|${kind}`;
    const summary2 = kind === "morning" ? (current.goals || []).slice(0, 2).map((goal) => goal.text).join(" \xB7 ") : current.results?.length ? `평가 ${current.results.filter((result) => result.outcome !== "unrated").length}건 \xB7 다음 목표 ${(current.next || []).length}건` : current.additional || "";
    const resultDetail = (current.results || []).map((result) => `<li>${badge2(outcomes[result.outcome], outcomeTone[result.outcome])}
      <strong>${esc2(result.text)}</strong>${result.note ? `<p class="task-note">${esc2(result.note)}</p>` : ""}${taskLink(result.taskId)}</li>`).join("");
    const identity = record?.profile || person;
    const detail = kind === "morning" ? goalView(current.goals) : `<h4>오전 목표 평가</h4>${resultDetail ? `<ul class="scrum-goal-list">${resultDetail}</ul>` : empty2("평가할 오전 목표가 없어요.")}
       ${current.additional ? `<h4>추가 수행 업무</h4><p class="task-note">${esc2(current.additional)}</p>` : ""}
       ${current.issues ? `<h4>공유할 이슈</h4><p class="task-note">${esc2(current.issues)}</p>` : ""}<h4>내일의 목표</h4>${goalView(current.next)}`;
    const actions = searchResult ? action("날짜 열기", "day", record.day) : isMember(person.id) && (record || person.active) ? action(record ? "수정" : "작성하기", "edit", person.id + "|" + kind, person.id === state2().data.viewer.id ? "small primary" : "small") : "";
    return `<article class="item scrum-card" ${person.id === state2().data.viewer.id ? "data-scrum-mine" : ""}>
      <header><div><h3>${esc2(identity.name)}</h3><p class="meta">${esc2(roleText(identity))}${searchResult ? " \xB7 " + dateText(record.day) + " \xB7 " + phases[kind] : ""}</p></div>
      ${badge2(statusLabels[record?.status] || "미작성", statusTone[record?.status] || "draft")}</header>
      <p class="scrum-preview">${esc2(summary2) || "공유된 목표가 없어요."}</p>
      ${record ? `<details data-scrum-expand="${esc2(key)}" ${expanded.has(key) ? "open" : ""}><summary>상세 기록</summary>${detail}
        <footer class="meta">작성 ${esc2(timeOf2(record.created_at))} \xB7 수정 ${esc2(nameOf2(record.updated_by))} ${esc2(timeOf2(record.updated_at))}</footer></details>` : ""}
      <div class="row scrum-card-actions">${actions}${record && (state2().data.viewer.manager || record.created_by === state2().data.viewer.id) ? action("이력", "history", "daily|" + record.id, "small ghost") : ""}</div></article>`;
  }
  function phasePanel(kind, rows, roster) {
    return `<section class="panel scrum-phase" id="scrum-${kind}"><div class="section-title"><h2>${phaseIcon[kind]}${phases[kind]}</h2>
      ${action("내 카드", "mine", kind, "small ghost")}</div><p class="meta">${timeRange(kind)} KST \xB7 ${nextText[kind]}</p>
      <div class="scrum-team-grid">${roster.map((person) => entry(person, kind, rows.find((row) => row.member_id === person.id && row.phase === kind))).join("")}</div></section>`;
  }
  function sharedPanel(kind) {
    const list = dayShared().filter((item) => item.kind === kind);
    return panel2(topicLabels[kind], list.map((item) => `<article class="item scrum-shared"><div class="row"><strong>${esc2(item.title)}</strong>
      ${badge2(item.resolved ? kind === "agenda" ? "논의 완료" : "해결" : kind === "agenda" ? "논의 예정" : "공유 중", item.resolved ? "good" : "wait")}</div>
      <p class="meta">${esc2(nameOf2(item.created_by))} \xB7 ${esc2(timeOf2(item.created_at))}</p>
      ${item.note ? `<p class="task-note">${esc2(item.note)}</p>` : ""}<div class="row">
      ${item.url ? `<a href="${esc2(item.url)}" target="_blank" rel="noopener noreferrer">참고 링크</a>` : ""}${taskLink(item.task_id)}
      ${relatedMeetings(item.id).map((meeting) => button2(meeting.title, `data-view-source="${esc2(meeting.id)}"`, "small ghost")).join("")}
      </div><div class="row scrum-card-actions">${button2("회의록에 연결", `data-meeting-shared="${esc2(item.id)}"`, "small ghost")}
      ${isMember(item.created_by) ? action("수정", "shared", item.id) + action("보관", "archive", item.id, "small ghost") : ""}</div></article>`).join("") || empty2("등록된 항목이 없어요."), action("\uFF0B 추가", "shared", kind));
  }
  function recordsPage() {
    const shown = monthOf();
    const calendar = monthGrid(shown);
    const filter2 = (key, label, choices2) => `<label>${label}${select2(key, choices2, filters[key] || "", "전체")}</label>`;
    const attrs = 'type="date"';
    const options2 = (values) => Object.entries(values).map(([id, name]) => ({ id, name }));
    const parts = [.../* @__PURE__ */ new Set([...teams().flatMap(partNames), ...data().records.flatMap((row) => partNames(row.profile))])].sort((a, b) => a.localeCompare(b, "ko"));
    const q = (filters.q || "").trim().toLocaleLowerCase();
    const rows = data().records.filter((record) => (!filters.from || record.day >= filters.from) && (!filters.to || record.day <= filters.to) && (!filters.member || record.member_id === filters.member) && (!filters.part || partNames(record.profile).includes(filters.part)) && (!filters.phase || record.phase === filters.phase) && (!filters.status || record.status === filters.status) && (!filters.outcome || record.content.results?.some((item) => item.outcome === filters.outcome)) && (!filters.task || [...record.content.goals || [], ...record.content.next || [], ...record.content.results || []].some((item) => item.taskId === filters.task)) && (!q || JSON.stringify(record.content).toLocaleLowerCase().includes(q)));
    return `<div class="scrum-record-layout"><section class="panel scrum-calendar"><div class="section-title"><h2>${esc2(shown.replace("-", "."))} 캘린더</h2>
      <div class="row">${action("이전 달", "month", "-1")}${action("다음 달", "month", "1")}${action("오늘", "monthToday")}</div></div>
      <div class="scrum-month">${["월", "화", "수", "목", "금", "토", "일"].map((label) => `<span class="meta">${label}</span>`).join("")}
      ${calendar.map((date) => {
      const items = dayRows(date);
      const roster = rosterFor(teams(), items);
      const status = (kind) => items.some((row) => row.phase === kind) ? `<small class="${countsFor(items, kind) === roster.length ? "scrum-all-done" : ""}">${kind === "morning" ? "오전" : "오후"} ${countLabel(items, kind, roster)}</small>` : "";
      return `<button type="button" class="${date.startsWith(shown) ? "" : "outside-month"}" data-scrum="day" data-scrum-id="${date}" aria-pressed="${date === day()}"
          ${date === today2() ? 'aria-current="date"' : ""}><strong>${Number(date.slice(-2))}</strong>${status("morning")}${status("evening")}</button>`;
    }).join("")}</div></section>
      <section class="panel"><div class="section-title"><h2>누적 스크럼 기록</h2><span class="meta">${rows.length}건</span></div>
      <form id="scrumSearch" class="scrum-filter">
        ${field2("시작일", input2("from", filters.from, attrs))}${field2("종료일", input2("to", filters.to, attrs))}
        ${filter2("member", "팀원", teams())}${filter2("part", "파트", parts)}
        ${filter2("phase", "오전\xB7오후", options2(phases))}${filter2("status", "작성 상태", options2(statusLabels))}
        ${filter2("outcome", "목표 달성", options2(outcomes))}${filter2("task", "관련 태스크", allTaskRefs().map((task2) => ({ id: task2.id, name: task2.title })))}
        ${field2("키워드", input2("q", filters.q, 'type="search" placeholder="목표\xB7회고\xB7이슈"'))}
        <div class="row"><button class="small primary">검색</button>${action("초기화", "clear")}</div></form>
      ${rows.length ? `<div class="scrum-team-grid scrum-result-grid">${rows.map((record) => entry(teams().find((person) => person.id === record.member_id) || record.profile, record.phase, record, true)).join("")}</div>` : empty2("조건에 맞는 작성 기록이 없어요.")}</section></div>`;
  }
  function view(legacy) {
    const header = `<section class="hero"><div class="section-code">DAILY SCRUM</div><h1>데일리 스크럼</h1>
      <p>매일의 목표와 진행 상황을 기록합니다.</p><div class="toolbar scrum-nav">
        <label>스크럼 날짜 (KST) <input id="scrumDate" type="date" value="${day()}"></label>
        ${action("전날", "shift", "-1")}${action("다음 날", "shift", "1")}${action("오늘 이동", "day", today2())}
        <span class="flex"></span>${action("일별 스크럼", "tab", "day", page === "day" ? "small primary" : "small")}
        ${action("캘린더\xB7기록 검색", "tab", "records", page === "records" ? "small primary" : "small")}
        ${action("기존 스크럼", "tab", "legacy", page === "legacy" ? "small primary" : "small")}</div></section>`;
    if (page === "legacy") return header + legacy();
    if (!data()) return header + (state2().scrumError ? empty2(state2().scrumError) : loader("데일리 스크럼을 불러오는 중이에요."));
    if (page === "records") return header + recordsPage();
    const rows = dayRows();
    const roster = rosterFor(teams(), rows);
    const personFilter = state2().filters.scrumPerson;
    const visible = personFilter ? roster.filter((person) => person.id === personFilter) : roster;
    return header + `<details class="panel scrum-guidance" id="scrumGuidance" ${guidance ? "open" : ""}><summary>스크럼 운영 안내</summary>
      <p class="task-note">${esc2(data().settings.guidance)}</p>${state2().data.viewer.manager ? action("운영 안내\xB7시간 수정", "settings") : ""}</details>
      <div class="scrum-metrics">${Object.keys(phases).map((kind) => `<article class="panel"><div>${phaseIcon[kind]} <strong>${phases[kind]}</strong></div>
      <span class="meta">${timeRange(kind)} KST</span><strong>${countLabel(rows, kind, roster)} 작성 완료</strong>
      ${roster.length ? `<progress max="${roster.length}" value="${countsFor(rows, kind)}" aria-label="${phases[kind]} 작성 완료"></progress>` : ""}</article>`).join("")}</div>
      <div class="grid scrum-shared-grid">${sharedPanel("agenda")}${sharedPanel("issue")}</div>
      <div class="toolbar scrum-phase-toolbar">${[["all", "오전\xB7오후 모두"], ...Object.entries(phases)].map(([id, title]) => action(title, "phase", id, phase === id ? "small primary" : "small")).join("")}
      <span class="flex"></span>${action("상세 모두 펼치기", "expand", "yes", "small ghost")}${action("상세 모두 접기", "expand", "no", "small ghost")}</div>
      ${personFilter ? empty2(nameOf2(personFilter) + "의 스크럼") + action("모든 팀원 보기", "clearPerson") : ""}
      ${Object.keys(phases).filter((kind) => phase === "all" || kind === phase).map((kind) => phasePanel(kind, rows, visible)).join("")}`;
  }
  function taskChoices(member, retained) {
    const picked = tasks().filter((item) => item.person === member || item.coowners?.includes(member)).map((item) => {
      const part = state2().data.parts.find((p) => p.id === item.part)?.name || "파트 미지정";
      const milestone = state2().project.milestones.find((m) => m.id === item.milestoneId);
      return { id: item.id, name: [item.title, part, item.status, item.due || "기한 미정", milestone ? milestone.round_no + "차 \xB7 " + milestone.title : "마일스톤 미지정"].join(" \xB7 ") };
    });
    if (retained && !picked.some((item) => item.id === retained)) picked.push({ id: retained, name: taskTitle(retained) + " \xB7 기존 연결" });
    return picked;
  }
  function goalEditor(container, member, goals) {
    const draw = () => {
      container.innerHTML = goals.map((goal, index) => `<article class="item scrum-edit-goal" data-goal-index="${index}">
      <div class="row"><strong>목표 ${index + 1}</strong><span class="flex"></span>
        ${index ? button2("위로", 'data-goal-operation="up"', "small ghost") : ""}${index < goals.length - 1 ? button2("아래로", 'data-goal-operation="down"', "small ghost") : ""}
        ${button2("목표 삭제", 'data-goal-operation="remove"', "small ghost")}</div>
      ${field2("목표 내용", input2("goalText", goal.text, 'maxlength="400" required'))}
      ${field2("예상 일정", input2("goalSchedule", goal.schedule, 'maxlength="400"'))}
      ${field2("관련 태스크", select2("goalTask", taskChoices(member, goal.taskId), goal.taskId, "연결 없음"))}
      <div class="goal-checks">${goal.checklist.map((item, i2) => `<div class="goal-check" data-check-index="${i2}">
        <input aria-label="체크리스트 완료" type="checkbox" name="goalCheckDone" ${item.done ? "checked" : ""}>
        ${input2("goalCheckText", item.text, 'aria-label="체크리스트 내용" maxlength="240" required')}
        ${button2("삭제", 'data-goal-operation="remove-check"', "small ghost")}</div>`).join("")}
        ${goal.checklist.length < 20 ? button2("\uFF0B 체크리스트", 'data-goal-operation="add-check"', "small ghost") : ""}</div></article>`).join("") + (goals.length < 30 ? button2("\uFF0B 목표 추가", 'data-goal-operation="add"') : "");
    };
    function sync() {
      for (const row of container.querySelectorAll("[data-goal-index]")) {
        const goal = goals[Number(row.dataset.goalIndex)];
        const get2 = (name) => row.querySelector(`[name="${name}"]`);
        goal.text = get2("goalText").value.trim();
        goal.schedule = get2("goalSchedule").value.trim();
        goal.taskId = get2("goalTask").value;
        goal.checklist = Array.from(row.querySelectorAll(".goal-check"), (node) => ({
          text: node.querySelector("[name=goalCheckText]").value.trim(),
          done: node.querySelector("[name=goalCheckDone]").checked
        }));
      }
      return goals;
    }
    container.onclick = (event) => {
      const pressed = event.target.closest("[data-goal-operation]");
      if (!pressed) return;
      sync();
      const operation = pressed.dataset.goalOperation;
      const index = Number(pressed.closest("[data-goal-index]")?.dataset.goalIndex);
      if (operation === "add") goals.push(blankGoal());
      if (operation === "remove") goals.splice(index, 1);
      if (operation === "up" || operation === "down") {
        const other = index + (operation === "up" ? -1 : 1);
        [goals[index], goals[other]] = [goals[other], goals[index]];
      }
      if (operation === "add-check") goals[index].checklist.push({ text: "", done: false });
      if (operation === "remove-check") goals[index].checklist.splice(Number(pressed.closest("[data-check-index]").dataset.checkIndex), 1);
      draw();
      if (operation === "add") container.querySelector("[data-goal-index]:last-of-type [name=goalText]")?.focus();
    };
    draw();
    return { sync, draw };
  }
  function edit2(value) {
    const [member, kind] = value.split("|");
    if (!isMember(member)) return;
    const onDay = day();
    const prior = getRecord(member, kind);
    const current = prior?.content || {};
    const morning = getRecord(member, "morning");
    const morningMode = kind === "morning";
    const goals = structuredClone((morningMode ? current.goals : current.next) || []);
    const results = mergeResults(morning?.content.goals || [], current.results || []);
    const past = data().records.filter((row) => row.member_id === member && row.phase === "evening" && row.day < onDay && row.content.next.length);
    const imports = morningMode && past.length ? `<div class="wide scrum-import row">${field2("이전 오후 기록", select2(
      "previousDay",
      past.map((row) => ({ id: row.id, name: dateText(row.day) + " 오후" })),
      past[0].id
    ))}${button2("내일 목표 가져오기", 'id="scrumImport"')}</div>` : "";
    const evaluation = morningMode ? "" : `<section class="wide scrum-evaluation"><h3>오전 목표 평가</h3>
      ${results.length ? results.map((result, i2) => `<article class="item"><strong>${esc2(result.text)}</strong>
        ${result.removed ? '<span class="meta"> \xB7 이전 오전 목표</span>' : ""}${result.taskId ? `<span class="scrum-readonly-task">${esc2(taskTitle(result.taskId))}</span>` : ""}
        ${field2("달성 상태", select2("result" + i2, Object.entries(outcomes).map(([id, name]) => ({ id, name })), result.outcome))}
        ${field2("진행 내용 및 이유", area2("resultNote" + i2, result.note, 1200))}</article>`).join("") : empty2("오전 목표가 없어도 오후 기록을 작성할 수 있어요.")}</section>` + field2("추가 수행 업무", area2("additional", current.additional, 4e3), true) + field2("공유할 이슈", area2("issues", current.issues, 4e3), true);
    let editor;
    modal2(
      phases[kind] + " 작성",
      `<p class="meta wide">${esc2(nameOf2(member))} \xB7 ${dateText(onDay)} KST \xB7 ${timeRange(kind)}</p>` + imports + evaluation + `<section class="wide scrum-edit-goals"><h3>${morningMode ? "오늘의 목표" : "내일의 목표"}</h3><div id="scrumGoals"></div></section>
       <p class="wide meta" id="scrumImportNote" role="status"></p><div class="wide"><button type="submit" name="intent" value="draft" class="small">임시 저장</button></div>`,
      async (values) => {
        const clean = editor.sync();
        const content = morningMode ? { goals: clean } : {
          next: clean,
          additional: values.additional,
          issues: values.issues,
          results: results.map((result, i2) => ({ goalId: result.goalId, outcome: values["result" + i2], note: values["resultNote" + i2] }))
        };
        await rpc2("gs_daily_scrum_save", { input: {
          day: onDay,
          phase: kind,
          member_id: member,
          version: prior?.version || 0,
          status: values.intent === "draft" ? "draft" : "submitted",
          content
        } });
        return {};
      },
      "작성 완료"
    );
    editor = goalEditor(document.getElementById("scrumGoals"), member, goals);
    const importButton = document.getElementById("scrumImport");
    if (importButton) importButton.onclick = () => {
      editor.sync();
      const chosen = past.find((row) => row.id === document.querySelector("[name=previousDay]").value);
      const additions = importGoals(goals, chosen, () => crypto.randomUUID()).slice(0, 30 - goals.length);
      goals.push(...additions);
      editor.draw();
      document.getElementById("scrumImportNote").textContent = additions.length ? additions.length + "개 목표를 가져왔어요. 수정 후 저장해 주세요." : "이미 가져왔거나 더 추가할 수 있는 목표가 없어요.";
    };
  }
  function shared(value) {
    const prior = data().shared.find((item) => item.id === value);
    const kind = prior?.kind || value;
    const onDay = day();
    const id = prior?.id || crypto.randomUUID();
    const choices2 = allTaskRefs().map((task2) => ({ id: task2.id, name: task2.title }));
    if (prior?.task_id && !choices2.some((task2) => task2.id === prior.task_id)) choices2.push({ id: prior.task_id, name: taskTitle(prior.task_id) });
    modal2(
      topicLabels[kind],
      field2("제목", input2("title", prior?.title, 'maxlength="160" required'), true) + field2("내용", area2("note", prior?.note, 4e3), true) + field2("참고 링크", input2("url", prior?.url, 'type="url" maxlength="1000"'), true) + field2("관련 태스크", select2("task_id", choices2, prior?.task_id, "없음"), true) + field2(kind === "agenda" ? "논의 완료" : "이슈 해결", select2("resolved", [{ id: "false", name: "아직 진행 중" }, { id: "true", name: "완료" }], String(prior?.resolved || false))),
      (values) => rpc2("gs_scrum_shared_save", { input: { ...values, id, version: prior?.version || 0, day: onDay, kind, action: "save" } })
    );
  }
  function settings() {
    const cfg = data().settings;
    modal2(
      "스크럼 운영 설정",
      field2("운영 안내", area2("guidance", cfg.guidance, 4e3), true) + [["morning_start", "오전 시작"], ["morning_end", "오전 종료"], ["evening_start", "오후 시작"], ["evening_end", "오후 종료"]].map(([key, label]) => field2(label, input2(key, cfg[key].slice(0, 5), 'type="time" required'))).join(""),
      (values) => rpc2("gs_scrum_settings_save", { input: { ...values, version: cfg.version } })
    );
  }
  async function history2(value) {
    const [record_topic, record_entity] = value.split("|");
    const entries = await rpc2("gs_scrum_history", { record_topic, record_entity });
    modal2("스크럼 변경 이력", `<div class="wide history-content">${entries.map((item) => `<details class="item"><summary>${esc2(nameOf2(item.actor))} \xB7 ${esc2(timeOf2(item.changed_at))} \xB7 v${item.version}</summary>
      <h4>변경 전</h4><pre>${esc2(JSON.stringify(item.before?.content || item.before, null, 2) || "")}</pre>
      <h4>변경 후</h4><pre>${esc2(JSON.stringify(item.after?.content || item.after, null, 2))}</pre></details>`).join("") || empty2("기록된 변경이 없어요.")}</div>`);
  }
  function archivePanel() {
    const rows = data()?.archived || [];
    if (!rows.length) return "";
    return panel2("스크럼 안건\xB7이슈", rows.map((item) => `<article class="item row"><strong>${esc2(item.title)}</strong>
      <span class="meta">${dateText(item.day)} \xB7 ${esc2(nameOf2(item.created_by))}</span><span class="flex"></span>
      ${action("복원", "restore", item.id)}${action("이력", "history", "shared|" + item.id, "small ghost")}</article>`).join(""));
  }
  function act(mode, value) {
    if (mode === "day" && isDate(value)) {
      selected = value === today2() ? "" : value;
      month = value.slice(0, 7);
      page = "day";
      return render2();
    }
    if (mode === "shift") {
      selected = shift(day(), Number(value));
      return render2();
    }
    if (mode === "tab") {
      page = value;
      if (page === "records") month = day().slice(0, 7);
      return render2();
    }
    if (mode === "month") {
      month = shiftMonth(monthOf(), Number(value));
      return render2();
    }
    if (mode === "monthToday") {
      month = today2().slice(0, 7);
      selected = "";
      return render2();
    }
    if (mode === "phase") {
      phase = value;
      return render2();
    }
    if (mode === "clearPerson") {
      delete state2().filters.scrumPerson;
      return render2();
    }
    if (mode === "clear") {
      filters = {};
      return render2();
    }
    if (mode === "expand") {
      document.querySelectorAll("#view [data-scrum-expand]").forEach((detail) => {
        detail.open = value === "yes";
      });
      return;
    }
    if (mode === "mine") {
      document.querySelector("#scrum-" + value + " [data-scrum-mine] button")?.focus();
      return;
    }
    if (mode === "edit") return edit2(value);
    if (mode === "shared") return shared(value);
    if (mode === "settings") return settings();
    if (mode === "history") return history2(value);
    if (mode === "archive" || mode === "restore") {
      const item = (mode === "archive" ? data().shared : data().archived).find((row) => row.id === value);
      if (!item) return;
      modal2(
        mode === "archive" ? "공유 항목 보관" : "공유 항목 복원",
        `<p class="wide">${esc2(item.title)} \xB7 ${esc2(item.day)}</p>`,
        () => rpc2("gs_scrum_shared_save", { input: { id: item.id, version: item.version, action: mode } }),
        mode === "archive" ? "보관" : "복원"
      );
    }
  }
  function track(event) {
    const target = event.target;
    if (target.id === "scrumGuidance") guidance = target.open;
    if (target.dataset?.scrumExpand) {
      if (target.open) expanded.add(target.dataset.scrumExpand);
      else expanded.delete(target.dataset.scrumExpand);
    }
  }
  function search(form) {
    const next = Object.fromEntries(new FormData(form));
    if (next.from && next.to && next.from > next.to) {
      modal2("조회 날짜 확인", empty2("종료일을 시작일 이후로 선택해 주세요."));
      return;
    }
    filters = next;
    render2();
  }
  function reset() {
    selected = "";
    month = "";
    page = "day";
    phase = "all";
    filters = {};
    guidance = false;
    expanded.clear();
  }
  return { view, overview, act, track, search, reset, archivePanel };
}
