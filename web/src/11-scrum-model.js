// Daily scrum model
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var phases = { morning: "오전 스크럼", evening: "오후 스크럼" };
var outcomes = { unrated: "미평가", met: "달성", partial: "부분 달성", missed: "미달성" };
var statusLabels = { draft: "작성 중", submitted: "작성 완료" };
var countsFor = (rows, phase) => rows.filter((row) => row.phase === phase && row.status === "submitted").length;
function rosterFor(people, rows) {
  const members = new Set(rows.map((row) => row.member_id));
  return people.filter((person) => person.active || members.has(person.id));
}
function mergeResults(goals, results) {
  const saved = new Map(results.map((result) => [result.goalId, result]));
  const current = goals.map((goal) => saved.get(goal.id) || { goalId: goal.id, text: goal.text, taskId: goal.taskId, outcome: "unrated", note: "" });
  const ids = new Set(goals.map((goal) => goal.id));
  return [...current, ...results.filter((result) => !ids.has(result.goalId)).map((result) => ({ ...result, removed: true }))];
}
function importGoals(goals, previous, makeId) {
  const seen = new Set(goals.map((goal) => goal.origin));
  return previous.content.next.filter((goal) => !seen.has(previous.id + ":" + goal.id)).map((goal) => ({
    ...goal,
    id: makeId(),
    origin: previous.id + ":" + goal.id,
    checklist: goal.checklist.map((item) => ({ ...item, done: false }))
  }));
}
function monthGrid(month) {
  const first = month + "-01";
  if (!isDate(first)) return [];
  const before = ((/* @__PURE__ */ new Date(first + "T12:00:00Z")).getUTCDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i2) => shift(first, i2 - before));
}
function shiftMonth(month, delta) {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1 + delta, 1, 12)).toISOString().slice(0, 7);
}
