// V3 · 관리자 모드 정리 (docs/PRD-v3.md F4): 펄스 대시보드, 결정 승인함, 목표.
// Computed from the full snapshots the admin screens already load (no extra RPC).
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

Object.assign(iconPaths, {
  pulse: "M2 10h4l2-5 4 10 2-5h4",
  approvals: "M4 4h12v12H4z M7 10l2 2 4-4",
  goals: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z M10 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  investor: "M4 16V4h9l3 3v9z M7 9h6M7 12h6 M13 4v3h3",
  kudos: "M10 2.5l2.2 4.6 5 .7-3.6 3.5.9 5L10 14l-4.5 2.3.9-5L2.8 7.8l5-.7z"
});

// ── shared selectors ──
var openTask = (item) => validTask(item) && item.status !== "완료";
var overdueTask = (item, now = today()) => openTask(item) && item.due && item.due < now;
var blockedTask = (item) => openTask(item) && (["지연", "보류"].includes(item.status) || stalledDays(item) > 0);
// Decisions the viewer may confirm: managers all, part leads their parts (PRD-v3 F5).
function decisionsWaiting() {
  return (state.project?.records || []).filter((item) => !item.deletedAt && item.kind === "주요 결정" && item.status === "미확정" && (isManager() || leadsPart(item.part)))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
var approvalsCount = () => decisionsWaiting().length + (isManager() ? finance.pendingApprovals().length : 0);
var ageDays = (iso) => Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 864e5));

// Narrow-card list: title on its own line, then person · part · why.
var compactList = (items, detail) => `<ul class="compact-list">${items.map((t) => `<li><button type="button" class="work-title" data-view-source="${esc(t.id)}">${esc(t.title)}</button><span class="meta">${esc([groupName(state.data.people, t.person, "담당 미지정"), t.part ? groupName(state.data.parts, t.part, "") : "", detail ? detail(t) : ""].filter(Boolean).join(" · "))}</span></li>`).join("")}</ul>`;

// ── 펄스 ──
// "이번 주 핵심 변화 3가지": rule-based ranking of this week's changes (AI version later).
function keyChanges(tasks, records, now) {
  const week = monday(now);
  const inWeek = (iso) => iso && seoulDate(iso) >= week;
  const lastWeek = (iso) => iso && seoulDate(iso) >= shift(week, -7) && seoulDate(iso) < week;
  const changes = [];
  const done = tasks.filter((t) => t.status === "완료" && inWeek(t.updatedAt));
  const doneBefore = tasks.filter((t) => t.status === "완료" && lastWeek(t.updatedAt)).length;
  if (done.length) changes.push({ weight: done.length + 1, tone: "good", text: `태스크 ${done.length}건 완료${doneBefore ? ` (지난주 ${doneBefore}건)` : ""}`, items: done });
  const confirmed = records.filter((r) => r.kind === "주요 결정" && r.status === "확정" && inWeek(r.updatedAt));
  if (confirmed.length) changes.push({ weight: confirmed.length * 3, tone: "good", text: `결정 ${confirmed.length}건 확정 · ${confirmed.slice(0, 2).map((r) => `'${r.title}'`).join(", ")}`, items: confirmed });
  const issues = records.filter((r) => r.kind === "미해결 이슈" && inWeek(r.createdAt));
  if (issues.length) changes.push({ weight: issues.length * 2, tone: "late", text: `새 이슈 ${issues.length}건 · ${issues.slice(0, 2).map((r) => `'${r.title}'`).join(", ")}`, items: issues });
  const late = tasks.filter((t) => overdueTask(t, now));
  if (late.length) changes.push({ weight: late.length * 2, tone: "late", text: `기한 지난 태스크 ${late.length}건`, items: late });
  const ms = nextMilestone(state.project?.milestones || [], now);
  if (ms && ms.due_on >= now && ms.due_on <= shift(now, 14)) {
    const p = progress(tasks.filter((t) => t.milestoneId === ms.id));
    changes.push({ weight: 5, tone: "active", text: `'${ms.title}' 마감 ${dateLabel(ms.due_on)}${p.percent !== null ? ` · 진행률 ${p.percent}%` : ""}`, items: [] });
  }
  return changes.sort((a, b) => b.weight - a.weight).slice(0, 3);
}
function loadByPerson(tasks, now) {
  return state.data.people.filter((p) => p.active).map((person) => {
    const mine = tasks.filter((t) => openTask(t) && assigned(t, person.id));
    return {
      person,
      open: mine.length,
      progress: mine.filter((t) => t.status === "진행 중").length,
      overdue: mine.filter((t) => overdueTask(t, now)).length,
      stalled: mine.filter((t) => stalledDays(t) > 0).length
    };
  }).sort((a, b) => b.open - a.open || b.overdue - a.overdue);
}
function pulseView() {
  if (!state.project) return hero("펄스", "팀 전체 상태와 병목을 한눈에 봐요.") + (state.projectError ? empty(state.projectError) : loader("프로젝트 기록을 불러오는 중이에요."));
  const now = today();
  const tasks = state.project.tasks.filter((t) => !t.deletedAt);
  const records = state.project.records.filter((r) => !r.deletedAt);
  const total = progress(tasks);
  const stalled = tasks.filter((t) => openTask(t) && stalledDays(t) > 0).sort((a, b) => stalledDays(b) - stalledDays(a));
  const overdue = tasks.filter((t) => overdueTask(t, now)).sort((a, b) => a.due.localeCompare(b.due));
  const blocked = tasks.filter((t) => openTask(t) && ["지연", "보류"].includes(t.status));
  const waiting = decisionsWaiting();
  const stat = (label, value, tone, note, attrs = "") => `<div class="pulse-stat ${tone}" ${attrs}><span class="stat-label">${esc(label)}</span><strong>${esc(String(value))}</strong><small>${esc(note)}</small></div>`;
  const stats = `<div class="pulse-stats">
    ${stat("전체 진행률", total.percent === null ? "—" : total.percent + "%", "active", `태스크 ${total.done}/${total.total} 완료`)}
    ${stat("진행 중", tasks.filter((t) => t.status === "진행 중").length, "active", `이 중 정체 ${stalled.length}건`)}
    ${stat("기한 지남", overdue.length, overdue.length ? "late" : "", "마감일이 지난 열린 태스크")}
    ${stat("승인 대기", approvalsCount(), approvalsCount() ? "wait" : "", `결정 ${waiting.length}건${isManager() && finance.ready() ? ` · 지출 ${finance.pendingApprovals().length}건` : ""}`)}
  </div>`;
  const changes = keyChanges(tasks, records, now);
  const changeList = changes.length ? `<ol class="pulse-changes">${changes.map((c) => `<li class="${c.tone}">${esc(c.text)}</li>`).join("")}</ol>` : empty("이번 주에 눈에 띄는 변화가 아직 없어요.");
  const block = (title, list, why, detail) => `<section class="home-card"><header><h2>${esc(title)}</h2><span class="meta">${list.length}건</span></header>${list.length ? `<p class="meta">${esc(why)}</p>` + compactList(list.slice(0, 5), detail) + (list.length > 5 ? `<p class="meta">외 ${list.length - 5}건</p>` : "") : '<p class="meta">없어요.</p>'}</section>`;
  const loads = loadByPerson(tasks, now);
  const max = Math.max(1, ...loads.map((l) => l.open));
  const loadRows = loads.map((l) => `<tr><th scope="row">${esc(l.person.name)}</th><td><span class="load-bar" style="--w:${Math.round(100 * l.open / max)}%"><b>${l.open}</b></span></td><td>${l.progress}</td><td class="${l.overdue ? "late-text" : ""}">${l.overdue}</td><td class="${l.stalled ? "late-text" : ""}">${l.stalled}</td></tr>`).join("");
  return hero("펄스", "팀 전체 진행률, 이번 주 핵심 변화, 병목과 사람별 부하를 한 화면에서 봐요.", false, "오늘 " + dateLabel(now)) +
    (hasModule("runway") && finance.ready() ? runwayCard(finance.snapshot()) : "") + stats +
    pulseChangesCard(changeList) + recognitionPulse() +
    (waiting.length ? `<section class="home-card"><header><h2>확정 대기 결정</h2><span class="meta">${waiting.length}건</span></header>${workList(waiting.slice(0, 3), "", { quick: false })}${button("승인함 열기", 'data-go="approvals"', "small primary")}</section>` : "") +
    `<div class="pulse-grid">${block("24시간 정체", stalled, "진행 중으로 바꾼 뒤 하루 넘게 변화가 없어요.", (t) => `${stalledDays(t)}일째`)}${block("기한 지남", overdue, "마감일이 지났는데 끝나지 않았어요.", (t) => `마감 ${dateLabel(t.due).slice(5)}`)}${block("지연·보류", blocked, "담당자가 지연 또는 보류로 표시했어요.", (t) => t.status)}</div>` +
    `<section class="home-card"><header><h2>사람별 부하</h2><span class="meta">열린 태스크 기준</span></header><div class="table-wrap"><table class="load-table"><thead><tr><th>팀원</th><th>열린 업무</th><th>진행 중</th><th>기한 지남</th><th>정체</th></tr></thead><tbody>${loadRows}</tbody></table></div></section>`;
}

// 이번 주 핵심 변화: rule-based by default; a manager can ask AI for a summary that cites records
// (gs_ai_assist pulse_changes). The AI result is kept for today in memory only.
function pulseChangesCard(ruleList) {
  const ai = state.pulseAi?.day === today() ? state.pulseAi : null;
  const showAi = ai && !state.pulseRules;
  const askButton = aiOn() && isManager() ? button(ai ? "다시 요약" : "AI로 요약", 'data-pulse-ai="1"', "small ghost") : "";
  const toggle = ai ? button(showAi ? "규칙 기반 보기" : "AI 요약 보기", 'data-pulse-toggle="1"', "small ghost") : "";
  const cite = (id) => {
    const item = lookupRecord(id);
    return item ? button(item.title, `data-view-source="${esc(id)}"`, "small ghost sugg-evidence") : "";
  };
  const aiList = showAi ? `<ol class="pulse-changes">${ai.changes.map((c) => `<li class="${esc(c.tone)}">${esc(c.text)}<div class="sugg-foot"><span class="meta">근거</span>${c.ids.map(cite).join("")}</div></li>`).join("")}</ol>
    <p class="meta">기록만 근거로 만든 요약이에요. 저장되지 않아요.</p>` : "";
  return `<section class="home-card"><header><h2>이번 주 핵심 변화</h2><span class="meta">${showAi ? esc(modelName(ai.model)) : "규칙 기반"}</span></header>${showAi ? aiList : ruleList}
    ${askButton || toggle ? `<div class="sugg-actions">${askButton}${toggle}</div>` : ""}</section>`;
}
async function askPulseAi(control) {
  if (saving) return;
  saving = control.disabled = true;
  control.textContent = "요약하는 중…";
  try {
    const result = await rpc("gs_ai_assist", { input: { action: "pulse_changes" } });
    state.pulseAi = { day: today(), ...result };
    state.pulseRules = false;
  } catch (error) {
    flash(error.message);
  } finally {
    saving = false;
    render();
  }
}

// ── 승인함 ──
function approvalsView() {
  if (!state.project) return hero("승인함", "확정을 기다리는 결정과 승인 요청이에요.") + (state.projectError ? empty(state.projectError) : loader("기록을 불러오는 중이에요."));
  const waiting = decisionsWaiting();
  const evidenceOf = (item) => [item.evidence, item.link ? "링크 있음" : "", item.source ? "근거 기록: " + (find(state.data.refs, item.source)?.title || "연결됨") : ""].filter(Boolean).join(" · ");
  const decisionRow = (item) => `<li class="approval-row"><div class="approval-main"><button type="button" class="work-title" data-view-source="${esc(item.id)}">${esc(item.title)}</button>
      <span class="meta">${esc([groupName(state.data.parts, item.part, "파트 미지정"), `${nameOf(item.createdBy)} 제안`, `${ageDays(item.createdAt)}일째 대기`, item.dri ? "DRI " + nameOf(item.dri) : ""].filter(Boolean).join(" · "))}</span>
      ${item.note ? `<p class="approval-note">${esc(item.note.slice(0, 240))}${item.note.length > 240 ? "…" : ""}</p>` : ""}
      <span class="meta">근거 ${esc(evidenceOf(item) || "없음")}</span></div>
    <div class="approval-actions">${button("확정", `data-decide="${esc(item.id)}" data-to="확정"`, "small primary")}${button("반려", `data-decide="${esc(item.id)}" data-to="반려"`, "small ghost")}</div></li>`;
  const decisions = `<section class="home-card"><header><h2>결정 확정 대기</h2><span class="meta">${waiting.length}건</span></header>${isManager() ? "" : `<p class="meta">내가 리드인 파트(${esc((state.data.viewer.lead_parts || []).map((id) => groupName(state.data.parts, id, "")).join(", "))})의 결정이에요.</p>`}
    ${waiting.length ? `<ul class="approval-list">${waiting.map(decisionRow).join("")}</ul>` : '<p class="meta">확정을 기다리는 결정이 없어요.</p>'}</section>`;
  let money = "";
  if (isManager()) {
    const ready = finance.ready();
    const pending = finance.pendingApprovals();
    const row = (p) => `<li class="approval-row"><div class="approval-main"><button type="button" class="work-title" data-finance="detail" data-fid="${esc(p.id)}">${esc(p.title)}</button>
        <span class="meta">${esc([`${Number(p.actual ?? p.estimate).toLocaleString("ko-KR")}원`, nameOf(p.applicant), p.status === "on_hold" ? "보류 중" : "승인 대기"].filter(Boolean).join(" · "))}</span>${p.purpose ? `<p class="approval-note">${esc(p.purpose.slice(0, 200))}</p>` : ""}</div>
      <div class="approval-actions">${button("승인", `data-finance="transition:approve" data-fid="${esc(p.id)}"`, "small primary")}${button("반려", `data-finance="transition:reject" data-fid="${esc(p.id)}"`, "small ghost")}</div></li>`;
    money = finance.canApprove() || !ready ? `<section class="home-card"><header><h2>지출 승인 요청</h2><span class="meta">${ready ? pending.length + "건" : ""}</span></header>${!ready ? '<p class="meta">회계 기록을 불러오는 중이에요.</p>' : pending.length ? `<ul class="approval-list">${pending.map(row).join("")}</ul>` : '<p class="meta">승인을 기다리는 지출 신청이 없어요.</p>'}</section>` : "";
  }
  const signups = isManager() ? `<div class="signups">${workspaceTools.signupView()}</div>` : "";
  return hero("승인함", "확정을 기다리는 결정과 승인 요청을 모았어요. 근거를 보고 바로 확정하거나 반려해요.", false, "오늘 " + dateLabel(today())) + decisions + money + signups;
}
// One-click confirm (asks for evidence only when the policy needs it) / reject with a reason.
function decide(id, to) {
  const item = lookupRecord(id);
  if (!item || saving) return;
  if (to === "반려") return modal("결정 반려", `<p class="wide"><strong>${esc(item.title)}</strong></p><p class="meta wide">결정을 보류 상태로 돌리고 사유를 내용에 남겨요. 제안자가 고쳐서 다시 올릴 수 있어요.</p>` + field("반려 사유 *", area("reason", "", 1e3).replace("<textarea ", "<textarea required "), true),
    (values) => api("/api/records", { ...item, status: "보류", note: [item.note, `[반려 · ${state.data.viewer.name} · ${today()}] ${values.reason}`].filter(Boolean).join("\n\n") }), "반려");
  const next = { ...item, status: "확정" };
  if (needsEvidence(next, evidencePolicy()) && !item.source && !item.link && !item.evidence) {
    return modal("결정 확정 · 근거 남기기", `<p class="wide"><strong>${esc(item.title)}</strong></p><p class="meta wide">확정하려면 근거가 필요해요. 회의·논의 내용을 짧게 남겨 주세요.</p>` + field("근거 메모 *", input("evidence", "", 'required maxlength="500"'), true) + field("관련 자료 링크", input("link", "", 'type="url" maxlength="1000" placeholder="https://"'), true),
      (values) => api("/api/records", { ...next, evidence: values.evidence, link: values.link || "" }), "확정");
  }
  saving = true;
  api("/api/records", next).then(() => {
    flash(`'${item.title}' 결정을 확정했어요.`);
    return refresh(false, true);
  }).catch((error) => modal("확정하지 못했어요", `<p class="wide">${esc(error.message)}</p>`)).finally(() => {
    saving = false;
  });
}

// ── 목표 ──
function goalsView() {
  if (!state.project) return hero("목표", "마일스톤과 진행률이에요.") + (state.projectError ? empty(state.projectError) : loader("프로젝트 기록을 불러오는 중이에요."));
  const tasks = state.project.tasks.filter((t) => !t.deletedAt);
  const now = today();
  const rows = state.project.milestones.map((m) => {
    const p = progress(tasks.filter((t) => t.milestoneId === m.id));
    const outcome = { pending: m.due_on < now ? badge("기한 지남", "late") : badge("진행 중", "active"), met: badge("달성", "good"), not_met: badge("미달성", "late") }[m.outcome];
    return `<tr><th scope="row">${m.round_no}차 · ${esc(m.title)}</th><td>${esc(dateLabel(m.due_on))}</td><td>${outcome}</td><td><span class="load-bar" style="--w:${p.percent ?? 0}%"><b>${p.percent === null ? "—" : p.percent + "%"}</b></span></td><td>${p.done}/${p.total}</td></tr>`;
  }).join("");
  const unassigned = tasks.filter((t) => openTask(t) && !t.milestoneId).length;
  return hero("목표", goalsOn() ? "마일스톤과 파트 목표의 진행률을 봐요." : "마일스톤별 진행률과 다음 주 우선순위를 봐요.", false, "프로젝트 전체") + projectUI.summary() +
    `<section class="home-card"><header><h2>마일스톤별 진행률</h2><span class="meta">마일스톤 미지정 열린 태스크 ${unassigned}건</span></header>${rows ? `<div class="table-wrap"><table class="load-table"><thead><tr><th>마일스톤</th><th>마감</th><th>상태</th><th>진행률</th><th>완료</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p class="meta">등록된 마일스톤이 없어요.</p>'}</section>` +
    squadGoalsSection(tasks) +
    `<div class="row">${button(priorityKind + " 보기", 'data-go="priorities"', "small")}</div>`;
}

document.addEventListener("click", (event) => {
  const ask = event.target.closest("[data-pulse-ai]");
  if (ask) return askPulseAi(ask);
  if (event.target.closest("[data-pulse-toggle]")) {
    state.pulseRules = !state.pulseRules;
    return render();
  }
  const control = event.target.closest("[data-decide]");
  if (!control) return;
  decide(control.dataset.decide, control.dataset.to);
});
