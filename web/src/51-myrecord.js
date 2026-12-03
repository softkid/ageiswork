// v5 F1 + F3 · My record (docs/PRD-v5.md). Every member: the records they own or share — tasks,
// decisions, issues, stand-ups, allowed meeting notes, kudos and badges — with their change history.
// Filter, pick, preview, then export PDF (print) / Markdown / HTML / CSV, built here in the browser.
// Labels follow the app language; record content stays as written. Managers set the export policy.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

Object.assign(iconPaths, { myrecord: "M5 2h7l4 4v12H5z M12 2v4h4 M8 10h5 M8 13h5 M8 7h2" });
var mrData = null;
var mrFilter = { from: "", to: "", part: "", milestone: "", status: "", type: "", q: "", evidence: false };
var mrPick = new Set();
var mrPreview = false;
var mrLog = null;
// Record types shown as filters (several kinds collapse into one).
var MR_TYPES = [
  ["task", "태스크"], ["decision", "주요 결정"], ["issue", "미해결 이슈"], ["meeting", "회의록"],
  ["standup", "스탠드업"], ["daily", "데일리 스크럼"], ["other", "기타 기록"], ["kudos", "칭찬 카드"], ["badge", "배지"]
];
var mrType = (item) => item.kind === "태스크" ? "task" : item.kind === "주요 결정" ? "decision" : item.kind === "미해결 이슈" ? "issue" : item.kind === "회의록" ? "meeting"
  : ["오전 스크럼", "저녁 스크럼", "태스크 기록"].includes(item.kind) ? "standup" : ["daily", "kudos", "badge"].includes(item.kind) ? item.kind : "other";
var MR_ROLES = { assignee: "담당", coowner: "공동 담당", dri: "최종 책임자", author: "작성", attendee: "참석", team: "팀 공유", owner: "담당", collaborator: "협업", received: "받음" };
var MR_ACTIONS = { create: "작성함", edit: "수정함", carry: "이어 씀", ...recordActions };
var MR_FIELDS = { ...labels, start: "시작일", coowners: "공동 담당", milestoneId: "마일스톤", dri: "최종 책임자" };
var MR_STANDUP = { goal: "목표", planned: "계획", schedule: "일정", coordination: "조율", done: "한 일", ongoing: "진행 중", delayReason: "지연 사유", incidents: "이슈", nextPlan: "다음 계획" };
var MR_MEETING = { agenda: "안건", decisions: "결정 사항", pending: "보류 사항", followup: "후속 조치" };
var MR_POLICY_MEETINGS = { none: "내보내지 않음", attended: "작성·참석한 회의록만", all: "팀 회의록 전체" };
var MR_POLICY_NAMES = { hide: "숨김 (\"다른 팀원\"으로 표시)", show: "이름 표시" };

async function loadMyRecord(force = false) {
  if (mrData && !mrData.error && !force) return;
  try {
    mrData = await rpc("gs_my_record", { input: { action: "list" } });
  } catch (error) {
    mrData = { error: error.message };
  }
  if (state.screen === "myrecord") render();
}
async function loadMrLog() {
  try {
    mrLog = await rpc("gs_my_record", { input: { action: "exports" } });
  } catch (error) {
    mrLog = { error: error.message };
  }
  if (state.screen === "myrecord") render();
}

var mrDay = (item) => String(item.done_at || item.date || item.due || item.created_at || "").slice(0, 10);
var mrMilestone = (id) => mrData?.milestones.find((m) => m.id === id);
var mrPart = (id) => mrData?.parts.find((p) => p.id === id)?.name || "";
var mrWho = (by) => by === "me" ? t("나") : by === "teammate" ? t("다른 팀원") : by;
function mrTitle(item) {
  if (item.kind === "daily") return `${t("데일리 스크럼")} · ${t(item.phase === "morning" ? "오전" : "저녁")}`;
  if (item.kind === "kudos") return `${stickers[item.sticker]?.[0] || "💐"} ${t(stickers[item.sticker]?.[1] || "칭찬 카드")}`;
  if (item.kind === "badge") return `${badgeInfo[item.badge]?.[0] || "🏅"} ${t(badgeInfo[item.badge]?.[1] || item.badge)}`;
  return item.title || t("제목 없음");
}
function mrFiltered() {
  if (!mrData?.items) return [];
  const f = mrFilter;
  const q = f.q.trim().toLocaleLowerCase();
  return mrData.items.filter((item) => {
    const day = mrDay(item);
    if (f.from && day < f.from) return false;
    if (f.to && day > f.to) return false;
    if (f.part && item.part !== f.part) return false;
    if (f.milestone && item.milestoneId !== f.milestone) return false;
    if (f.status && item.status !== f.status) return false;
    if (f.type && mrType(item) !== f.type) return false;
    if (f.evidence && !(item.evidence || item.link)) return false;
    if (q && !JSON.stringify([item.title, item.note, item.evidence, item.fields, item.meeting]).toLocaleLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => mrDay(b).localeCompare(mrDay(a)));
}
var mrSelected = () => mrFiltered().filter((item) => mrPick.has(item.id));

// One record as plain facts: [label, value] pairs (labels translated, values as written).
function mrFacts(item) {
  const out = [];
  const add = (label, value) => { if (value != null && value !== "") out.push([t(label), String(value)]); };
  add("기록 유형", t(MR_TYPES.find(([id]) => id === mrType(item))?.[1] || item.kind));
  add("역할", t(MR_ROLES[item.role] || item.role));
  add("상태", item.status && t(item.status));
  add("우선순위", item.priority && item.priority !== "미지정" ? t(item.priority) : "");
  add("파트", mrPart(item.part));
  add("마일스톤", mrMilestone(item.milestoneId)?.title);
  add("시작일", item.start);
  add("기한", item.due);
  add("완료일", item.done_at && seoulDate(item.done_at));
  add("기록일", item.kind === "badge" ? item.period : item.date);
  if (item.kind === "kudos") add("보낸 사람", mrWho(item.from));
  if (Array.isArray(item.with)) add("함께한 사람", item.with.join(", "));
  else if (item.with) add("함께한 팀원 수", item.with);
  add("근거 메모", item.evidence);
  add("근거 링크", item.link);
  for (const [k, v] of Object.entries(item.fields || {})) add(MR_STANDUP[k] || k, v);
  if (item.meeting) {
    add("회의 유형", item.meeting.type);
    add("참석", item.meeting.attendees ? `${item.meeting.attendees}` : "");
    for (const k of Object.keys(MR_MEETING)) add(MR_MEETING[k], item.meeting[k]);
  }
  add("내용", item.note);
  return out;
}
var mrHistoryLine = (h) => `${seoulDate(h.at)} · ${t(MR_ACTIONS[h.action] || h.action)} · ${mrWho(h.by)}${h.fields.length ? ` · ${h.fields.map((k) => t(MR_FIELDS[k] || k)).join(", ")}` : ""}${h.change.status ? ` (${h.change.status.map((s) => t(s) || "—").join(" → ")})` : ""}${h.change.due ? ` (${t("기한")} ${h.change.due.map((s) => s || "—").join(" → ")})` : ""}`;
var mrCount = (n) => isEn() ? `${n} ${n === 1 ? "record" : "records"}` : `${n}건`;
function mrPeriod(items) {
  const days = items.map(mrDay).filter(Boolean).sort();
  return days.length ? `${days[0]} – ${days[days.length - 1]}` : "";
}
function mrMeta(items) {
  const d = mrData;
  return {
    title: isEn() ? `${d.me.name} — Work record` : `${d.me.name} — 업무 기록`,
    lines: [
      [t("이름"), [d.me.name, d.me.position].filter(Boolean).join(" · ")],
      [t("워크스페이스"), d.workspace.brand || d.workspace.title],
      [t("기간"), mrPeriod(items)],
      [t("기록 수"), mrCount(items.length)],
      [t("내보낸 시각"), timeOf(new Date().toISOString())]
    ].filter(([, v]) => v)
  };
}
// Sections in a fixed order; items newest first inside each.
var mrSections = (items) => MR_TYPES.map(([id, label]) => [t(label), items.filter((i) => mrType(i) === id)]).filter(([, list]) => list.length);

function mrMarkdown(items) {
  const m = mrMeta(items);
  const lines = [`# ${m.title}`, "", ...m.lines.map(([k, v]) => `- **${k}**: ${v}`), ""];
  for (const [label, list] of mrSections(items)) {
    lines.push(`## ${label} (${list.length})`, "");
    for (const item of list) {
      lines.push(`### ${mrTitle(item).replace(/\n/g, " ")}`, "", `\`ID ${item.id}\``, "");
      for (const [k, v] of mrFacts(item)) lines.push(v.includes("\n") ? `- **${k}**:\n${v.split("\n").map((l) => `  ${l}`).join("\n")}` : `- **${k}**: ${v}`);
      if (item.history?.length) lines.push(`- **${t("기록 변경 이력")}**:`, ...item.history.map((h) => `  - ${mrHistoryLine(h)}`));
      lines.push("");
    }
  }
  lines.push("---", `${t("Sysnal Pulse에서 내보낸 기록이에요. ID로 원래 기록과 변경 이력을 찾을 수 있어요.")}`);
  return lines.join("\n");
}
function mrHtmlBody(items) {
  const m = mrMeta(items);
  const card = (item) => `<article class="mr-item"><h3>${esc(mrTitle(item))}</h3><p class="mr-id">ID ${esc(item.id)}</p><dl>${mrFacts(item).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v).replace(/\n/g, "<br>")}</dd>`).join("")}</dl>${item.history?.length ? `<details open><summary>${esc(t("기록 변경 이력"))}</summary><ul>${item.history.map((h) => `<li>${esc(mrHistoryLine(h))}</li>`).join("")}</ul></details>` : ""}</article>`;
  return `<header class="mr-cover"><h1>${esc(m.title)}</h1><dl>${m.lines.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></header>
    ${mrSections(items).map(([label, list]) => `<section><h2>${esc(label)} <small>${list.length}</small></h2>${list.map(card).join("")}</section>`).join("")}
    <footer class="mr-foot">${esc(t("Sysnal Pulse에서 내보낸 기록이에요. ID로 원래 기록과 변경 이력을 찾을 수 있어요."))}</footer>`;
}
var MR_CSS = "body{font:15px/1.55 system-ui,-apple-system,'Segoe UI',sans-serif;color:#1d2433;max-width:820px;margin:32px auto;padding:0 16px}h1{font-size:1.6rem;margin:0 0 8px}h2{font-size:1.2rem;border-bottom:2px solid #1d2433;padding-bottom:4px;margin-top:32px}h2 small{color:#667;font-weight:400}h3{font-size:1.02rem;margin:0}.mr-item{border:1px solid #d6dae3;border-radius:8px;padding:12px 14px;margin:12px 0;break-inside:avoid}.mr-id{font:12px ui-monospace,monospace;color:#667;margin:2px 0 8px}dl{display:grid;grid-template-columns:max-content 1fr;gap:4px 12px;margin:0}dt{color:#667}dd{margin:0;overflow-wrap:anywhere}.mr-cover dl{margin-top:8px}details{margin-top:8px;font-size:.9rem;color:#445}ul{margin:4px 0;padding-left:18px}.mr-foot{margin-top:32px;color:#667;font-size:.85rem}";
function mrHtml(items) {
  const m = mrMeta(items);
  return `<!doctype html><html lang="${LANG}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(m.title)}</title><style>${MR_CSS}</style></head><body>${mrHtmlBody(items)}</body></html>`;
}
var mrCsvCell = (v) => /[",\n\r]/.test(v = String(v ?? "")) ? `"${v.replace(/"/g, '""')}"` : v;
function mrCsv(items) {
  const head = ["id", "type", "title", "role", "status", "part", "milestone", "start", "due", "done_at", "date", "evidence", "link", "note", "history"];
  const rows = items.map((item) => [item.id, mrType(item), mrTitle(item), item.role, item.status ? t(item.status) : "", mrPart(item.part), mrMilestone(item.milestoneId)?.title || "", item.start || "", item.due || "",
    item.done_at ? seoulDate(item.done_at) : "", item.date || "", item.evidence || "", item.link || "",
    [item.note, ...Object.entries(item.fields || {}).map(([k, v]) => `${t(MR_STANDUP[k] || k)}: ${v}`)].filter(Boolean).join("\n"), (item.history || []).map(mrHistoryLine).join("\n")]);
  return "﻿" + [head, ...rows].map((r) => r.map(mrCsvCell).join(",")).join("\r\n");
}
function mrFileName(ext) {
  const day = new Date().toISOString().slice(0, 10);
  return `${filenamePart(mrData.me.name)}-${isEn() ? "work-record" : "업무기록"}-${day}.${ext}`;
}
function mrPrint(items) {
  const holder = document.createElement("div");
  holder.id = "deckPrint";
  holder.innerHTML = `<style>${MR_CSS.replace(/body\{[^}]*\}/, "")}</style><div class="mr-print">${mrHtmlBody(items)}</div>`;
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
async function mrExport(format) {
  const items = mrSelected();
  if (!items.length) return flash("내보낼 기록을 골라 주세요.");
  try {
    await rpc("gs_my_record", { input: { action: "log", count: items.length, formats: [format], filters: { ...mrFilter } } });
  } catch (error) {
    return flash(error.message);
  }
  if (format === "pdf") return mrPrint(items);
  if (format === "md") download(new Blob([mrMarkdown(items)], { type: "text/markdown;charset=utf-8" }), mrFileName("md"));
  if (format === "html") download(new Blob([mrHtml(items)], { type: "text/html;charset=utf-8" }), mrFileName("html"));
  if (format === "csv") download(new Blob([mrCsv(items)], { type: "text/csv;charset=utf-8" }), mrFileName("csv"));
  flash(`${items.length}건을 내보냈어요.`);
}

function myRecordView() {
  if (!mrData) {
    loadMyRecord();
    return `<div class="loading">내 기록을 불러오는 중이에요.</div>`;
  }
  if (mrData.error) return panel("내 기록을 불러오지 못했어요", empty(mrData.error));
  const d = mrData;
  const list = mrFiltered();
  const picked = list.filter((item) => mrPick.has(item.id));
  const f = mrFilter;
  const opt = (value, label, current) => `<option value="${esc(value)}" ${current === value ? "selected" : ""}>${esc(label)}</option>`;
  const statusesUsed = [...new Set(d.items.map((i) => i.status).filter(Boolean))];
  const filters = `<form id="mrFilter" class="toolbar mr-filters" role="search">
    <label>시작<input type="date" name="from" value="${esc(f.from)}"></label>
    <label>끝<input type="date" name="to" value="${esc(f.to)}"></label>
    <select name="type" aria-label="기록 유형">${opt("", "모든 유형", f.type)}${MR_TYPES.map(([id, label]) => opt(id, label, f.type)).join("")}</select>
    <select name="status" aria-label="상태">${opt("", "모든 상태", f.status)}${statusesUsed.map((s) => opt(s, s, f.status)).join("")}</select>
    ${d.parts.length ? `<select name="part" aria-label="파트">${opt("", "모든 파트", f.part)}${d.parts.map((p) => `<option value="${esc(p.id)}" data-raw ${f.part === p.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select>` : ""}
    ${d.milestones.length ? `<select name="milestone" aria-label="마일스톤">${opt("", "모든 마일스톤", f.milestone)}${d.milestones.map((m) => `<option value="${esc(m.id)}" data-raw ${f.milestone === m.id ? "selected" : ""}>${esc(m.title)}</option>`).join("")}</select>` : ""}
    <input type="search" name="q" value="${esc(f.q)}" placeholder="검색" aria-label="검색">
    <label class="inline-check">${check("evidence", f.evidence)} 근거가 있는 기록만</label>
  </form>`;
  const rows = list.map((item) => `<li class="mr-row"><label class="mr-pick"><input type="checkbox" data-mr-pick="${esc(item.id)}" ${mrPick.has(item.id) ? "checked" : ""} aria-label="선택"></label>
      <div><strong data-raw>${esc(mrTitle(item))}</strong>
      <p class="meta">${esc(t(MR_TYPES.find(([id]) => id === mrType(item))?.[1] || item.kind))} · ${esc(t(MR_ROLES[item.role] || item.role))}${item.status ? ` · ${esc(t(item.status))}` : ""}${mrDay(item) ? ` · ${esc(dateLabel(mrDay(item)))}` : ""}${item.evidence || item.link ? ` · ${esc(t("근거 있음"))}` : ""}${item.history?.length > 1 ? ` · ${esc(t("변경"))} ${item.history.length - 1}` : ""}</p></div></li>`).join("");
  const bar = `<div class="mr-bar">
    <span class="meta">${esc(t("선택함"))} ${picked.length} / ${list.length}${picked.length ? ` · ${esc(mrPeriod(picked))}` : ""}</span>
    <div class="row">${button(picked.length === list.length && list.length ? "선택 해제" : "보이는 기록 모두 선택", `data-mr="all" ${list.length ? "" : "disabled"}`, "small")}
    ${button(mrPreview ? "미리 보기 닫기" : "미리 보기", `data-mr="preview" ${picked.length ? "" : "disabled"}`, "small")}
    ${[["pdf", "PDF"], ["md", "Markdown"], ["html", "HTML"], ["csv", "CSV"]].map(([id, label]) => button(label, `data-mr-export="${id}" ${picked.length ? "" : "disabled"}`, id === "pdf" ? "small primary" : "small")).join("")}</div></div>`;
  const preview = mrPreview && picked.length ? `<section class="panel mr-preview"><div class="mr-print" data-raw>${mrHtmlBody(picked)}</div></section>` : "";
  const policyNote = `<p class="meta">${esc(t("내가 맡거나 함께한 기록만 담겨요. 다른 팀원의 이름은 워크스페이스 정책에 따라 숨겨지고, 예산·투자자 자료는 넣지 않아요. '개인 기록 내보내기에서 제외'로 표시한 기록도 빠져요."))} ${esc(t("회의록"))}: ${esc(t(MR_POLICY_MEETINGS[d.policy.meetings]))}</p>`;
  return hero("내 기록", "내가 한 일을 골라 PDF·Markdown·HTML·CSV로 내보내요. 포트폴리오·이력서·회고의 근거로 쓸 수 있어요.", false, mrCount(d.items.length)) +
    policyNote + filters + bar + preview +
    `<section class="panel">${list.length ? `<ul class="mr-list">${rows}</ul>` : empty(d.items.length ? "조건에 맞는 기록이 없어요." : "아직 내 기록이 없어요. 태스크를 맡거나 스크럼을 쓰면 여기에 쌓여요.")}</section>` +
    (isManager() ? mrPolicyView() : "");
}
function mrPolicyView() {
  const p = mrData.policy;
  const sel = (name, map, value) => `<select name="${name}">${Object.entries(map).map(([k, v]) => `<option value="${k}" ${value === k ? "selected" : ""}>${esc(v)}</option>`).join("")}</select>`;
  const log = mrLog?.exports ? (mrLog.exports.length ? `<ul class="mr-log">${mrLog.exports.map((e) => `<li>${esc(timeOf(e.created_at))} · <span data-raw>${esc(e.member || "—")}</span> · ${esc(mrCount(e.count))} · ${esc(e.formats.map((x) => x.toUpperCase()).join(", "))}</li>`).join("")}</ul>` : empty("아직 내보낸 기록이 없어요.")) : mrLog?.error ? empty(mrLog.error) : "";
  return `<section class="panel mr-policy"><div class="section-title"><h2>내보내기 정책</h2></div>
    <p class="meta">팀원이 개인 기록으로 내보낼 수 있는 범위예요. 예산·회계, 투자자, 런치 키트 자료는 언제나 빠져요.</p>
    <form id="mrPolicy" class="mr-policy-form">
      <label>회의록${sel("meetings", MR_POLICY_MEETINGS, p.meetings)}</label>
      <label>변경 이력의 다른 팀원 이름${sel("names", MR_POLICY_NAMES, p.names)}</label>
      ${button("정책 저장", 'type="submit"', "small primary")}
    </form>
    <details class="mr-log-box" ${mrLog ? "open" : ""}><summary data-mr="log">내보내기 기록</summary>${log || `<p class="meta">불러오는 중이에요.</p>`}</details></section>`;
}

document.addEventListener("input", (event) => {
  const form = event.target.closest("#mrFilter");
  if (!form || state.screen !== "myrecord") return;
  const fd = new FormData(form);
  mrFilter = { from: fd.get("from") || "", to: fd.get("to") || "", part: fd.get("part") || "", milestone: fd.get("milestone") || "", status: fd.get("status") || "", type: fd.get("type") || "", q: fd.get("q") || "", evidence: fd.get("evidence") === "on" };
  const caret = event.target.name === "q" ? event.target.selectionStart : null;
  render();
  if (caret != null) {
    const q = document.querySelector('#mrFilter [name="q"]');
    q?.focus();
    q?.setSelectionRange(caret, caret);
  }
});
document.addEventListener("change", (event) => {
  if (state.screen !== "myrecord") return;
  const box = event.target.closest("[data-mr-pick]");
  if (!box) return;
  if (box.checked) mrPick.add(box.dataset.mrPick);
  else mrPick.delete(box.dataset.mrPick);
  render();
});
document.addEventListener("submit", async (event) => {
  if (event.target.id === "mrFilter") return event.preventDefault();
  if (event.target.id !== "mrPolicy") return;
  event.preventDefault();
  const fd = new FormData(event.target);
  try {
    const r = await rpc("gs_my_record", { input: { action: "policy", meetings: fd.get("meetings"), names: fd.get("names") } });
    mrData.policy = r.policy;
    flash("내보내기 정책을 저장했어요.");
    await loadMyRecord(true);
  } catch (error) {
    flash(error.message);
  }
});
document.addEventListener("click", (event) => {
  if (state.screen !== "myrecord" || !mrData || mrData.error) return;
  const exp = event.target.closest("[data-mr-export]");
  if (exp) return mrExport(exp.dataset.mrExport);
  const control = event.target.closest("[data-mr]");
  if (!control) return;
  const act = control.dataset.mr;
  if (act === "all") {
    const list = mrFiltered();
    const allPicked = list.length && list.every((i) => mrPick.has(i.id));
    for (const item of list) allPicked ? mrPick.delete(item.id) : mrPick.add(item.id);
    return render();
  }
  if (act === "preview") { mrPreview = !mrPreview; return render(); }
  if (act === "log" && !mrLog) loadMrLog();
});
