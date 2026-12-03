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
var mrLinks = null;
var mrLinkOn = false;
// Set while one export is built: { [id]: { ref, hash } } and the verification URL (v5 F2).
var mrSeal = null;
var mrRef = (item) => mrSeal?.items[item.id];
// Record types shown as filters (several kinds collapse into one).
var MR_TYPES = [
  ["task", "태스크"], ["decision", "주요 결정"], ["issue", "미해결 이슈"], ["meeting", "회의록"],
  ["standup", "스탠드업"], ["daily", "데일리 스크럼"], ["other", "기타 기록"], ["reflection", "회고"], ["kudos", "칭찬 카드"], ["badge", "배지"]
];
var mrType = (item) => item.kind === "태스크" ? "task" : item.kind === "주요 결정" ? "decision" : item.kind === "미해결 이슈" ? "issue" : item.kind === "회의록" ? "meeting"
  : ["오전 스크럼", "저녁 스크럼", "태스크 기록"].includes(item.kind) ? "standup" : ["daily", "kudos", "badge", "reflection"].includes(item.kind) ? item.kind : "other";
var MR_ROLES = { assignee: "담당", coowner: "공동 담당", dri: "최종 책임자", author: "작성", attendee: "참석", team: "팀 공유", owner: "담당", collaborator: "협업", received: "받음" };
var MR_ACTIONS = { create: "작성함", edit: "수정함", carry: "이어 씀", ...recordActions };
var MR_FIELDS = { ...labels, start: "시작일", coowners: "공동 담당", milestoneId: "마일스톤", dri: "최종 책임자" };
var MR_STANDUP = { goal: "목표", planned: "계획", schedule: "일정", coordination: "조율", done: "한 일", ongoing: "진행 중", delayReason: "지연 사유", incidents: "이슈", nextPlan: "다음 계획" };
var MR_SECTIONS = { finished: "끝낸 일", learned: "배운 점", blocked: "막힌 일", problem: "문제", actions: "내가 한 일", result: "결과" };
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
async function loadMrLinks() {
  try {
    mrLinks = (await rpc("gs_my_record", { input: { action: "links" } })).links;
  } catch (error) {
    mrLinks = [];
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
  add("기록 유형", item.kind === "reflection" ? t(item.reflection === "weekly" ? "주간 회고" : "마일스톤 사례") : t(MR_TYPES.find(([id]) => id === mrType(item))?.[1] || item.kind));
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
  for (const [k, v] of Object.entries(item.sections || {})) add(MR_SECTIONS[k] || k, v);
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
      [t("내보낸 시각"), timeOf(new Date().toISOString())],
      [t("검증 페이지"), mrSeal?.url || ""]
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
      const sealed = mrRef(item);
      lines.push(`### ${mrTitle(item).replace(/\n/g, " ")}`, "", `\`${sealed ? `${sealed.ref} · ` : ""}ID ${item.id}\``, "");
      if (sealed) lines.push(`- **SHA-256**: \`${sealed.hash}\``);
      for (const [k, v] of mrFacts(item)) lines.push(v.includes("\n") ? `- **${k}**:\n${v.split("\n").map((l) => `  ${l}`).join("\n")}` : `- **${k}**: ${v}`);
      if (item.history?.length) lines.push(`- **${t("기록 변경 이력")}**:`, ...item.history.map((h) => `  - ${mrHistoryLine(h)}`));
      lines.push("");
    }
  }
  lines.push("---", mrFoot());
  return lines.join("\n");
}
var mrFoot = () => mrSeal?.url
  ? t("Sysnal Pulse에서 내보낸 기록이에요. 참조 번호(PR-…)와 SHA-256을 검증 페이지에서 확인할 수 있어요.")
  : t("Sysnal Pulse에서 내보낸 기록이에요. ID로 원래 기록과 변경 이력을 찾을 수 있어요.");
function mrHtmlBody(items) {
  const m = mrMeta(items);
  const card = (item) => `<article class="mr-item"><h3>${esc(mrTitle(item))}</h3><p class="mr-id">${mrRef(item) ? `${esc(mrRef(item).ref)} · ` : ""}ID ${esc(item.id)}${mrRef(item) ? `<br>SHA-256 ${esc(mrRef(item).hash)}` : ""}</p><dl>${mrFacts(item).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v).replace(/\n/g, "<br>")}</dd>`).join("")}</dl>${item.history?.length ? `<details open><summary>${esc(t("기록 변경 이력"))}</summary><ul>${item.history.map((h) => `<li>${esc(mrHistoryLine(h))}</li>`).join("")}</ul></details>` : ""}</article>`;
  return `<header class="mr-cover"><h1>${esc(m.title)}</h1><dl>${m.lines.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></header>
    ${mrSections(items).map(([label, list]) => `<section><h2>${esc(label)} <small>${list.length}</small></h2>${list.map(card).join("")}</section>`).join("")}
    <footer class="mr-foot">${esc(mrFoot())}</footer>`;
}
var MR_CSS = "body{font:15px/1.55 system-ui,-apple-system,'Segoe UI',sans-serif;color:#1d2433;max-width:820px;margin:32px auto;padding:0 16px}h1{font-size:1.6rem;margin:0 0 8px}h2{font-size:1.2rem;border-bottom:2px solid #1d2433;padding-bottom:4px;margin-top:32px}h2 small{color:#667;font-weight:400}h3{font-size:1.02rem;margin:0}.mr-item{border:1px solid #d6dae3;border-radius:8px;padding:12px 14px;margin:12px 0;break-inside:avoid}.mr-id{font:12px ui-monospace,monospace;color:#667;margin:2px 0 8px}dl{display:grid;grid-template-columns:max-content 1fr;gap:4px 12px;margin:0}dt{color:#667}dd{margin:0;overflow-wrap:anywhere}.mr-cover dl{margin-top:8px}details{margin-top:8px;font-size:.9rem;color:#445}ul{margin:4px 0;padding-left:18px}.mr-foot{margin-top:32px;color:#667;font-size:.85rem}";
function mrHtml(items) {
  const m = mrMeta(items);
  return `<!doctype html><html lang="${LANG}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(m.title)}</title><style>${MR_CSS}</style></head><body>${mrHtmlBody(items)}</body></html>`;
}
var mrCsvCell = (v) => /[",\n\r]/.test(v = String(v ?? "")) ? `"${v.replace(/"/g, '""')}"` : v;
function mrCsv(items) {
  const head = ["ref", "hash", "id", "type", "title", "role", "status", "part", "milestone", "start", "due", "done_at", "date", "evidence", "link", "note", "history", "url"];
  const rows = items.map((item) => [mrRef(item)?.ref || "", mrRef(item)?.hash || "", item.id, mrType(item), mrTitle(item), item.role, item.status ? t(item.status) : "", mrPart(item.part), mrMilestone(item.milestoneId)?.title || "", item.start || "", item.due || "",
    item.done_at ? seoulDate(item.done_at) : "", item.date || "", item.evidence || "", item.link || "",
    [item.note, ...Object.entries(item.fields || {}).map(([k, v]) => `${t(MR_STANDUP[k] || k)}: ${v}`)].filter(Boolean).join("\n"), (item.history || []).map(mrHistoryLine).join("\n"), mrSeal?.url || ""]);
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
  let r;
  try {
    r = await rpc("gs_my_record", { input: { action: "seal", ids: items.map((i) => i.id), formats: [format], filters: { ...mrFilter }, link: mrLinkOn, lang: LANG } });
  } catch (error) {
    return flash(error.message);
  }
  mrSeal = { items: Object.fromEntries(r.items.map((x) => [x.id, x])), url: r.link ? location.origin + r.link.path : "" };
  try {
    if (format === "pdf") mrPrint(items);
    if (format === "md") download(new Blob([mrMarkdown(items)], { type: "text/markdown;charset=utf-8" }), mrFileName("md"));
    if (format === "html") download(new Blob([mrHtml(items)], { type: "text/html;charset=utf-8" }), mrFileName("html"));
    if (format === "csv") download(new Blob([mrCsv(items)], { type: "text/csv;charset=utf-8" }), mrFileName("csv"));
  } finally {
    const url = mrSeal.url;
    mrSeal = null;
    if (url) {
      mrLinkOn = false;
      await navigator.clipboard?.writeText(url).catch(() => {});
      flash("검증 링크를 만들어 파일에 넣고 복사했어요.");
      loadMrLinks();
      if (mrLog) loadMrLog();
    } else if (format !== "pdf") flash(`${items.length}건을 내보냈어요.`);
  }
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
    <label class="inline-check"><input type="checkbox" data-mr-link ${mrLinkOn ? "checked" : ""}> 검증 링크 함께 만들기</label>
    ${[["pdf", "PDF"], ["md", "Markdown"], ["html", "HTML"], ["csv", "CSV"]].map(([id, label]) => button(label, `data-mr-export="${id}" ${picked.length ? "" : "disabled"}`, id === "pdf" ? "small primary" : "small")).join("")}</div></div>`;
  const preview = mrPreview && picked.length ? `<section class="panel mr-preview"><div class="mr-print" data-raw>${mrHtmlBody(picked)}</div></section>` : "";
  const policyNote = `<p class="meta">${esc(t("내가 맡거나 함께한 기록만 담겨요. 다른 팀원의 이름은 워크스페이스 정책에 따라 숨겨지고, 예산·투자자 자료는 넣지 않아요. '개인 기록 내보내기에서 제외'로 표시한 기록도 빠져요."))} ${esc(t("회의록"))}: ${esc(t(MR_POLICY_MEETINGS[d.policy.meetings]))}</p>`;
  return hero("내 기록", "내가 한 일을 골라 PDF·Markdown·HTML·CSV로 내보내요. 포트폴리오·이력서·회고의 근거로 쓸 수 있어요.", false, mrCount(d.items.length)) +
    policyNote + mrReflectView() + filters + bar + preview +
    `<section class="panel">${list.length ? `<ul class="mr-list">${rows}</ul>` : empty(d.items.length ? "조건에 맞는 기록이 없어요." : "아직 내 기록이 없어요. 태스크를 맡거나 스크럼을 쓰면 여기에 쌓여요.")}</section>` +
    mrLinksView() + (isManager() ? mrPolicyView() : "");
}
var MR_LINK_STATUS = { active: "열림", expired: "만료", revoked: "해지" };
function mrLinkLine(l, manage) {
  const endorsed = l.endorsed_at ? `${t("팀 확인")} · <span data-raw>${esc(l.endorsed_name)}</span>` : esc(t("팀 확인 전"));
  const acts = l.status === "active" ? [
    manage ? (l.endorsed_at ? button("확인 취소", `data-mr-link-act="unendorse" data-id="${esc(l.id)}"`, "small ghost") : button("팀으로 확인", `data-mr-link-act="endorse" data-id="${esc(l.id)}"`, "small")) : "",
    button("링크 해지", `data-mr-link-act="revoke" data-id="${esc(l.id)}"`, "small ghost")
  ].join("") : "";
  return `<li>${manage ? `<span data-raw>${esc(l.member)}</span> · ` : ""}${esc(timeOf(l.created_at))} · ${esc(mrCount(l.count))} · ${esc(t(MR_LINK_STATUS[l.status]))} · ${esc(t("열람"))} ${l.views} · ${endorsed}${l.status === "active" ? ` · ${esc(t("열람 기한"))} ${esc(dateLabel(l.expires_at.slice(0, 10)))}` : ""} <span class="row">${acts}</span></li>`;
}
function mrLinksView() {
  if (mrLinks === null) { loadMrLinks(); return ""; }
  return `<section class="panel"><div class="section-title"><h2>내 검증 링크</h2></div>
    <p class="meta">검증 링크를 함께 만들면 내보낸 파일의 각 기록에 참조 번호(PR-…)와 SHA-256이 붙고, 받는 사람은 로그인 없이 공개 페이지에서 기록이 실제로 있었는지 확인할 수 있어요. 링크는 180일 뒤 만료되고 언제든 해지할 수 있어요. 관리자가 팀으로 확인하면 페이지에 표시돼요.</p>
    ${mrLinks.length ? `<ul class="mr-log">${mrLinks.map((l) => mrLinkLine(l, false)).join("")}</ul>` : empty("아직 만든 검증 링크가 없어요.")}</section>`;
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
    <details class="mr-log-box" ${mrLog ? "open" : ""}><summary data-mr="log">내보내기 기록과 검증 링크</summary>${log || `<p class="meta">불러오는 중이에요.</p>`}
    ${mrLog?.links?.length ? `<h3>검증 링크</h3><ul class="mr-log">${mrLog.links.map((l) => mrLinkLine(l, true)).join("")}</ul>` : ""}</details></section>`;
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
  if (event.target.matches("[data-mr-link]")) { mrLinkOn = event.target.checked; return; }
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
  const linkAct = event.target.closest("[data-mr-link-act]");
  if (linkAct) return mrLinkAction(linkAct);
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

async function mrLinkAction(control) {
  const act = control.dataset.mrLinkAct;
  if (act === "revoke" && !confirm("이 검증 링크를 해지할까요? 받은 사람은 더 이상 열 수 없어요.")) return;
  control.disabled = true;
  try {
    await rpc("gs_my_record", { input: act === "revoke" ? { action: "revoke", id: control.dataset.id } : { action: "endorse", id: control.dataset.id, on: act === "endorse" } });
    flash(act === "revoke" ? "검증 링크를 해지했어요." : act === "endorse" ? "팀으로 확인했어요. 검증 페이지에 표시돼요." : "확인을 취소했어요.");
    await Promise.all([loadMrLinks(), isManager() && mrLog ? loadMrLog() : null]);
  } catch (error) {
    flash(error.message);
    control.disabled = false;
  }
}

// ── v5 F4 · reflections: weekly 3 lines, milestone-end cases (private to the member) ──
var mrRefl = null;
async function loadReflections(force = false) {
  if (mrRefl && !force) return;
  try {
    mrRefl = await rpc("gs_reflection", { input: { action: "list" } });
  } catch (error) {
    mrRefl = { error: error.message, reflections: [], prompts: { weekly: {}, cases: [] }, milestones: [] };
  }
  if (["myrecord", "home"].includes(state.screen)) render();
}
var REFLECT_FIELDS = {
  weekly: [["finished", "끝낸 일"], ["learned", "배운 점"], ["blocked", "막힌 일"]],
  case: [["problem", "문제"], ["actions", "내가 한 일"], ["result", "결과"]]
};
var mrCanAi = () => Boolean(mrRefl?.ai) && aiOn() && planAllows("ai");
function reflectHomeCard() {
  if (state.screen === "home" && !mrRefl) { loadReflections(); return ""; }
  const p = mrRefl?.prompts;
  if (!p || (!p.weekly?.due && !p.cases?.length)) return "";
  const lines = [
    p.weekly.due ? `<li><span>${esc(t("이번 주를 세 줄로 남겨 보세요: 끝낸 일, 배운 점, 막힌 일."))}</span> ${button("주간 회고 쓰기", 'data-reflect="weekly"', "small")}</li>` : "",
    ...p.cases.map((c) => `<li><span>${esc(t("마일스톤 달성"))} · <strong data-raw>${esc(c.title)}</strong> — ${esc(t("내가 해결한 일을 정리해 두세요."))}</span> ${button("사례 정리", `data-reflect="case" data-milestone="${esc(c.milestone_id)}"`, "small")}</li>`)
  ].join("");
  return `<section class="home-card reflect-card"><header><h2>회고</h2><span class="meta">${esc(t("나만 볼 수 있어요"))}</span></header><ul class="reflect-prompts">${lines}</ul></section>`;
}
function mrReflectView() {
  if (!mrRefl) { loadReflections(); return ""; }
  const p = mrRefl.prompts;
  const list = mrRefl.reflections.map((r) => `<li><div><strong data-raw>${esc(r.title || (r.kind === "weekly" ? r.period : ""))}</strong>
      <p class="meta">${esc(t(r.kind === "weekly" ? "주간 회고" : "마일스톤 사례"))} · ${esc(dateLabel(r.kind === "weekly" ? r.period : r.created_at.slice(0, 10)))}${r.source === "ai" ? ` · ${esc(t("AI 초안에서 시작"))}` : ""}</p></div>
      <div class="row">${button("수정", `data-reflect-edit="${esc(r.id)}"`, "small ghost")}${button("삭제", `data-reflect-remove="${esc(r.id)}"`, "small ghost")}</div></li>`).join("");
  const cases = (mrRefl.milestones || []).filter((m) => m.reached && !mrRefl.reflections.some((r) => r.kind === "case" && r.period === m.id));
  return `<section class="panel reflect-panel"><div class="section-title"><h2>회고</h2>${panelActions(p.weekly.written ? "" : button("주간 회고 쓰기", 'data-reflect="weekly"', "small"))}</div>
    <p class="meta">${esc(t("나만 볼 수 있는 회고예요. 내 기록으로 초안을 채우고, 내보내기에 함께 넣을 수 있어요. AI 초안도 내 기록만 쓰고 근거 번호(PR-…)를 달아요."))}</p>
    ${cases.length ? `<ul class="reflect-prompts">${cases.map((m) => `<li><span>${esc(t("마일스톤 달성"))} · <strong data-raw>${esc(m.title)}</strong></span> <span class="row">${button("기록으로 초안", `data-reflect="case" data-milestone="${esc(m.id)}"`, "small")}${mrCanAi() ? button("AI 초안", `data-reflect="case" data-milestone="${esc(m.id)}" data-ai="1"`, "small primary") : ""}</span></li>`).join("")}</ul>` : ""}
    ${list ? `<ul class="reflect-list">${list}</ul>` : ""}</section>`;
}
function reflectForm(r) {
  const fields = REFLECT_FIELDS[r.kind];
  modal(r.id ? "회고 수정" : r.kind === "weekly" ? "주간 회고" : "마일스톤 사례",
    field("제목", input("title", r.title || "", 'maxlength="200"')) +
    fields.map(([k, label]) => `<label class="wide">${esc(label)}<textarea name="${k}" rows="${k === "learned" ? 2 : 5}" maxlength="4000">${esc(r.body?.[k] || "")}</textarea></label>`).join("") +
    (r.model ? `<p class="meta wide">${esc(t("AI 초안"))} · ${esc(r.model)} — ${esc(t("기록에 없는 내용은 (작성 필요) 자리로 남겨요. 저장 전에 꼭 확인해 주세요."))}</p>` : ""),
    async (values) => {
      await rpc("gs_reflection", { input: { action: "save", id: r.id, version: r.version, kind: r.kind, period: r.period, title: values.title, refs: r.refs || [], source: r.source || "manual",
        body: Object.fromEntries(fields.map(([k]) => [k, values[k] || ""])) } });
      await Promise.all([loadReflections(true), state.screen === "myrecord" ? loadMyRecord(true) : null]);
      flash("회고를 저장했어요.");
      return {};
    }, "저장");
}
async function reflectStart(control) {
  const kind = control.dataset.reflect;
  control.disabled = true;
  const label = control.textContent;
  if (control.dataset.ai) control.textContent = "AI가 쓰는 중…";
  try {
    const draft = await rpc("gs_reflection", { input: { action: "draft", kind, milestone_id: control.dataset.milestone, ai: Boolean(control.dataset.ai) } });
    reflectForm(draft);
  } catch (error) {
    flash(error.message);
  }
  control.disabled = false;
  control.textContent = label;
}
document.addEventListener("click", async (event) => {
  if (!["myrecord", "home"].includes(state.screen)) return;
  const start = event.target.closest("[data-reflect]");
  if (start) return reflectStart(start);
  const edit = event.target.closest("[data-reflect-edit]");
  if (edit) return reflectForm(mrRefl.reflections.find((r) => r.id === edit.dataset.reflectEdit));
  const remove = event.target.closest("[data-reflect-remove]");
  if (remove) {
    if (!confirm("이 회고를 지울까요?")) return;
    try {
      await rpc("gs_reflection", { input: { action: "remove", id: remove.dataset.reflectRemove } });
      await Promise.all([loadReflections(true), loadMyRecord(true)]);
    } catch (error) {
      flash(error.message);
    }
  }
});
