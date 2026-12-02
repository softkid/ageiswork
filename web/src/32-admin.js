// V3.0 F4 / F5 — admin pulse dashboard, decision approvals, lead "내 파트" view (docs/PRD-v3.md).
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

Object.assign(iconPaths, {
  pulse: "M2 10h4l2-5 4 10 2-5h4",
  approvals: "M4 10.5 8 14.5 16 5.5 M3 17h14",
  team: "M6.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z M13.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z M1.5 16v-1a5 5 0 0 1 10 0v1 M11 11a4.5 4.5 0 0 1 7.5 3.5V16"
});

// Team-wide numbers, optionally limited to some parts (a lead's view).
function pulseData(parts) {
  const now = today();
  const inScope = (item) => !parts || parts.includes(item.part);
  const tasks = (state.project?.tasks || []).filter((item) => validTask(item) && inScope(item));
  const open = tasks.filter((item) => item.status !== "완료");
  const records = (state.project?.records || []).filter((item) => !item.deletedAt && inScope(item));
  const weekStart = monday(now);
  const since = (iso) => Boolean(iso) && seoulDate(iso) >= weekStart;
  const overdue = open.filter((item) => isDate(item.due) && item.due < now).sort(sorters.due);
  const stalled = open.filter((item) => stalledDays(item) > 0).sort((a, b) => stalledDays(b) - stalledDays(a));
  const blocked = open.filter((item) => ["지연", "보류"].includes(item.status));
  const unassigned = open.filter((item) => !item.person && !(item.coowners || []).length);
  const waiting = records.filter((item) => item.kind === "주요 결정" && item.status === "미확정");
  const issues = records.filter((item) => item.kind === "미해결 이슈" && !["완료", "취소"].includes(item.status));
  const done = tasks.filter((item) => item.status === "완료" && since(item.updatedAt)).sort(sorters.updated);
  const created = tasks.filter((item) => since(item.createdAt));
  const confirmed = records.filter((item) => item.kind === "주요 결정" && item.status === "확정" && since(item.updatedAt));
  const people = state.data.people.filter((person) => person.active).map((person) => {
    const mine = open.filter((item) => assigned(item, person.id));
    return {
      person,
      open: mine.length,
      overdue: mine.filter((item) => isDate(item.due) && item.due < now).length,
      stalled: mine.filter((item) => stalledDays(item) > 0 || ["지연", "보류"].includes(item.status)).length
    };
  }).filter((row) => row.open).sort((a, b) => b.open - a.open);
  const total = tasks.length;
  const percent = total ? Math.round(100 * tasks.filter((item) => item.status === "완료").length / total) : null;
  return { tasks, open, overdue, stalled, blocked, unassigned, waiting, issues, done, created, confirmed, people, percent, total };
}

// "이번 주 핵심 변화 3가지" — rule-based; the AI weekly brief (F3) appears below when available.
function keyChanges(d) {
  const titles = (list) => list.slice(0, 2).map((item) => `'${item.title}'`).join(", ");
  const rows = [];
  rows.push(d.done.length ? `이번 주 ${d.done.length}건을 끝냈어요 — ${titles(d.done)}${d.done.length > 2 ? " 외" : ""}.` : "이번 주에 완료된 업무가 아직 없어요.");
  const stuck = new Set([...d.overdue, ...d.stalled, ...d.blocked]);
  rows.push(stuck.size ? `막힌 업무가 ${stuck.size}건이에요 (기한 초과 ${d.overdue.length} · 24시간 정체 ${d.stalled.length} · 지연·보류 ${d.blocked.length}).` : "막힌 업무가 없어요. 흐름이 좋아요.");
  rows.push(d.waiting.length ? `확정을 기다리는 결정이 ${d.waiting.length}건이에요${d.confirmed.length ? `, 이번 주 ${d.confirmed.length}건 확정했어요` : ""}.` : d.confirmed.length ? `이번 주 결정 ${d.confirmed.length}건을 확정했어요.` : "확정을 기다리는 결정이 없어요.");
  return rows;
}

function pulseBody(d, { parts } = {}) {
  const stat = (label, value, tone, iconName) => `<div class="stat"><span class="stat-label">${label}</span><strong>${value}</strong><span class="stat-icon ${tone}" aria-hidden="true">${icon(iconName)}</span></div>`;
  const stuckList = (title, list, desc) => list.length ? `<section class="pulse-group"><h3>${esc(title)} <span class="count">${list.length}</span></h3><p class="meta">${esc(desc)}</p>${workList(list.slice(0, 5), "", { quick: false })}${list.length > 5 ? `<p class="meta">외 ${list.length - 5}건</p>` : ""}</section>` : "";
  const bottlenecks = stuckList("기한 초과", d.overdue, "마감이 지난 업무예요.") + stuckList("24시간 이상 정체", d.stalled, "진행 중인데 하루 넘게 바뀐 게 없어요.") + stuckList("지연·보류", d.blocked, "담당자에게 막힌 점을 물어봐 주세요.") + stuckList("담당자 없음", d.unassigned, "누가 맡을지 정해 주세요.");
  const max = Math.max(1, ...d.people.map((row) => row.open));
  const load = d.people.length ? `<ul class="load-list">${d.people.map((row) => `<li><span class="load-name">${esc(row.person.name)}</span><span class="load-bar" aria-hidden="true"><i style="width:${Math.round(100 * row.open / max)}%"></i></span><span class="load-num">${row.open}건${row.overdue ? ` · <b class="late">초과 ${row.overdue}</b>` : ""}${row.stalled ? ` · <b class="wait">막힘 ${row.stalled}</b>` : ""}</span></li>`).join("")}</ul>` : empty("담당 업무가 있는 팀원이 없어요.");
  const brief = suggestionState.items.filter((item) => item.kind === "weekly_brief");
  return `<div class="stats pulse-stats">
      ${stat("진행률", d.percent === null ? "—" : d.percent + "%", "good", "done")}
      ${stat("미완료", d.open.length, "active", "progress")}
      ${stat("기한 초과", d.overdue.length, "late", "late")}
      ${stat("정체·지연", new Set([...d.stalled, ...d.blocked]).size, "wait", "history")}
      ${stat("확정 대기", d.waiting.length, "wait", "approvals")}
    </div>
    <div class="grid pulse-grid">
      ${panel("이번 주 핵심 변화", `<ol class="key-changes">${keyChanges(d).map((row) => `<li>${esc(row)}</li>`).join("")}</ol>${brief.map(suggestionCard).join("")}`)}
      ${panel("사람별 부하", load)}
    </div>
    ${panel("병목", bottlenecks || empty("막힌 곳이 없어요."), d.waiting.length ? button(`확정 대기 ${d.waiting.length}건 보기`, `data-go="${parts ? "team" : "approvals"}"`, "small") : "")}`;
}

function pulseView() {
  queueMicrotask(() => loadSuggestions());
  if (!state.project) return hero("펄스 대시보드", "팀 전체 상태를 불러오는 중이에요.") + empty(state.projectError || "불러오는 중이에요.");
  const d = pulseData();
  return hero("펄스 대시보드", "팀 전체 진행률, 이번 주 변화, 병목과 사람별 부하를 한 화면에서 봐요.", false, "오늘 " + dateLabel(today())) + projectUI.summary() + pulseBody(d);
}

// Decision approvals: managers see all, leads see their parts.
function approvalItems(parts) {
  return (state.project?.records || []).filter((item) => !item.deletedAt && item.kind === "주요 결정" && (!parts || parts.includes(item.part)));
}
function approvalCard(item) {
  const evidence = [item.evidence ? esc(item.evidence) : "", /^https?:\/\//i.test(item.link || "") ? `<a href="${esc(item.link)}" target="_blank" rel="noopener noreferrer">자료 링크</a>` : "", item.source ? button("근거 기록", `data-view-source="${esc(item.source)}"`, "small ghost") : ""].filter(Boolean);
  const editable = canEdit(item);
  return `<article class="approval-card">
    <header><strong>${esc(item.title)}</strong>${badge(item.status, badgeStyles[item.status])}</header>
    <div class="meta">${esc([groupName(state.data.parts, item.part, "파트 미지정"), "제안 " + nameOf(item.createdBy), item.dri ? "DRI " + nameOf(item.dri) : item.person ? "DRI " + nameOf(item.person) : "", relativeTime(item.createdAt)].filter(Boolean).join(" · "))}</div>
    ${item.note ? `<p class="approval-note">${esc(item.note.slice(0, 400))}${item.note.length > 400 ? "…" : ""}</p>` : ""}
    ${evidence.length ? `<div class="row meta">근거 · ${evidence.join(" ")}</div>` : '<p class="meta">근거가 아직 없어요. 확정할 때 근거를 남겨 주세요.</p>'}
    <div class="approval-actions">${editable ? button("확정", `data-quick-status="${esc(item.id)}" data-to="확정"`, "small primary", "done") + button("보류", `data-quick-status="${esc(item.id)}" data-to="보류"`, "small") + button("수정", `data-edit="${esc(item.id)}"`, "small ghost", "edit") : '<span class="meta">이 파트의 결정을 확정할 권한이 없어요.</span>'}</div>
  </article>`;
}
function approvalsBody(parts) {
  const all2 = approvalItems(parts);
  const waiting = all2.filter((item) => item.status === "미확정").sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));
  const held = all2.filter((item) => item.status === "보류");
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  const recent = all2.filter((item) => item.status === "확정" && (item.updatedAt || "") >= weekAgo).sort(sorters.updated);
  return panel(`확정 대기 ${waiting.length}건`, waiting.length ? waiting.map(approvalCard).join("") : empty("확정을 기다리는 결정이 없어요."), add("주요 결정", "", "결정 제안"))
    + (held.length ? panel(`보류 ${held.length}건`, held.map(approvalCard).join("")) : "")
    + (recent.length ? `<details class="panel"><summary>최근 7일 확정 ${recent.length}건</summary>${itemList(recent)}</details>` : "");
}
function approvalsView() {
  return hero("결정 승인함", "확정을 기다리는 주요 결정을 근거와 함께 보고 바로 확정하거나 보류해요. 근거 정책에 따라 확정할 때 근거를 남겨요.") + (state.project ? approvalsBody() : empty(state.projectError || "불러오는 중이에요."));
}

// Lead's "내 파트": the pulse and approvals limited to the parts they lead.
function teamView() {
  const parts = leadParts();
  if (!parts.length) return hero("내 파트", "리드로 지정된 파트가 없어요.") + empty("관리자가 팀·파트 설정에서 리드 파트를 지정하면 여기에서 파트 현황과 확정 대기 결정을 볼 수 있어요.");
  if (!state.project) return hero("내 파트", "불러오는 중이에요.") + empty(state.projectError || "불러오는 중이에요.");
  const names = parts.map((id) => groupName(state.data.parts, id)).join(", ");
  const d = pulseData(parts);
  return `<section class="home-hero"><p class="kicker">리드 · ${esc(names)}</p><h1>내 파트</h1><p class="meta">맡은 파트의 막힌 업무와 확정 대기 결정을 먼저 봐요.</p></section>` + pulseBody(d, { parts }) + approvalsBody(parts);
}
