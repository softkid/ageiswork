// V2: setup wizard, my work, quick capture, lighter boards
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

function getPref(key, fallback) {
  try {
    return localStorage.getItem("aw." + key) ?? fallback;
  } catch {
    return fallback;
  }
}
function setPref(key, value) {
  try {
    localStorage.setItem("aw." + key, value);
  } catch {
  }
}
var boardViews = [{ id: "compact", name: "요약 목록" }, { id: "cards", name: "카드" }, { id: "kanban", name: "상태별 칸반" }];
var boardView = () => {
  const value = getPref("boardView", "compact");
  return boardViews.some((view) => view.id === value) ? value : "compact";
};
var viewSwitch = (view) => `<div class="view-switch" role="group" aria-label="보기 방식">${boardViews.map((entry) => `<button type="button" class="small" data-board-view="${entry.id}" aria-pressed="${entry.id === view}">${esc(entry.name)}</button>`).join("")}</div>`;
var evidencePolicy = () => state.data?.settings?.evidence_policy || "strict";
var linkableKinds = ["미해결 이슈", "협업 확인", "주요 결정"];
var evidenceTemplates = ["PR·커밋 링크 첨부", "회의에서 합의", "검수 완료", "문서에 반영", "빌드에서 확인"];
var evidenceChips = () => `<div class="wide evidence-chips" role="group" aria-label="근거 템플릿"><span class="meta">빠른 근거</span>${evidenceTemplates.map((text) => button(text, `data-evidence-chip="${esc(text)}"`, "small ghost")).join("")}</div>`;
var partTemplates = {
  basic: ["기획", "디자인", "개발", "운영"],
  game: ["기획", "레벨", "프로그래밍", "사운드", "UI", "애니", "아트", "운영"],
  product: ["기획", "디자인", "프론트엔드", "백엔드", "QA", "운영"],
  custom: []
};
var partTemplateNames = { basic: "기본", game: "게임 개발", product: "제품·서비스", custom: "직접 입력" };
var monogram = (text) => ([...String(text || "").trim()][0] || "W").toLocaleUpperCase();
function applyBrand(settings) {
  const ready = settings.setup_done;
  $("projectTitle").textContent = ready ? settings.title : "워크스페이스 설정";
  $("projectBrand").textContent = ready ? settings.brand : "시작하기";
  $("brandMark").textContent = monogram(ready ? settings.brand : "");
  document.title = ready ? `${settings.title} | ${settings.brand}` : "워크스페이스 설정";
}
var flashTimer = 0;
function flash(message) {
  $("notice").textContent = message;
  const toast = $("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => toast.hidden = true, 3500);
}
var priorityRank = (priority) => priority === "미지정" || !priorities.includes(priority) ? priorities.length : priorities.indexOf(priority);
var sorters = {
  due: (a, b) => (a.due || "9999-12-31").localeCompare(b.due || "9999-12-31"),
  priority: (a, b) => priorityRank(a.priority) - priorityRank(b.priority),
  created: (a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""),
  updated: (a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""),
  newest: (a, b) => recordDate(b).localeCompare(recordDate(a)) || (b.createdAt || "").localeCompare(a.createdAt || ""),
  oldest: (a, b) => recordDate(a).localeCompare(recordDate(b)) || (a.createdAt || "").localeCompare(b.createdAt || "")
};
function sortItems(items, sort = "priority") {
  const key = sorters[sort] || sorters.priority;
  return [...items].sort((a, b) => key(a, b) || a.title.localeCompare(b.title, "ko"));
}
function workRow(item, { quick = true, swipe = false } = {}) {
  const isTask = item.kind === task;
  const meta = [groupName(state.data.people, item.person, "담당 미지정")];
  if (item.part) meta.push(groupName(state.data.parts, item.part, "파트 미지정"));
  if (item.dri && item.dri !== item.person) meta.push("DRI " + groupName(state.data.people, item.dri, ""));
  if (!isTask) meta.push(item.kind);
  meta.push(item.week ? dateLabel(item.week).slice(5) + " 주" : "주차 미배정");
  const due = isTask && !["완료", "취소"].includes(item.status) && item.due ? projectUI.dueBadge(item.due, item.status) : "";
  const editable = canEdit(item);
  const actions = [];
  // swipe (V3 홈): → runs the next step (시작, or 완료 once started), ← puts the task on 보류.
  // Each swipe only clicks a button that is also on the row (docs/PRD-v3.md §7 접근성).
  let swipeable = false;
  if (quick && isTask && editable) {
    const start = !["진행 중", "완료", "취소"].includes(item.status);
    const right = (to) => swipe && (to === "진행 중" ? start : !start) ? ' data-swipe="right"' : "";
    if (start) actions.push(button("시작", `data-quick-status="${esc(item.id)}" data-to="진행 중" aria-label="${esc(item.title)} 진행 중으로 변경"${right("진행 중")}`, "small ghost", "progress"));
    if (!["완료", "취소"].includes(item.status)) actions.push(button("완료", `data-quick-status="${esc(item.id)}" data-to="완료" aria-label="${esc(item.title)} 완료로 변경"${right("완료")}`, "small ghost", "done"));
    if (swipe && !["보류", "완료", "취소"].includes(item.status)) actions.push(button("보류", `data-quick-status="${esc(item.id)}" data-to="보류" aria-label="${esc(item.title)} 보류로 변경" data-swipe="left"`, "small ghost"));
    swipeable = swipe && !["완료", "취소"].includes(item.status);
  }
  if (editable) actions.push(button("수정", `data-edit="${esc(item.id)}" aria-label="${esc(item.title)} 수정"`, "small ghost", "edit"));
  return `<li class="work-row${swipeable ? " swipe" : ""}">${statusMark(item, editable)}<div class="work-main"><button type="button" class="work-title" data-view-source="${esc(item.id)}">${esc(item.title)}</button><span class="meta">${esc(meta.join(" · "))}</span></div>${due}<div class="work-actions">${actions.join("")}</div></li>`;
}
// V6: a task's status is a ring (empty → half → full); clicking an open ring marks it done.
var ringTones = { "완료": "good", "진행 중": "active", "지연": "late", "보류": "wait", "취소": "cancel", "미확정": "draft", "확정": "" };
function statusMark(item, editable = canEdit(item)) {
  if (item.kind !== task) return badge(item.status, badgeStyles[item.status]);
  const tone = ringTones[item.status] ?? "";
  if (editable && !["완료", "취소"].includes(item.status)) return `<button type="button" class="ring s-${tone}" data-quick-status="${esc(item.id)}" data-to="완료" title="${esc(item.status)} · 누르면 완료" aria-label="${esc(item.title)} 완료로 변경"></button>`;
  return `<span class="ring s-${tone}" role="img" title="${esc(item.status)}" aria-label="${esc(item.status)}"></span>`;
}
var workList = (items, message = "등록된 업무가 없어요.", opts) => items.length ? `<ul class="work-list">${items.map((item) => workRow(item, opts)).join("")}</ul>` : empty(message);
var kanbanColumns = ["미확정", "확정", "진행 중", "지연", "보류", "완료"];
function kanban(items, sort) {
  const columns = [...kanbanColumns, ...items.some((item) => item.status === "취소") ? ["취소"] : []];
  return `<div class="kanban">${columns.map((status) => {
    const list = sortItems(items.filter((item) => item.status === status), sort);
    return `<section class="kanban-col" aria-label="${esc(status)} ${list.length}건"><header>${badge(status, badgeStyles[status])}<strong>${list.length}</strong></header>${list.length ? workList(list) : '<p class="meta kanban-empty">없음</p>'}</section>`;
  }).join("")}</div>`;
}
function quickAddForm({ person = "", part = "" } = {}) {
  const owner = person || state.data.viewer.id;
  const people = state.data.people.filter((entry) => entry.active || entry.id === owner);
  return `<form id="quickAdd" class="quick-add" autocomplete="off">
    <label class="quick-title"><span class="sr-only">빠른 태스크 등록 · 제목</span><input id="quickTitle" name="title" required maxlength="160" data-voice placeholder="할 일을 입력하고 Enter · 예: @민수 금요일까지 시안 만들기"></label>
    <label><span class="sr-only">담당자</span><select name="person">${options(people, owner, "담당 미지정")}</select></label>
    <label><span class="sr-only">마감일 (선택)</span><input type="date" name="due" title="마감일 (선택)"></label>
    <input type="hidden" name="part" value="${esc(part)}">
    <button class="primary small">등록</button>
  </form><p class="meta quick-help">기준 주 ${esc(range(state.week))}에 등록돼요. @이름 · #파트 · 내일/금요일/12/10 처럼 적으면 담당·파트·마감이 채워져요.</p>`;
}
var normalizeTitle = (title) => String(title || "").replace(/\s+/g, " ").trim().toLocaleLowerCase();
function openTasks() {
  const byId = new Map();
  for (const item of [...state.project?.tasks || [], ...state.data.items.filter((entry) => entry.kind === task)]) byId.set(item.id, item);
  return [...byId.values()].filter((item) => validTask(item) && item.status !== "완료");
}
function inferPart(personId) {
  const names = find(state.data.people, personId)?.development || [];
  return state.data.parts.find((entry) => names.includes(entry.name))?.id || "";
}
function suggestPart(form) {
  const part = form.elements.part;
  if (!part || part.value) return;
  const guess = inferPart(form.elements.person.value);
  if (guess) part.value = guess;
}
function quickInput(values) {
  const part = values.part || inferPart(values.person);
  const operations = groupName(state.data.parts, part, "") === "운영";
  return {
    kind: task,
    title: values.title.trim(),
    week: state.week,
    date: monday(today()) === state.week ? today() : state.week,
    status: "미확정",
    priority: "미지정",
    person: values.person || "",
    part,
    due: values.due || "",
    workType: operations ? "운영" : "개발",
    category: operations ? "기타 운영" : "개발",
    coowners: [],
    collabPeople: [],
    collabParts: [],
    relatedTasks: [],
    version: 0
  };
}
async function quickAdd(form) {
  if (saving) return;
  const values = smartQuick(Object.fromEntries(new FormData(form)));
  if (!values.title?.trim()) return;
  const input2 = quickInput(values);
  const duplicate = openTasks().find((item) => normalizeTitle(item.title) === normalizeTitle(input2.title));
  if (duplicate) {
    modal(
      "이미 있는 태스크예요",
      `<p class="wide">같은 제목의 열린 태스크가 있어요. 새로 만들기보다 기존 태스크를 이어서 쓰면 기록이 한곳에 모여요.</p><div class="wide">${workList([duplicate], "", { quick: false })}</div>`,
      () => api("/api/records", input2),
      "그래도 새로 등록"
    );
    return;
  }
  const submit = form.querySelector("button");
  saving = submit.disabled = true;
  try {
    await api("/api/records", input2);
    flash(`'${input2.title}' 태스크를 등록했어요.`);
    await refresh(false, true);
    $("quickTitle")?.focus();
  } catch (error) {
    modal("태스크를 등록하지 못했어요", `<p class="wide">${esc(error.message)}</p>`);
  } finally {
    saving = submit.disabled = false;
  }
}
async function quickStatus(id, to) {
  const item = lookupRecord(id);
  if (!item || !canEdit(item) || saving) return;
  const next = { ...item, status: to };
  if (needsEvidence(next, evidencePolicy()) && !item.source && !item.link && !item.evidence) {
    modal(
      `${to} 처리 · 근거 남기기`,
      `<p class="wide"><strong>${esc(item.title)}</strong></p><p class="meta wide">검수·결정 성격의 업무라 근거가 필요해요. 짧게 남기거나 템플릿을 눌러 주세요.</p>` + field("근거 메모 *", input("evidence", "", 'required maxlength="500"'), true) + evidenceChips() + field("관련 자료 링크 · 선택", input("link", "", 'type="url" maxlength="1000" placeholder="https://"'), true),
      (values) => api("/api/records", { ...next, evidence: values.evidence, link: values.link || "" }),
      "저장"
    );
    return;
  }
  saving = true;
  try {
    await api("/api/records", next);
    flash(`'${item.title}' → ${to}`);
    await refresh(false, true);
  } catch (error) {
    modal("상태를 바꾸지 못했어요", `<p class="wide">${esc(error.message)}</p>`);
  } finally {
    saving = false;
  }
}
function linkExistingTask(recordId) {
  const record = lookupRecord(recordId);
  if (!record || !canEdit(record)) return;
  const linked = new Set(record.relatedTasks || []);
  const candidates = openTasks().filter((item) => !linked.has(item.id)).sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  modal(
    `기존 태스크 연결 · ${record.kind}`,
    `<p class="wide"><strong>${esc(record.title)}</strong></p><p class="meta wide">새 태스크를 만들지 않고 이미 있는 태스크에 연결해요. 태스크에 근거 기록이 없으면 이 ${esc(record.kind)}이(가) 근거로 들어가요.</p>` + (candidates.length ? field("연결할 태스크", select(
      "task_id",
      candidates.map((item) => ({ id: item.id, name: `${item.title} · ${groupName(state.data.people, item.person, "담당 미지정")} · ${item.status}` })),
      "",
      "태스크 선택"
    ).replace("<select ", "<select required "), true) : `<div class="wide">${empty("연결할 수 있는 열린 태스크가 없어요.")}</div>`),
    candidates.length ? (values) => rpc("gs_record_link_task", { input: { record_id: record.id, version: record.version, task_id: values.task_id } }) : void 0,
    "연결"
  );
}
var recordGuide = [
  ["해야 할 일", "태스크 — 위 빠른 등록에 제목만 적으면 돼요."],
  ["오늘 할 일·한 일 공유", "데일리 스크럼 — 목표를 태스크와 연결할 수 있어요."],
  ["회의 내용", "회의록 — 후속 업무는 기존 태스크에 연결하거나 새로 만들어요."],
  ["팀이 합의한 사항", "주요 결정 — 확정할 때 근거를 남겨요."],
  ["막혀서 도움이 필요한 일", "미해결 이슈 — 담당자와 다음 조치를 적어요."],
  ["다른 파트 확인이 필요한 일", "협업 확인 — 확인할 팀원·파트를 지정해요."]
];
function myWork() {
  const me = state.data.viewer.id;
  const current = today();
  const source = state.project?.tasks || state.data.items.filter((item) => item.kind === task);
  const mine = source.filter((item) => validTask(item) && assigned(item, me));
  const open2 = mine.filter((item) => item.status !== "완료");
  const taken = /* @__PURE__ */ new Set();
  const take = (list) => {
    list.forEach((item) => taken.add(item.id));
    return list;
  };
  const daysLeft = (item) => deadline(item.due, current, item.status).days;
  const urgent = take(open2.filter((item) => daysLeft(item) !== null && daysLeft(item) <= 3).sort(sorters.due));
  const blocked = take(open2.filter((item) => !taken.has(item.id) && ["지연", "보류"].includes(item.status)));
  const thisWeek = take(sortItems(open2.filter((item) => !taken.has(item.id) && item.week === state.week), "due"));
  const unscheduled = take(sortItems(open2.filter((item) => !taken.has(item.id) && !item.week), "due"));
  const otherWeeks = sortItems(open2.filter((item) => !taken.has(item.id)), "due");
  const records = [...state.project?.records || [], ...state.project?.tasks || []];
  const requests = records.filter((item) => !item.deletedAt && (item.collabPeople || []).includes(me) && unclosed(item) && !assigned(item, me));
  const weekAgo = shift(current, -7);
  const done = mine.filter((item) => item.status === "완료" && item.updatedAt && seoulDate(item.updatedAt) >= weekAgo).sort(sorters.updated).slice(0, 5);
  const overdue = urgent.filter((item) => daysLeft(item) < 0).length;
  const doneThisWeek = mine.filter((item) => item.status === "완료" && item.week === state.week).length;
  const section = (title, desc, list, tone = "") => list.length ? `<section class="panel my-section ${tone}"><div class="section-title"><h2>${esc(title)} <span class="count">${list.length}</span></h2></div><p class="meta">${esc(desc)}</p>${workList(list)}</section>` : "";
  const stats = [["내 미완료", open2.length, "progress", "active"], ["기한 초과", overdue, "late", "late"], ["이번 주 완료", doneThisWeek, "done", "good"]].map(([label, count, iconName, tone]) => `<div class="stat"><span class="stat-label">${label}</span><strong>${count}</strong><span class="stat-icon ${tone}" aria-hidden="true">${icon(iconName)}</span></div>`).join("");
  const sections = section("기한 초과·임박", "마감이 지났거나 3일 안에 돌아오는 업무예요.", urgent, "urgent") + section("막힌 일", "지연·보류 상태예요. 이슈로 올리거나 상태를 정리해 주세요.", blocked) + section("이번 주 할 일", range(state.week) + " 주간에 배정된 업무예요.", thisWeek) + section("나에게 온 협업 요청", "다른 팀원의 기록에서 내 확인이 필요한 항목이에요.", requests) + section("주차 미배정", "기준 주가 없는 내 업무예요.", unscheduled) + section("다른 주의 미완료", "선택한 주가 아닌 주에 남아 있는 업무예요.", otherWeeks);
  const welcome = state.project && !state.project.tasks.length ? panel("첫 태스크를 등록해 보세요", `<p class="meta">위 입력창에 할 일을 적고 Enter를 누르면 끝이에요. 담당자와 마감일은 선택이에요.</p>${isManager() ? `<div class="row">${open("settings", "팀원 초대·파트 관리")}</div>` : ""}`) : "";
  const allClear = !sections && !welcome ? panel("담당 업무가 모두 정리됐어요", empty("새로 할 일이 생기면 위에서 바로 등록해 주세요.")) : "";
  return hero("내 업무", `${state.data.viewer.name}님이 맡은 업무를 기한과 상태 순으로 모았어요. 행에서 바로 시작·완료할 수 있어요.`, false, "오늘 " + dateLabel(current)) + quickAddForm() + `<div class="stats my-stats">${stats}</div>` + (state.projectError ? empty(state.projectError) : "") + welcome + `<div class="my-work">${sections || allClear}</div>` + section("최근 완료", "최근 7일 동안 완료한 업무예요.", done) + `<details class="panel record-guide"><summary>어디에 기록할까요?</summary><dl>${recordGuide.map(([when, where]) => `<dt>${esc(when)}</dt><dd>${esc(where)}</dd>`).join("")}</dl></details>`;
}
function setupMemberRow() {
  return `<div class="setup-member" role="group" aria-label="초대할 팀원"><input name="m_name" maxlength="80" placeholder="이름" aria-label="팀원 이름"><input name="m_email" type="email" maxlength="254" placeholder="가입할 이메일" aria-label="팀원 이메일"><input name="m_position" maxlength="100" placeholder="직책 (선택)" aria-label="팀원 직책"></div>`;
}
function setupView() {
  const viewer = state.data.viewer;
  if (viewer.role !== "owner") return hero("워크스페이스 준비 중", "소유자가 설정을 마치면 이용할 수 있어요.") + panel("설정 대기", empty("잠시 후 새로고침해 주세요."));
  const step = (no, title, body) => `<section class="panel setup-step"><div class="section-title"><h2><span class="step-no" aria-hidden="true">${no}</span><span data-part-word="${esc(title)}">${esc(title)}</span></h2></div>${body}</section>`;
  const chips = Object.entries(partTemplateNames).map(([id, name]) => `<button type="button" class="small" data-setup-template="${id}" aria-pressed="${id === "basic"}">${esc(name)}</button>`).join("");
  const brand = [currentWorkspaceInfo()?.name].filter((name) => name && name !== "새 프로젝트")[0] || "";
  return `<section class="hero"><div class="section-code">GETTING STARTED</div><h1>워크스페이스 만들기</h1><p>필수 항목은 프로젝트 이름과 팀 이름뿐이에요. 나머지는 기본값으로 시작하고 나중에 팀·파트 설정에서 바꿀 수 있어요.</p></section>` + setupCoachCard() + `
  <form id="setupForm" class="setup-form">` + step(1, "어떤 팀인가요?", `<p class="meta">팀 유형에 맞춰 용어, 기본 파트, 마일스톤과 켜지는 화면이 정해져요. 나중에 프로젝트 설정에서 바꿀 수 있어요.</p>${presetChooser("general")}`) + step(2, "프로젝트와 팀", `<div class="fields">${field("프로젝트 이름 *", input("title", "", 'required maxlength="80" placeholder="예: 2027 신규 서비스 런칭"'))}${field("팀 이름 *", input("brand", brand, 'required maxlength="60" placeholder="예: 런칭 TF"'))}${field("내 이름 *", input("owner_name", viewer.name, 'required maxlength="80"'))}${field("내 직책 · 선택", input("owner_position", "", 'maxlength="100" placeholder="예: PM"'))}</div>`) + step(3, "업무 파트", `<p class="meta" data-part-word="업무를 나누는 단위예요. 템플릿을 고른 뒤 자유롭게 고칠 수 있어요.">업무를 나누는 단위예요. 템플릿을 고른 뒤 자유롭게 고칠 수 있어요.</p><div class="row" role="group" aria-label="파트 템플릿">${chips}</div><label class="wide"><span data-part-word="파트 목록 * · 한 줄에 하나">파트 목록 * · 한 줄에 하나</span><textarea id="setupParts" name="parts" required rows="6" maxlength="900">${esc(partTemplates.basic.join("\n"))}</textarea></label>`) + `<details class="setup-more"><summary>더 설정하기 · 팀원 초대, 운영 규칙, 마일스톤 (선택)</summary>` + step(4, "팀원 초대 · 선택", `<p class="meta">이메일을 적어 두면 그 주소로 가입할 때 승인 없이 바로 연결돼요. 비워 두고 나중에 팀·파트 설정에서 초대해도 돼요.</p><div id="setupMembers" class="setup-members">${setupMemberRow()}${setupMemberRow()}${setupMemberRow()}</div>${button("＋ 팀원 행 추가", 'data-setup-add-member="1"', "small ghost")}`) + step(5, "운영 규칙", `<fieldset class="setup-policy"><legend>완료·확정 근거 정책</legend>${evidencePolicies.map((policy) => `<label class="radio"><input type="radio" name="evidence_policy" value="${policy.id}" ${policy.id === "important" ? "checked" : ""}> ${esc(policy.name)}</label>`).join("")}</fieldset><label class="inline-check"><input type="checkbox" name="members_confirm_decisions"> 일반 팀원도 주요 결정을 확정할 수 있게 하기</label><h3 class="setup-sub">마일스톤 · 선택</h3><p class="meta">팀 유형의 템플릿이에요. 이름이나 날짜를 고치고, 필요 없으면 이름을 지우면 돼요.</p><div id="setupMilestones" class="setup-members">${setupMilestoneRows("general")}</div>${button("＋ 마일스톤 추가", 'data-setup-add-milestone="1"', "small ghost")}`) + `</details><p class="error" id="setupError" role="alert" hidden></p><div class="row setup-submit"><button class="primary">설정 완료하고 시작하기</button></div></form>`;
}
async function submitSetup(form) {
  const data = new FormData(form);
  const error = $("setupError");
  error.hidden = true;
  const text = (key) => String(data.get(key) || "").trim();
  const emails = data.getAll("m_email"), positions = data.getAll("m_position");
  const input2 = {
    title: text("title"),
    brand: text("brand"),
    owner_name: text("owner_name"),
    owner_position: text("owner_position"),
    parts: text("parts").split(/[\n,]/).map((name) => name.trim()).filter(Boolean),
    members: data.getAll("m_name").map((name, i2) => ({ name: String(name).trim(), email: String(emails[i2] || "").trim(), position: String(positions[i2] || "").trim() })).filter((m) => m.name || m.email),
    evidence_policy: text("evidence_policy") || "important",
    members_confirm_decisions: data.get("members_confirm_decisions") === "on",
    preset: text("preset") || "general",
    milestones: data.getAll("ms_title").map((title, i2) => ({ title: String(title).trim(), due_on: String(data.getAll("ms_due")[i2] || "") })).filter((m) => m.title || m.due_on)
  };
  const submit = form.querySelector(".setup-submit button");
  const firstTasks = coachTasks();
  submit.disabled = true;
  try {
    await rpc("gs_workspace_setup", { input: input2 });
    state.screen = "mine";
    state.filters = {};
    history.replaceState(null, "", "#mine");
    await refresh(true);
    // First tasks from the AI setup coach, assigned to the owner.
    let added = 0;
    for (const t of firstTasks) {
      try {
        await api("/api/records", quickInput({ title: t.title, person: state.data.viewer.id, part: state.data.parts.find((p) => p.name === t.part)?.id || "", due: "" }));
        added++;
      } catch {
      }
    }
    if (added) await refresh(false, true);
    flash(added ? `워크스페이스를 만들고 첫 태스크 ${added}개를 등록했어요.` : "워크스페이스를 만들었어요. 첫 태스크를 등록해 보세요.");
    $("quickTitle")?.focus();
  } catch (failure) {
    error.textContent = failure.message;
    error.hidden = false;
    error.scrollIntoView({ block: "nearest" });
  } finally {
    submit.disabled = false;
  }
}
