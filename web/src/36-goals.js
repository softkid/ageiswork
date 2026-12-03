// V3.1 · squad goals (docs/PRD-v3.md F8), on for the startup preset. Each squad (= part) keeps an
// OKR line with 1–3 key metrics; tasks link to a goal (goalId) and goal progress is the share of
// linked tasks that are done. Managers and the squad's lead edit goals.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var goalsOn = () => hasModule("goals") || (state.data?.goals || []).length > 0;
var canManageGoal = (part) => isManager() || leadsPart(part);
var goalLabel = (goal) => `${groupName(state.data.parts, goal.part_id, "")} · ${goal.title}`;
var goalOptions = () => (state.data?.goals || []).map((goal) => ({ id: goal.id, name: goalLabel(goal) }));
var metricValue = (value, unit) => value == null ? "—" : `${Number(value).toLocaleString("ko-KR")}${unit || ""}`;

function metricLine(metric) {
  const pct = metric.target ? Math.max(0, Math.min(100, Math.round(100 * (metric.current ?? 0) / metric.target))) : null;
  return `<li><span>${esc(metric.name)}</span><span class="meta">${esc(metricValue(metric.current, metric.unit))} / ${esc(metricValue(metric.target, metric.unit))}</span>${pct === null ? "" : `<span class="load-bar" style="--w:${pct}%"><b>${pct}%</b></span>`}</li>`;
}
function goalCard(goal, tasks) {
  const linked = tasks.filter((t) => t.goalId === goal.id);
  const p = progress(linked);
  const open = linked.filter(openTask).length;
  const manage = canManageGoal(goal.part_id) ? `<div class="sugg-actions">${button("지표 갱신", `data-goal-metrics="${esc(goal.id)}"`, "small")}${button("수정", `data-goal-edit="${esc(goal.id)}"`, "small ghost")}${button("보관", `data-goal-archive="${esc(goal.id)}"`, "small ghost")}</div>` : "";
  return `<li class="goal-card"><div class="goal-head"><strong data-raw>${esc(goal.title)}</strong>${goal.period ? `<span class="meta">${esc(goal.period)}</span>` : ""}</div>
    ${goal.metrics.length ? `<ul class="goal-metrics">${goal.metrics.map(metricLine).join("")}</ul>` : ""}
    <p class="meta goal-progress"><span class="load-bar" style="--w:${p.percent ?? 0}%"><b>${p.percent === null ? "—" : p.percent + "%"}</b></span> 연결된 태스크 ${p.done}/${p.total} 완료${open ? ` · 열린 ${open}건` : ""}</p>${manage}</li>`;
}
function squadGoalsSection(tasks) {
  if (!goalsOn()) return "";
  const goals = state.data.goals || [];
  const squads = state.data.parts.map((part) => {
    const mine = goals.filter((goal) => goal.part_id === part.id);
    const add = canManageGoal(part.id) ? button("＋ 목표", `data-goal-new="${esc(part.id)}"`, "small ghost") : "";
    if (!mine.length && !add) return "";
    return `<section class="home-card goal-squad"><header><h2>${esc(part.name)}</h2>${add}</header>${mine.length ? `<ul class="goal-list">${mine.map((goal) => goalCard(goal, tasks)).join("")}</ul>` : '<p class="meta">아직 목표가 없어요.</p>'}</section>`;
  }).join("");
  const unlinked = tasks.filter((t) => openTask(t) && !t.goalId).length;
  return `<h2 class="goal-title">파트 목표</h2><p class="meta">파트마다 목표 한 줄과 핵심 지표 1~3개를 둬요. 태스크를 목표에 연결하면 진행률이 계산돼요. 목표에 연결되지 않은 열린 태스크 ${unlinked}건.</p><div class="pulse-grid">${squads}</div>`;
}

function metricRows(metrics) {
  return [0, 1, 2].map((i) => {
    const m = metrics[i] || {};
    return `<div class="setup-member goal-metric-row" role="group" aria-label="${i + 1}번째 핵심 지표"><input name="m_name" maxlength="60" placeholder="지표 이름 (예: 주간 활성 사용자)" value="${esc(m.name || "")}" aria-label="지표 이름"><input name="m_current" type="number" step="any" placeholder="현재" value="${esc(m.current ?? "")}" aria-label="현재 값"><input name="m_target" type="number" step="any" placeholder="목표" value="${esc(m.target ?? "")}" aria-label="목표 값"><input name="m_unit" maxlength="12" placeholder="단위" value="${esc(m.unit || "")}" aria-label="단위"></div>`;
  }).join("");
}
var readMetrics = (form) => form.getAll("m_name").map((name, i) => ({ name: String(name).trim(), current: form.getAll("m_current")[i], target: form.getAll("m_target")[i], unit: String(form.getAll("m_unit")[i] || "").trim() })).filter((m) => m.name);
async function saveGoal(input, message) {
  const goal = await rpc("gs_goals", { input: { action: "save", ...input } });
  const list = (state.data.goals || []).filter((g) => g.id !== goal.id);
  state.data.goals = goal.archived ? list : [...list, goal];
  flash(message);
  return {};
}
function editGoal(goal, partId) {
  const part = goal?.part_id || partId;
  modal(goal ? "목표 수정" : `${groupName(state.data.parts, part, "")} 목표 추가`,
    field("목표 (한 줄)", input("title", goal?.title || "", 'required maxlength="160" placeholder="예: 신규 가입자의 첫 주 잔존율 40% 달성"'), true) +
    field("기간 · 선택", input("period", goal?.period || "", 'maxlength="40" placeholder="예: 2027 Q1"')) +
    `<fieldset class="wide settings-ai"><legend>핵심 지표 · 최대 3개</legend>${metricRows(goal?.metrics || [])}</fieldset>`,
    (values, form) => saveGoal({ id: goal?.id, version: goal?.version, part_id: part, title: values.title, period: values.period, metrics: readMetrics(form) }, goal ? "목표를 고쳤어요." : "목표를 추가했어요."),
    goal ? "저장" : "추가");
}
function editGoalMetrics(goal) {
  if (!goal.metrics.length) return editGoal(goal);
  modal("지표 갱신", `<p class="wide"><strong>${esc(goal.title)}</strong></p>` + goal.metrics.map((m, i) => field(`${m.name} · 목표 ${metricValue(m.target, m.unit)}`, input(`cur_${i}`, m.current ?? "", 'type="number" step="any"'))).join(""),
    (values) => saveGoal({ id: goal.id, version: goal.version, title: goal.title, period: goal.period, metrics: goal.metrics.map((m, i) => ({ ...m, current: values[`cur_${i}`] })) }, "지표를 갱신했어요."), "갱신");
}
document.addEventListener("click", async (event) => {
  const control = event.target.closest("[data-goal-new],[data-goal-edit],[data-goal-metrics],[data-goal-archive]");
  if (!control) return;
  const d = control.dataset;
  if (d.goalNew) return editGoal(null, d.goalNew);
  const goal = (state.data.goals || []).find((g) => g.id === (d.goalEdit || d.goalMetrics || d.goalArchive));
  if (!goal) return;
  if (d.goalEdit) return editGoal(goal);
  if (d.goalMetrics) return editGoalMetrics(goal);
  if (!confirm(`'${goal.title}' 목표를 보관할까요? 연결된 태스크의 연결은 그대로 남아요.`)) return;
  try {
    await rpc("gs_goals", { input: { action: "archive", id: goal.id, version: goal.version } });
    state.data.goals = state.data.goals.filter((g) => g.id !== goal.id);
    flash("목표를 보관했어요.");
    render();
  } catch (error) {
    flash(error.message);
  }
});
