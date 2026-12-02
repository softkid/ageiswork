// Project progress / deadline helpers
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var validTask = (item) => item.kind === "태스크" && !item.deletedAt && item.status !== "취소";
var taskType = (item) => item.workType || (item.category && item.category !== "개발" ? "운영" : "개발");
function deadline(due, current, status) {
  if (status === "완료" || status === "취소") return { label: status, tone: status === "완료" ? "good" : "draft", days: null };
  if (!isDate(due)) return { label: "기한 미정", tone: "draft", days: null };
  const days = (Date.parse(due) - Date.parse(current)) / 864e5;
  if (days < 0) return { label: `D+${-days} \xB7 기한 초과`, tone: "late", days };
  if (days === 0) return { label: "D-DAY", tone: "late", days };
  if (days <= 3) return { label: `D-${days} \xB7 마감 임박`, tone: "wait", days };
  return { label: `D-${days}`, tone: "", days };
}
function progress(items) {
  const tasks = items.filter(validTask);
  const done = tasks.filter((item) => item.status === "완료").length;
  return { total: tasks.length, done, percent: tasks.length ? Math.round(100 * done / tasks.length) : null };
}
function nextMilestone(milestones, current) {
  const pending = milestones.filter((item) => item.outcome === "pending").sort((a, b) => a.due_on.localeCompare(b.due_on) || a.round_no - b.round_no);
  return pending.find((item) => item.due_on >= current) || pending[0];
}
function scopedTasks(scope, projectTasks, weeklyTasks) {
  if (scope === "week") return weeklyTasks;
  if (scope === "unassigned") return projectTasks.filter((item) => !item.week);
  if (scope === "unfinished") return projectTasks.filter((item) => validTask(item) && item.status !== "완료");
  return projectTasks;
}
function matchesDeadline(item, filter2, current) {
  if (!validTask(item) || item.status === "완료") return false;
  const { days } = deadline(item.due, current, item.status);
  if (filter2 === "unset") return days === null;
  if (days === null) return false;
  return filter2 === "overdue" ? days < 0 : days >= 0 && days <= 3;
}
function recordDate(item) {
  if (isDate(item.date)) return item.date;
  if (item.createdAt) {
    const timestamp = Date.parse(item.createdAt);
    if (Number.isFinite(timestamp)) return seoulDate(timestamp);
  }
  return item.week || "";
}
