// V6 작업 (docs/PRD-v6.md F3) and the side panel (F4).
// One list of records with saved views (전체 · 내 작업 · 이슈 · 협업 · 결정 · 다음 주 우선순위),
// list or board layout, grouping and a "지난주와 비교" toggle. The old screens (#mine, #issues,
// #collab, #parts, #people, #compare, #priorities) open the matching view.
// Opening a record slides the side panel in (a bottom sheet on phones): four properties, a one-line
// update box (gs_capture scoped to the record), notes and evidence, and the activity history.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var workViews = [
  { id: "all", name: "전체", kind: task },
  { id: "mine", name: "내 작업", kind: task },
  { id: "issues", name: "이슈", kind: "미해결 이슈" },
  { id: "collab", name: "협업 확인", kind: "협업 확인" },
  { id: "decisions", name: "결정", kind: "주요 결정" },
  { id: "priorities", name: "다음 주 우선순위", kind: priorityKind }
];
// Old routes → a view of 작업 (hash links and bookmarks keep working).
var workRoutes = {
  mine: { view: "mine" }, issues: { view: "issues" }, collab: { view: "collab" }, priorities: { view: "priorities" },
  parts: { view: "all", group: "part" }, people: { view: "all", group: "person" }, compare: { view: "all", compare: "1" }
};
var newLabels = { [task]: "새 작업", "미해결 이슈": "새 이슈", "협업 확인": "새 협업 요청", "주요 결정": "새 결정", [priorityKind]: "새 우선순위" };
var boardColumns = ["미확정", "확정", "진행 중", "지연", "보류", "완료"];
var workGroups = [["status", "상태"], ["part", "파트"], ["person", "담당"], ["week", "주차"], ["none", "묶지 않기"]];
var workPeriods = [["open", "열린 것"], ["week", "선택한 주"], ["all", "전체 기간"]];
var workView = () => workViews.find((v) => v.id === state.filters.view) || workViews[getPref("work.view", "mine") === "all" ? 0 : 1];
var workLayout = () => (getPref("work.layout", "list") === "board" ? "board" : "list");
var workGroup = () => state.filters.group || getPref("work.group", "status");
var finished = (item) => ["완료", "취소"].includes(item.status) || (item.kind !== task && item.status === "확정");
// V4.4 dependencies: blockedBy lists tasks / decisions that must finish first.
var depDone = (item) => !item || Boolean(item.deletedAt) || ["완료", "취소"].includes(item.status) || (item.kind === "주요 결정" && item.status === "확정");
var waitingOn = (item) => (item.blockedBy || []).map(lookupRecord).filter((b) => b && !depDone(b));
var waitersOf = (item) => workRecords().filter((r) => (r.blockedBy || []).includes(item.id) && !finished(r));
var recentDays = (value, days = 7) => Boolean(value) && Date.now() - Date.parse(value) < days * 864e5;

function workRecords() {
  const seen = new Set();
  return [...state.project?.tasks || [], ...state.project?.records || [], ...state.data.items || []]
    .filter((r) => !r.deletedAt && !seen.has(r.id) && seen.add(r.id));
}
function workItems(view = workView()) {
  const me = state.data.viewer.id;
  const period = state.filters.period || (view.id === "priorities" ? "week" : "open");
  const week = view.id === "priorities" ? shift(state.week, 7) : state.week;
  return workRecords().filter((item) => {
    if (item.kind !== view.kind) return false;
    if (view.kind === task && !validTask(item) && item.status !== "취소") return false;
    if (view.id === "mine" && !(assigned(item, me) || item.dri === me)) return false;
    if (view.id === "collab" && state.filters.to === "me" && !(item.collabPeople || []).includes(me)) return false;
    if (state.filters.part && (item.part || "-") !== state.filters.part) return false;
    if (state.filters.person && (item.person || "-") !== state.filters.person) return false;
    if (period === "open") return !finished(item) || recentDays(item.updatedAt, 1);
    if (period === "week") return item.week === week;
    return true;
  });
}

// Row (PRD: ring · title · part · due · avatar; quick actions on hover).
var initials = (id) => {
  const name = groupName(state.data.people, id, "");
  return name ? [...name.trim()].slice(0, 2).join("") : "";
};
function lineRow(item, compare = false) {
  const editable = canEdit(item);
  const due = item.kind === task && !finished(item) && item.due ? projectUI.dueBadge(item.due, item.status) : "";
  const part = item.part ? `<span class="line-part" data-raw>${esc(groupName(state.data.parts, item.part, ""))}</span>` : "";
  const who = item.person ? `<span class="avatar" title="${esc(nameOf(item.person))}" data-raw>${esc(initials(item.person))}</span>` : `<span class="avatar empty" title="담당 미지정"></span>`;
  const mark = compare ? (recentDays(item.createdAt) ? `<span class="op-tag new">새로</span>` : recentDays(item.updatedAt) ? `<span class="op-tag">바뀜</span>` : "") : "";
  const waits = item.kind === task && !finished(item) ? waitingOn(item) : [];
  const lock = waits.length ? `<span class="op-tag wait" title="${esc(waits.map((b) => b.title).join(", "))}">대기 ${waits.length}</span>` : "";
  const evidence = item.evidence || item.link || item.source ? `<span class="line-ev" title="근거 있음" aria-label="근거 있음">◆</span>` : "";
  const actions = editable && item.kind === task && !finished(item)
    ? button(item.status === "진행 중" ? "보류" : "시작", `data-quick-status="${esc(item.id)}" data-to="${item.status === "진행 중" ? "보류" : "진행 중"}"`, "small ghost")
    : "";
  return `<li class="line-row${panelId === item.id ? " is-open" : ""}" tabindex="-1" data-row="${esc(item.id)}">${statusMark(item, editable)}<button type="button" class="line-title" data-view-source="${esc(item.id)}">${esc(item.title)}</button>${mark}${lock}${evidence}${part}${due}<span class="line-actions">${actions}</span>${who}</li>`;
}
function groupKey(item, group) {
  if (group === "status") return item.status;
  if (group === "part") return item.part || "-";
  if (group === "person") return item.person || "-";
  if (group === "week") return item.week || "-";
  return "";
}
function groupLabel(key, group) {
  if (group === "part") return key === "-" ? "파트 미지정" : groupName(state.data.parts, key, "파트 미지정");
  if (group === "person") return key === "-" ? "담당 미지정" : groupName(state.data.people, key, "담당 미지정");
  if (group === "week") return key === "-" ? "주차 미배정" : range(key);
  return key;
}
function groupOrder(keys, group) {
  if (group === "status") return [...statuses, "취소"].filter((s) => keys.includes(s));
  if (group === "part") return [...state.data.parts.map((p) => p.id), "-"].filter((k) => keys.includes(k));
  if (group === "person") return [...state.data.people.map((p) => p.id), "-"].filter((k) => keys.includes(k));
  return [...keys].sort().reverse();
}
var workSort = (items) => [...items].sort((a, b) => Number(finished(a)) - Number(finished(b)) || sorters.due(a, b) || sorters.priority(a, b) || (b.updatedAt || "").localeCompare(a.updatedAt || ""));
function groupedList(items, group, compare) {
  if (!items.length) return "";
  if (group === "none") return `<ul class="line-list">${workSort(items).map((i) => lineRow(i, compare)).join("")}</ul>`;
  const keys = [...new Set(items.map((i) => groupKey(i, group)))];
  return groupOrder(keys, group).map((key) => {
    const list = workSort(items.filter((i) => groupKey(i, group) === key));
    const head = group === "status" ? `<span class="ring s-${ringTones[key] ?? ""}" aria-hidden="true"></span>` : "";
    return `<section class="line-group"><h3>${head}<span ${group === "status" ? "" : "data-raw"}>${esc(groupLabel(key, group))}</span><span class="meta">${list.length}</span></h3><ul class="line-list">${list.map((i) => lineRow(i, compare)).join("")}</ul></section>`;
  }).join("");
}
function boardLayout(items, group, compare) {
  const by = group === "part" || group === "person" ? group : "status";
  const keys = by === "status" ? [...boardColumns, ...items.some((i) => i.status === "취소") ? ["취소"] : []] : groupOrder([...new Set(items.map((i) => groupKey(i, by)))], by);
  return `<div class="board">${keys.map((key) => {
    const list = workSort(items.filter((i) => groupKey(i, by) === key));
    const head = by === "status" ? `<span class="ring s-${ringTones[key] ?? ""}" aria-hidden="true"></span>` : "";
    return `<section class="board-col"><h3>${head}<span ${by === "status" ? "" : "data-raw"}>${esc(groupLabel(key, by))}</span><span class="meta">${list.length}</span></h3>${list.length ? `<ul class="line-list">${list.map((i) => lineRow(i, compare)).join("")}</ul>` : '<p class="meta board-empty">없음</p>'}</section>`;
  }).join("")}</div>`;
}

function workScreen() {
  if (!state.project && !state.projectError && state.data.partial) return loader("작업을 불러오는 중이에요.");
  const view = workView();
  const layout = workLayout();
  const group = workGroup();
  const compare = state.filters.compare === "1";
  const items = workItems(view);
  const period = state.filters.period || (view.id === "priorities" ? "week" : "open");
  const chip = (attr, value, label, on) => `<button type="button" class="chip-toggle" ${attr}="${esc(value)}" aria-pressed="${on}">${esc(label)}</button>`;
  const viewsBar = `<nav class="work-views" aria-label="보기">${workViews.map((v) => `<a href="#work" data-go="work" data-work-view="${v.id}" ${v.id === view.id ? 'aria-current="page"' : ""}>${esc(v.name)}</a>`).join("")}</nav>`;
  const sel = (key, label, list, value) => `<label class="mini-select"><span class="sr-only">${esc(label)}</span><select data-work="${key}" aria-label="${esc(label)}">${list.map(([id, name]) => `<option value="${esc(id)}" ${id === value ? "selected" : ""}>${esc(name)}</option>`).join("")}</select></label>`;
  const people = [["", "모든 담당"], ...state.data.people.filter((p) => p.active).map((p) => [p.id, p.name]), ["-", "담당 미지정"]];
  const parts = [["", "모든 파트"], ...state.data.parts.map((p) => [p.id, p.name]), ["-", "파트 미지정"]];
  const changed = compare ? items.filter((i) => recentDays(i.updatedAt)).length : 0;
  const bar = `<div class="work-bar">
    ${sel("period", "기간", workPeriods, period)}
    ${view.id === "mine" ? "" : sel("person", "담당", people, state.filters.person || "")}
    ${sel("part", "파트", parts, state.filters.part || "")}
    ${view.id === "collab" ? chip("data-work-to", state.filters.to === "me" ? "" : "me", "나에게 온 요청", state.filters.to === "me") : ""}
    ${chip("data-work-compare", compare ? "" : "1", "지난주와 비교", compare)}
    <span class="spacer"></span>
    ${layout === "list" ? sel("group", "묶기", workGroups, group) : ""}
    <div class="seg" role="group" aria-label="보기 방식">${chip("data-work-layout", "list", "목록", layout === "list")}${chip("data-work-layout", "board", "보드", layout === "board")}</div>
    ${state.offline ? "" : button(newLabels[view.kind] || "새 기록", `data-work-new="${esc(view.kind)}"`, "small primary", "plus")}
  </div>`;
  const note = compare ? `<p class="meta work-note">최근 7일 동안 새로 생기거나 바뀐 기록에 표시했어요 · ${changed}건</p>` : "";
  const body = items.length ? (layout === "board" ? boardLayout(items, group, compare) : groupedList(items, group, compare))
    : `<p class="empty">${esc(period === "open" ? "열린 기록이 없어요." : "이 조건의 기록이 없어요.")}</p>`;
  return `<div class="work">${viewsBar}${bar}${note}${state.projectError ? empty(state.projectError) : ""}${body}<p class="today-foot">j / k 이동 · Enter 열기 · x 완료 · c 새로 만들기</p></div>`;
}

// ── side panel ──
var panelId = "";
var panelCapture = null;   // { id, text, ops }
var panelHistory = {};     // id → { version, rows }
var panelComments = {};    // id → [comments] (null while loading)
var panelKinds = new Set([task, "주요 결정", "미해결 이슈", "협업 확인", priorityKind]);

function openPanel(id) {
  panelId = id;
  panelCapture = null;
  renderSidePanel();
  document.querySelectorAll(".line-row.is-open").forEach((row) => row.classList.remove("is-open"));
  document.querySelector(`[data-row="${CSS.escape(id)}"]`)?.classList.add("is-open");
  setTimeout(() => $("sidePanel")?.querySelector("[data-panel-close]")?.focus(), 0);
  loadPanelHistory(id);
  loadComments(id);
}
function closePanel() {
  const id = panelId;
  panelId = "";
  panelCapture = null;
  renderSidePanel();
  document.querySelectorAll(".line-row.is-open").forEach((row) => row.classList.remove("is-open"));
  document.querySelector(`[data-row="${CSS.escape(id)}"] .line-title`)?.focus();
}
async function loadPanelHistory(id) {
  const item = lookupRecord(id);
  if (!item || panelHistory[id]?.version === item.version) return;
  try {
    const ref = await api("/api/records/" + encodeURIComponent(id));
    panelHistory[id] = { version: item.version, rows: ref.history || [] };
    if (panelId === id) renderSidePanel();
  } catch {
    panelHistory[id] = { version: item.version, rows: null };
  }
}
function renderSidePanel() {
  const box = $("sidePanel");
  if (!box) return;
  const item = panelId && state.data ? lookupRecord(panelId) : null;
  if (!item) {
    box.hidden = true;
    box.innerHTML = "";
    document.body.classList.remove("panel-open");
    return;
  }
  const keepFocus = box.contains(document.activeElement) ? document.activeElement.dataset.panelProp || document.activeElement.id : "";
  const drafts = box.dataset.for === item.id ? { commentText: $("commentText")?.value || "", panelUpdate: $("panelUpdate")?.value || "" } : {};
  const editable = canEdit(item) && !state.offline;
  const isTask = item.kind === task;
  const dis = editable ? "" : "disabled";
  const statusList = [...statuses, ...isTask ? ["취소"] : []].map((s) => [s, s]);
  const people = [["", "담당 미지정"], ...state.data.people.filter((p) => p.active || p.id === item.person).map((p) => [p.id, p.name])];
  const parts = [["", "파트 미지정"], ...state.data.parts.map((p) => [p.id, p.name])];
  const opt = (list, value) => list.map(([id, name]) => `<option value="${esc(id)}" ${id === (value || "") ? "selected" : ""}>${esc(name)}</option>`).join("");
  const prop = (label, control) => `<div class="prop"><span class="prop-label">${esc(label)}</span>${control}</div>`;
  const extra = [
    item.dri && item.dri !== item.person ? prop("DRI", `<span data-raw>${esc(nameOf(item.dri))}</span>`) : "",
    item.coowners?.length ? prop("공동 담당", `<span data-raw>${esc(item.coowners.map(nameOf).join(", "))}</span>`) : "",
    item.collabPeople?.length || item.collabParts?.length ? prop("협업", `<span data-raw>${esc([...(item.collabPeople || []).map(nameOf), ...(item.collabParts || []).map((p) => groupName(state.data.parts, p, ""))].filter(Boolean).join(", "))}</span>`) : "",
    item.week ? prop("주차", esc(range(item.week))) : ""
  ].join("");
  const block = (label, text, raw = true) => text ? `<section class="panel-block"><h3>${esc(label)}</h3><p ${raw ? "data-raw" : ""}>${esc(text)}</p></section>` : "";
  const link = item.link ? `<section class="panel-block"><h3>링크</h3><p><a href="${esc(item.link)}" target="_blank" rel="noopener noreferrer" data-raw>${esc(item.link)}</a></p></section>` : "";
  const hist = panelHistory[item.id];
  const label = { create: "만들었어요", edit: "고쳤어요", carry: "이월했어요", delete: "보관했어요", restore: "복구했어요", link: "태스크를 연결했어요" };
  const activity = hist?.rows ? (hist.rows.length ? `<ol class="activity">${hist.rows.slice(0, 12).map((h) => `<li><span data-raw>${esc(nameOf(h.actor))}</span> · ${esc(label[h.action] || h.action)}<small>${esc(timeOf(h.happened_at))}</small></li>`).join("")}</ol>` : `<p class="meta">아직 변경 이력이 없어요.</p>`) : `<p class="meta">불러오는 중…</p>`;
  const cap = panelCapture?.id === item.id ? panelCapture : null;
  const capPreview = cap ? `<div class="capture panel-capture">${cap.ops.length ? `<ul>${cap.ops.map((op) => `<li>${ringFor(op)}${opLine(op)}</li>`).join("")}</ul><div class="row">${button("저장", 'data-panel-capture="save"', "primary small")}${button("고치기", 'data-panel-capture="cancel"', "ghost small")}</div>` : `<p class="meta">바뀐 내용을 찾지 못했어요.</p><div class="row">${button("고치기", 'data-panel-capture="cancel"', "ghost small")}</div>`}</div>` : "";
  const kudos = item.person && item.person !== state.data.viewer.id && screenAllowed("kudos") ? button("칭찬하기", `data-kudos-new="1" data-kudos-to="${esc(item.person)}"`, "small ghost") : "";
  box.innerHTML = `<div class="panel-head"><span class="op-tag">${esc(item.kind)}</span><span class="spacer"></span>
      ${editable ? button("전체 편집", `data-edit="${esc(item.id)}"`, "small ghost") : ""}${kudos}
      <button type="button" class="panel-close" data-panel-close aria-label="닫기">×</button></div>
    <div class="panel-body">
      <textarea class="panel-title" data-panel-prop="title" rows="2" maxlength="160" aria-label="제목" ${dis} data-raw>${esc(item.title)}</textarea>
      <div class="props">
        ${prop("상태", `<span class="prop-status">${statusMark(item, false)}<select data-panel-prop="status" aria-label="상태" ${dis}>${opt(statusList, item.status)}</select></span>`)}
        ${prop("담당", `<select data-panel-prop="person" aria-label="담당" ${dis}>${opt(people, item.person)}</select>`)}
        ${prop("파트", `<select data-panel-prop="part" aria-label="파트" ${dis}>${opt(parts, item.part)}</select>`)}
        ${isTask ? prop("마감", `<input type="date" data-panel-prop="due" value="${esc(item.due || "")}" aria-label="마감" ${dis}>`) : ""}
        ${extra}
      </div>
      ${editable ? `<div class="composer panel-update"><label class="sr-only" for="panelUpdate">업데이트</label><textarea id="panelUpdate" rows="2" maxlength="2000" placeholder="무슨 일이 있었나요? 예: PR 214 머지해서 끝냈어"></textarea><div class="composer-foot"><span class="hint">상태와 근거로 정리돼요 · Ctrl+Enter</span>${button("남기기", 'data-panel-capture="parse"', "primary small")}</div></div>${capPreview}` : ""}
      ${depsBlock(item, editable)}
      ${block("메모", item.note)}${block("다음 조치", item.nextAction)}${block("근거", item.evidence)}${link}
      ${commentsBlock(item)}
      <section class="panel-block"><h3>활동</h3>${activity}</section>
    </div>
    ${editable && isTask && !finished(item) ? `<div class="panel-quick">${button("완료", `data-quick-status="${esc(item.id)}" data-to="완료"`, "primary")}${button("보류", `data-quick-status="${esc(item.id)}" data-to="보류"`, "")}</div>` : ""}`;
  box.hidden = false;
  document.body.classList.add("panel-open");
  box.dataset.for = item.id;
  for (const [key, value] of Object.entries(drafts)) if (value && $(key) && !$(key).value) $(key).value = value;
  if (keepFocus) (box.querySelector(`[data-panel-prop="${keepFocus}"]`) || $(keepFocus))?.focus();
  if (!hist || hist.version !== item.version) loadPanelHistory(item.id);
}
async function savePanelProp(key, value) {
  const item = lookupRecord(panelId);
  if (!item || !canEdit(item) || saving) return;
  if ((item[key] || "") === value) return;
  if (key === "status") return quickStatus(item.id, value);
  if (key === "title" && !value.trim()) return renderSidePanel();
  saving = true;
  try {
    await api("/api/records", { ...item, [key]: key === "title" ? value.trim() : value });
    flash("저장했어요.");
    await refresh(false, true);
  } catch (error) {
    flash(error.message);
    renderSidePanel();
  } finally {
    saving = false;
  }
}
async function panelCaptureAct(act) {
  const item = lookupRecord(panelId);
  if (!item) return;
  if (act === "cancel") { panelCapture = null; renderSidePanel(); return $("panelUpdate")?.focus(); }
  if (saving) return;
  if (act === "parse") {
    const text = $("panelUpdate")?.value.trim();
    if (!text) return;
    saving = true;
    try {
      const out = await rpc("gs_capture", { input: { action: "parse", text, record_id: item.id, checkin: false } });
      panelCapture = { id: item.id, text, ops: out.ops || [] };
    } catch (error) {
      flash(error.message);
    } finally {
      saving = false;
      renderSidePanel();
      if (panelCapture) $("panelUpdate").value = panelCapture.text;
    }
    return;
  }
  if (act === "save" && panelCapture?.ops.length) {
    saving = true;
    try {
      await rpc("gs_capture", { input: { action: "apply", ops: panelCapture.ops, text: panelCapture.text } });
      panelCapture = null;
      if ($("panelUpdate")) $("panelUpdate").value = "";
      flash("기록했어요.");
      saving = false;
      await refresh(false, true);
    } catch (error) {
      saving = false;
      flash(error.message);
      renderSidePanel();
    }
  }
}

// ── conversation (V4.4 F11) ──
async function loadComments(id, force = false) {
  if (!force && panelComments[id]) return;
  try {
    const out = await rpc("gs_comments", { input: { action: "list", record_id: id } });
    panelComments[id] = out.comments || [];
  } catch {
    panelComments[id] = [];
  }
  if (panelId === id) renderSidePanel();
}
var mentionHtml = (body) => esc(body).replace(/@([^\s@.,!?·]{2,40})/g, (m) => `<b class="mention">${m}</b>`);
function commentsBlock(item) {
  const list = panelComments[item.id];
  const me = state.data.viewer.id;
  const rows = list ? list.map((c) => `<li class="${c.kind === "confirm" ? "confirm" : ""}"><span class="avatar" data-raw>${esc(initials(c.author))}</span><div><p class="comment-head"><b data-raw>${esc(nameOf(c.author))}</b><small>${esc(relativeTime(c.createdAt))}</small>${c.kind === "confirm" ? `<span class="op-tag wait">확정 요청</span>` : ""}${(c.author === me || isManager()) && !state.offline ? `<button type="button" class="dep-x" data-comment-delete="${esc(c.id)}" aria-label="댓글 지우기">×</button>` : ""}</p><p class="comment-body" data-raw>${mentionHtml(c.body)}</p></div></li>`).join("") : "";
  const confirm = item.kind === "주요 결정" && item.status === "미확정" && !state.offline ? button("확정 요청", 'data-comment="confirm"', "small ghost") : "";
  const box = state.offline ? "" : `<div class="comment-box"><label class="sr-only" for="commentText">댓글</label><textarea id="commentText" rows="1" maxlength="2000" placeholder="댓글 · @이름으로 알려요"></textarea>${button("보내기", 'data-comment="send"', "small primary")}${confirm}</div>`;
  return `<section class="panel-block"><h3><span>대화</span>${list?.length ? ` <span class="meta">${list.length}</span>` : ""}</h3>${list === undefined ? `<p class="meta">불러오는 중…</p>` : rows ? `<ul class="comments">${rows}</ul>` : ""}${box}</section>`;
}
async function commentAct(act, id) {
  const item = lookupRecord(panelId);
  if (!item || saving) return;
  saving = true;
  try {
    if (act === "delete") {
      await rpc("gs_comments", { input: { action: "delete", id } });
    } else {
      const body = $("commentText")?.value.trim() || "";
      if (act === "send" && !body) return;
      await rpc("gs_comments", { input: { action: "add", record_id: item.id, body, confirm: act === "confirm" } });
      if ($("commentText")) $("commentText").value = "";
      if (act === "confirm") flash("확정을 요청했어요.");
    }
    saving = false;
    await loadComments(item.id, true);
    $("commentText")?.focus();
  } catch (error) {
    flash(error.message);
  } finally {
    saving = false;
  }
}

function depsBlock(item, editable) {
  if (item.kind !== task) {
    const waiters = waitersOf(item);
    return waiters.length ? `<section class="panel-block"><h3>이 결정을 기다리는 일</h3><ul class="dep-list">${waiters.map((w) => `<li>${statusMark(w, false)}<button type="button" class="line-title" data-view-source="${esc(w.id)}">${esc(w.title)}</button></li>`).join("")}</ul></section>` : "";
  }
  const blockers = (item.blockedBy || []).map(lookupRecord).filter(Boolean);
  const waiters = waitersOf(item);
  const taken = new Set([item.id, ...item.blockedBy || []]);
  const candidates = workRecords().filter((r) => !taken.has(r.id) && ["태스크", "주요 결정"].includes(r.kind) && !depDone(r) && !(r.blockedBy || []).includes(item.id))
    .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || "")).slice(0, 80);
  const li = (b) => `<li>${statusMark(b, false)}<button type="button" class="line-title" data-view-source="${esc(b.id)}">${esc(b.title)}</button>${depDone(b) ? `<span class="op-tag new">끝남</span>` : ""}${editable ? `<button type="button" class="dep-x" data-dep-remove="${esc(b.id)}" aria-label="${esc(b.title)} 연결 끊기">×</button>` : ""}</li>`;
  const add = editable && candidates.length ? `<label class="mini-select dep-add"><span class="sr-only">먼저 끝나야 하는 일 추가</span><select data-dep-add aria-label="먼저 끝나야 하는 일 추가"><option value="">＋ 먼저 끝나야 하는 일</option>${candidates.map((c) => `<option value="${esc(c.id)}">${esc((c.kind === task ? "" : "◆ ") + c.title)}</option>`).join("")}</select></label>` : "";
  if (!blockers.length && !waiters.length && !add) return "";
  return `<section class="panel-block"><h3>먼저 끝나야 하는 일</h3>${blockers.length ? `<ul class="dep-list">${blockers.map(li).join("")}</ul>` : ""}${add}
    ${waiters.length ? `<h3 class="dep-sub">이 일을 기다리는 일</h3><ul class="dep-list">${waiters.map((w) => `<li>${statusMark(w, false)}<button type="button" class="line-title" data-view-source="${esc(w.id)}">${esc(w.title)}</button></li>`).join("")}</ul>` : ""}</section>`;
}
async function saveDeps(next) {
  const item = lookupRecord(panelId);
  if (!item || !canEdit(item) || saving) return;
  saving = true;
  try {
    await api("/api/records", { ...item, blockedBy: next });
    flash("저장했어요.");
    await refresh(false, true);
  } catch (error) {
    flash(error.message);
    renderSidePanel();
  } finally {
    saving = false;
  }
}

// ── events ──
// Records with a place in 작업 open in the panel; others (회의록, 스크럼, …) keep the old dialog.
document.addEventListener("click", (event) => {
  const source = event.target.closest("[data-view-source]");
  if (!source || event.target.closest("dialog")) return;
  const item = lookupRecord(source.dataset.viewSource);
  if (!item || !panelKinds.has(item.kind)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  openPanel(item.id);
}, true);
document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-work-view],[data-work-layout],[data-work-compare],[data-work-to],[data-work-new],[data-panel-close],[data-panel-capture],[data-dep-remove],[data-comment],[data-comment-delete]");
  if (!el) return;
  const d = el.dataset;
  if (d.workView !== undefined) {
    // handled together with data-go="work" (see go() in 20-app.js); remember the last view
    setPref("work.view", d.workView === "all" ? "all" : "mine");
    return;
  }
  if (d.workLayout) { setPref("work.layout", d.workLayout); return render(); }
  if (d.workCompare !== undefined) { state.filters.compare = d.workCompare; return render(); }
  if (d.workTo !== undefined) { state.filters.to = d.workTo; return render(); }
  if (d.workNew) return edit({ kind: d.workNew, ...workView().id === "priorities" ? { week: shift(state.week, 7) } : {} });
  if (d.panelClose !== undefined) return closePanel();
  if (d.comment) return commentAct(d.comment);
  if (d.commentDelete) return commentAct("delete", d.commentDelete);
  if (d.depRemove) { const item = lookupRecord(panelId); return item && saveDeps((item.blockedBy || []).filter((id) => id !== d.depRemove)); }
  if (d.panelCapture) return panelCaptureAct(d.panelCapture);
});
document.addEventListener("change", (event) => {
  const w = event.target.dataset?.work;
  if (w) {
    state.filters[w] = event.target.value;
    if (w === "group") setPref("work.group", event.target.value);
    return render();
  }
  if (event.target.matches?.("[data-dep-add]") && event.target.value) {
    const item = lookupRecord(panelId);
    if (item) saveDeps([...(item.blockedBy || []), event.target.value]);
    return;
  }
  const p = event.target.dataset?.panelProp;
  if (p && p !== "title") savePanelProp(p, event.target.value);
});
document.addEventListener("focusout", (event) => {
  if (event.target.dataset?.panelProp === "title") savePanelProp("title", event.target.value.replace(/\s+/g, " "));
});
document.addEventListener("keydown", (event) => {
  const k = event.key;
  if (event.target.dataset?.panelProp === "title" && k === "Enter") { event.preventDefault(); event.target.blur(); return; }
  if (event.target.id === "panelUpdate" && k === "Enter" && (event.metaKey || event.ctrlKey)) { event.preventDefault(); panelCaptureAct("parse"); return; }
  if (event.target.id === "commentText" && k === "Enter" && !event.shiftKey && !event.isComposing) { event.preventDefault(); commentAct("send"); return; }
  if (k === "Escape" && panelId && !document.querySelector("dialog[open]")) { closePanel(); return; }
  if (state.screen !== "work" || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.target.closest?.("input, textarea, select, [contenteditable], dialog")) return;
  const rows = [...document.querySelectorAll("#view .line-row")];
  if (!rows.length) return;
  const at = rows.findIndex((row) => row.contains(document.activeElement));
  const focusRow = (i) => rows[Math.max(0, Math.min(rows.length - 1, i))].querySelector(".line-title").focus();
  if (k === "j" || k === "ArrowDown" && at >= 0) { event.preventDefault(); focusRow(at + 1); }
  else if (k === "k" || k === "ArrowUp" && at >= 0) { event.preventDefault(); focusRow(at < 0 ? 0 : at - 1); }
  else if (k === "x" && at >= 0) {
    event.preventDefault();
    const id = rows[at].dataset.row;
    const item = lookupRecord(id);
    if (item?.kind === task && canEdit(item) && !finished(item) && !state.offline) quickStatus(id, "완료");
  } else if (k === "c" && !state.offline) {
    event.preventDefault();
    event.stopImmediatePropagation();
    edit({ kind: workView().kind });
  }
}, true);
