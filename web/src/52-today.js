// V6 오늘 (docs/PRD-v6.md F1, F2): one question, one box, my few tasks.
// The composer sends free text to gs_capture (AI when the plan has it, rules otherwise), shows
// "이렇게 기록할게요", and saves what the person keeps in one go — tasks, evidence and the check-in.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var capture = null;      // { text, ops, model, keep: [bool] } while a preview is open
var captureDraft = "";   // the composer text survives re-renders
var capturing = false;
var kstHour = () => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", hour12: false }).format(new Date())) % 24;
var captureAi = () => Boolean(state.data?.settings?.ai_enabled) && planAllows("ai");

function homeView() {
  const now = today();
  const viewer = state.data.viewer;
  const open = myOpenTasks();
  const daysLeft = (item) => deadline(item.due, now, item.status).days;
  const score = (item) => {
    const days = daysLeft(item);
    if (days !== null && days < 0) return 0;
    if (days !== null && days <= 3) return 1;
    if (["지연", "보류"].includes(item.status) || stalledDays(item)) return 2;
    if (item.status === "진행 중") return 3;
    return 4;
  };
  const todo = [...open].sort((a, b) => score(a) - score(b) || sorters.due(a, b));
  const shown = state.filters.more === "todo" ? todo : todo.slice(0, 7);
  const requests = requestsForMe();
  // V4.4: my tasks whose blockers are all finished and which have not started yet.
  const ready = open.filter((item) => (item.blockedBy || []).length && ["미확정", "확정"].includes(item.status) && (item.blockedBy || []).every((id) => depDone(lookupRecord(id))));
  const hour = kstHour();
  const morning = hour >= 5 && hour < 13;
  const greet = morning ? `좋은 아침이에요, ${viewer.name} 님` : `오늘 어땠어요, ${viewer.name} 님?`;
  const placeholder = morning ? "오늘 뭐 할 거예요? 말하듯 적으면 할 일과 체크인으로 기록돼요." : "오늘 뭐 했어요? 말하듯 적으면 업무 상태와 근거로 기록돼요.";
  const hint = captureAi() ? "AI가 업무·근거·체크인으로 나눠 기록해요 · Ctrl+Enter" : "한 줄에 하나씩 적으면 할 일로 등록돼요 · Ctrl+Enter";
  const date = new Intl.DateTimeFormat(LOCALE, { timeZone: "Asia/Seoul", month: "long", day: "numeric", weekday: "long" }).format(new Date());
  const section = (title, count, body, more = "") => `<section class="today-section"><header><h2>${esc(title)}</h2>${count ? `<span class="meta">${count}</span>` : ""}${more}</header>${body}</section>`;
  const more = todo.length > 7 ? button(state.filters.more === "todo" ? "접기" : `${todo.length - 7}건 더`, `data-home-more="${state.filters.more === "todo" ? "" : "todo"}"`, "small ghost more") : "";
  return offlineBanner() + `<div class="today">
    <p class="today-date">${esc(date)}</p>
    <h1 class="today-greet">${esc(greet)}</h1>
    ${checkinDue()}
    <div class="composer">
      <label class="sr-only" for="captureText">기록할 내용</label>
      <textarea id="captureText" rows="3" maxlength="4000" placeholder="${esc(placeholder)}">${esc(captureDraft)}</textarea>
      <div class="composer-foot"><span class="hint">${esc(hint)}</span>${button(capturing ? "정리하는 중…" : "기록하기", `data-capture="parse" ${capturing ? "disabled" : ""}`, "primary small")}</div>
    </div>
    ${captureBlock()}
    ${isManager() ? teamStrip() : ""}
    ${badgeCelebration()}
    ${ready.length ? section("시작할 수 있어요", ready.length, `<p class="meta">기다리던 일이 끝났어요.</p>` + workList(ready.slice(0, 5), "", { swipe: true })) : ""}
    ${section("내 할 일", todo.length, todo.length ? workList(shown, "", { swipe: true }) : `<p class="empty">맡은 일이 없어요. 위에 적으면 바로 할 일이 돼요.</p>`, more)}
    ${requests.length ? section("확인할 것", requests.length, workList(requests.slice(0, 5), "", { quick: false })) : ""}
    ${suggestionSection()}
    ${reflectHomeCard()}
    <p class="today-foot">동그라미를 누르면 완료돼요 · ${/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl "}K로 어디든 이동해요</p>
  </div>`;
}

// V4.6: inside the team's check-in window (weekdays, KST) and not checked in yet → one line above the box.
function checkinDue() {
  const slots = checkinState();
  if (!slots) return "";
  const weekday = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", weekday: "short" }).format(new Date());
  if (["Sat", "Sun"].includes(weekday)) return "";
  const now = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()).replace(/^24/, "00");
  const settings = state.scrumData?.settings || {};
  const slot = slots.find((s) => {
    const start = String(settings[s.phase + "_start"] || "").slice(0, 5);
    const end = String(settings[s.phase + "_end"] || "").slice(0, 5);
    return start && end && now >= start && now < end;
  });
  if (!slot || slot.row?.status === "submitted") return "";
  const end = String(settings[slot.phase + "_end"]).slice(0, 5);
  const text = slot.phase === "morning" ? `오전 체크인 시간이에요 · ${end}까지 · 오늘 할 일을 아래에 적으면 체크인으로 남아요` : `오후 체크인 시간이에요 · ${end}까지 · 오늘 한 일을 아래에 적으면 체크인으로 남아요`;
  return `<p class="checkin-due" role="status"><span aria-hidden="true">●</span> ${esc(text)}</p>`;
}

// Managers: four numbers instead of the old Pulse page (each opens the place to act).
function teamStrip() {
  const tasks = (state.project?.tasks || []).filter((item) => openTask(item));
  const overdue = tasks.filter((item) => overdueTask(item)).length;
  const stalled = tasks.filter((item) => stalledDays(item) > 0).length;
  const waiting = decisionsWaiting().length;
  const cell = (n, label, go, tone = "") => `<a href="#${go}" data-go="${go}"><b class="${n ? tone : ""}">${n}</b>${esc(label)}</a>`;
  return `<nav class="today-strip" aria-label="팀 현황">${cell(tasks.length, "열린 업무", "pulse")}${cell(overdue, "마감 지남", "pulse", "bad")}${cell(stalled, "24시간 멈춤", "pulse", "warn")}${cell(waiting, "확정 대기", "approvals", "warn")}</nav>`;
}

// ── preview ──
function opLine(op) {
  const who = op.person && op.person !== state.data.viewer.id ? groupName(state.data.people, op.person, "") : "";
  const tag = (text) => text ? `<span class="op-tag">${esc(text)}</span>` : "";
  if (op.op === "update") {
    const c = op.changes || {};
    const what = c.status ? `→ ${c.status}` : c.due ? `→ 마감 ${dateLabel(c.due)}` : "→ 메모 추가";
    return `<span class="op-text"><b data-raw>${esc(op.title)}</b> ${esc(what)}</span>${tag(c.evidence ? "근거: " + c.evidence.slice(0, 28) + (c.evidence.length > 28 ? "…" : "") : "")}`;
  }
  if (op.op === "create") {
    const kind = op.kind === task ? (op.status === "완료" ? "완료로 기록" : "새 할 일") : op.kind === "미해결 이슈" ? "새 이슈" : op.kind;
    const extra = [op.due ? "마감 " + dateLabel(op.due) : "", who].filter(Boolean).join(" · ");
    return `<span class="op-text"><b data-raw>${esc(op.title)}</b>${extra ? ` <span class="meta">${esc(extra)}</span>` : ""}</span>${tag(op.evidence ? "근거 포함" : "")}${tag(kind)}`;
  }
  return `<span class="op-text">${esc(op.phase === "morning" ? "오전 체크인으로도 남겨요" : "오후 체크인으로도 남겨요")}</span>`;
}
var ringFor = (op) => {
  const status = op.op === "update" ? op.changes?.status || op.from : op.op === "create" ? op.status : "";
  return op.op === "checkin" ? `<span class="ring s-draft"></span>` : `<span class="ring s-${ringTones[status] ?? ""}"></span>`;
};
function captureBlock() {
  if (!capture) return "";
  const kept = capture.keep.filter(Boolean).length;
  const items = capture.ops.map((op, i) => `<li class="${capture.keep[i] ? "" : "off"}"><input type="checkbox" data-op="${i}" ${capture.keep[i] ? "checked" : ""} aria-label="이 항목 저장">${ringFor(op)}${opLine(op)}</li>`).join("");
  const source = capture.model === "rule" ? "규칙으로 정리" : "AI · " + capture.model.replace(/^.*· /, "");
  return `<section class="capture" aria-live="polite"><p class="capture-title">✦ 이렇게 기록할게요<small>${esc(source)}</small></p>
    ${capture.ops.length ? `<ul>${items}</ul>` : `<p class="meta">기록할 내용을 찾지 못했어요. 조금 더 자세히 적어 주세요.</p>`}
    <div class="row">${capture.ops.length ? button(kept ? `${kept}건 저장` : "저장할 항목을 골라 주세요", `data-capture="save" ${kept && !capturing ? "" : "disabled"}`, "primary small") : ""}${button("고치기", 'data-capture="cancel"', "ghost small")}</div></section>`;
}

async function parseCapture() {
  const text = ($("captureText")?.value || captureDraft).trim();
  if (!text || capturing) return;
  captureDraft = text;
  capturing = true;
  render();
  try {
    const out = await rpc("gs_capture", { input: { action: "parse", text, ai: captureAi() } });
    capture = { text, ops: out.ops || [], model: out.model || "rule", keep: (out.ops || []).map(() => true) };
  } catch (error) {
    flash(error.message);
  } finally {
    capturing = false;
    render();
  }
}
async function saveCapture() {
  if (!capture || capturing) return;
  const ops = capture.ops.filter((_, i) => capture.keep[i]);
  if (!ops.length) return;
  capturing = true;
  render();
  try {
    const out = await rpc("gs_capture", { input: { action: "apply", ops, text: capture.text } });
    const n = (out.saved || []).length;
    flash(n ? `${n}건 기록했어요.` + (out.checkin ? " 체크인도 남겼어요." : "") : out.checkin ? "체크인을 남겼어요." : "기록했어요.");
    capture = null;
    captureDraft = "";
    capturing = false;
    await refresh(false, true);
  } catch (error) {
    capturing = false;
    flash(error.message);
    render();
  }
}

document.addEventListener("input", (event) => {
  if (event.target.id === "captureText") captureDraft = event.target.value;
});
document.addEventListener("keydown", (event) => {
  if (event.target.id === "captureText" && event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
    event.preventDefault();
    parseCapture();
  }
});
document.addEventListener("change", (event) => {
  const box = event.target.closest?.("[data-op]");
  if (!box || !capture) return;
  capture.keep[Number(box.dataset.op)] = box.checked;
  render();
});
document.addEventListener("click", (event) => {
  const act = event.target.closest("[data-capture]")?.dataset.capture;
  if (!act || state.offline) return;
  if (act === "parse") parseCapture();
  if (act === "save") saveCapture();
  if (act === "cancel") { capture = null; render(); setTimeout(() => $("captureText")?.focus(), 0); }
});
