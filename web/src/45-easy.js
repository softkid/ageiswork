// Lower the cost of writing things down (docs/PRD-v4.md F1–F3):
//   - AI setup coach in the setup wizard (suggest → pick → edit, or type everything yourself)
//   - smart quick add: "@민수 #디자인 금요일까지 시안 만들기" fills assignee / part / due date
//   - voice input on every text area (and the quick-add title) where the browser supports it

// ── F1. AI setup coach ──
var coachPlan = null;
function setupCoachCard() {
  if (!state.data?.settings?.ai_enabled) return "";
  return `<section class="panel setup-step setup-coach" aria-labelledby="coachTitle"><div class="section-title"><h2 id="coachTitle"><span class="step-no" aria-hidden="true">AI</span>AI 설정 도우미 · 선택</h2></div>
    <p class="meta">무엇을 만드는지 한두 문장만 적으면 팀 유형·이름·파트·마일스톤·첫 태스크를 추천해요. 마음에 드는 것만 골라 적용하고, 아래 칸에서 얼마든지 고칠 수 있어요. 건너뛰고 직접 입력해도 돼요.</p>
    <label class="wide">어떤 프로젝트인가요?<textarea id="coachIdea" rows="3" maxlength="1000" placeholder="예: 대학생끼리 중고 전공 교재를 사고파는 앱이에요. 3월 개강 전에 베타를 내고 싶어요."></textarea></label>
    <div class="fields">${field("목표 마감일 · 선택", `<input id="coachDeadline" type="date" min="${today()}">`)}${field("팀 규모 · 선택", '<input id="coachSize" type="number" min="1" max="500" placeholder="예: 5">')}</div>
    <div class="row">${button("AI 추천 받기", 'data-coach="ask"', "primary")}${button("직접 입력할게요", 'data-coach="skip"', "ghost")}</div>
    <p class="meta">적은 설명은 추천을 만드는 데만 AI(KRAFTON Raon 또는 Workers AI)로 보내져요.</p>
    <div id="coachResult" aria-live="polite"></div></section>`;
}
var coachCheck = (name, value, label, extra = "") => `<label class="coach-pick"><input type="checkbox" name="${name}" value="${esc(value)}" checked> <span>${label}</span>${extra}</label>`;
function renderCoach() {
  const box = $("coachResult");
  if (!box || !coachPlan) return;
  const p = coachPlan;
  const preset = presets[p.preset];
  const chips = (list, target) => list.map((name) => button(name, `data-coach-fill="${target}" data-value="${esc(name)}"`, "small ghost")).join("");
  box.innerHTML = `<div class="coach-result">
    ${p.tips.length ? `<div class="coach-tips"><h3>PM을 위한 조언</h3><ul>${p.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}
    <div class="coach-group"><h3>팀 유형</h3><label class="coach-pick"><input type="checkbox" name="coach_preset" checked> <span><strong>${esc(preset.name)}</strong>${p.preset_reason ? ` · ${esc(p.preset_reason)}` : ""}</span></label></div>
    ${p.titles.length ? `<div class="coach-group"><h3>프로젝트 이름 <small class="meta">누르면 채워져요</small></h3><div class="row">${chips(p.titles, "title")}</div></div>` : ""}
    ${p.team_names.length ? `<div class="coach-group"><h3>팀 이름</h3><div class="row">${chips(p.team_names, "brand")}</div></div>` : ""}
    <div class="coach-group"><h3>${esc(preset.part)}</h3><div class="coach-list">${p.parts.map((name) => coachCheck("coach_part", name, esc(name))).join("")}</div></div>
    ${p.milestones.length ? `<div class="coach-group"><h3>마일스톤</h3><div class="coach-list">${p.milestones.map((m, i) => coachCheck("coach_ms", i, `${esc(m.title)} <span class="meta">${esc(dateLabel(m.due_on))}</span>`)).join("")}</div></div>` : ""}
    ${p.first_tasks.length ? `<div class="coach-group"><h3>첫 태스크 <small class="meta">설정을 마치면 내 업무로 등록돼요 · 고쳐 써도 돼요</small></h3><div class="coach-list">${p.first_tasks.map((t, i) => `<div class="coach-task"><input type="checkbox" name="coach_task" value="${i}" checked aria-label="등록"><input class="coach-task-title" data-coach-task="${i}" maxlength="160" value="${esc(t.title)}" aria-label="태스크 제목">${t.part ? `<span class="chip draft">${esc(t.part)}</span>` : ""}</div>`).join("")}</div></div>` : ""}
    <div class="row">${button("선택한 항목 적용", 'data-coach="apply"', "primary")}${button("다시 추천", 'data-coach="ask"', "ghost")}</div>
    <p class="meta">${esc(p.model || "")}</p></div>`;
}
function applyCoach() {
  const box = $("coachResult");
  const form = $("setupForm");
  if (!box || !form || !coachPlan) return;
  const p = coachPlan;
  const picked = (name) => [...box.querySelectorAll(`input[name=${name}]:checked`)].map((el) => el.value);
  if (box.querySelector("input[name=coach_preset]")?.checked) {
    const radio = form.querySelector(`input[name=preset][value=${p.preset}]`);
    if (radio) radio.checked = true;
    choosePreset(p.preset);
  }
  if (!form.elements.title.value.trim() && p.titles[0]) form.elements.title.value = p.titles[0];
  if (!form.elements.brand.value.trim() && p.team_names[0]) form.elements.brand.value = p.team_names[0];
  const parts = picked("coach_part");
  if (parts.length) $("setupParts").value = parts.join("\n");
  const ms = picked("coach_ms").map((i) => p.milestones[i]).filter(Boolean);
  if (ms.length) {
    $("setupMilestones").innerHTML = ms.map((m) => setupMilestoneRow(m.title, m.due_on)).join("");
    form.querySelector(".setup-more")?.setAttribute("open", "");
  }
  flash("추천을 적용했어요. 아래에서 고친 뒤 설정을 마치면 돼요.");
  form.querySelector("input[name=title]")?.scrollIntoView({ block: "center", behavior: "smooth" });
}
// Checked first tasks (with any edits), read before the setup form is replaced.
function coachTasks() {
  const box = $("coachResult");
  if (!box || !coachPlan) return [];
  return [...box.querySelectorAll("input[name=coach_task]:checked")].map((el) => {
    const t = coachPlan.first_tasks[el.value];
    const title = box.querySelector(`[data-coach-task="${el.value}"]`)?.value.trim();
    return title ? { title, part: t?.part || "" } : null;
  }).filter(Boolean);
}
async function askCoach(control) {
  const idea = $("coachIdea").value.trim();
  if (idea.length < 4) {
    $("coachIdea").focus();
    return flash("어떤 프로젝트인지 한두 문장으로 적어 주세요.");
  }
  control.disabled = true;
  $("coachResult").innerHTML = '<p class="meta">AI가 추천을 만들고 있어요. 10~20초쯤 걸려요.</p>';
  try {
    coachPlan = await rpc("gs_ai_assist", { input: { action: "setup_plan", idea, deadline: $("coachDeadline").value, team_size: Number($("coachSize").value) || 0 } });
    renderCoach();
  } catch (error) {
    $("coachResult").innerHTML = `<p class="error">${esc(error.message)} 아래 칸에 직접 입력해도 돼요.</p>`;
  } finally {
    control.disabled = false;
  }
}
document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-coach], [data-coach-fill]");
  if (!control) return;
  const form = $("setupForm");
  if (control.dataset.coachFill) {
    form.elements[control.dataset.coachFill].value = control.dataset.value;
    for (const chip of control.parentElement.querySelectorAll("[data-coach-fill]")) chip.setAttribute("aria-pressed", String(chip === control));
    return;
  }
  const act = control.dataset.coach;
  if (act === "ask") return askCoach(control);
  if (act === "apply") return applyCoach();
  if (act === "skip") {
    control.closest(".setup-coach")?.remove();
    form?.querySelector("input[name=title]")?.focus();
  }
});

// ── F2. Smart quick add ──
var WEEKDAYS = "월화수목금토일";
var quickDate = (offset) => {
  const d = new Date(`${today()}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
};
var weekdayOf = (date) => (new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7;
// Text → { title, person, part, due, hints } using the team's people / parts. Tokens that were
// understood are removed from the title; anything else stays as typed.
function parseQuick(text, { people = [], parts = [] } = {}) {
  let title = ` ${String(text || "")} `;
  const out = {};
  const hints = [];
  const take = (re, fn) => {
    title = title.replace(re, (...m) => {
      const keep = fn(...m);
      return keep === false ? m[0] : " ";
    });
  };
  const byPrefix = (list, token) => {
    const t = token.toLocaleLowerCase();
    return list.find((x) => String(x.name || "").toLocaleLowerCase() === t) || list.find((x) => String(x.name || "").toLocaleLowerCase().startsWith(t));
  };
  take(/\s@([^\s@#]+)/u, (_, token) => {
    const person = byPrefix(people, token);
    if (!person) return false;
    out.person = person.id;
    hints.push(`담당 ${person.name}`);
  });
  take(/\s#([^\s@#]+)/u, (_, token) => {
    const part = byPrefix(parts, token);
    if (!part) return false;
    out.part = part.id;
    hints.push(part.name);
  });
  const setDue = (date) => {
    out.due = date;
    hints.push(`마감 ${dateLabel(date)}`);
  };
  const until = "(?:\\s*까지)?";
  const relative = { "오늘": 0, "내일": 1, "모레": 2, "글피": 3 };
  take(new RegExp(`\\s~?(오늘|내일|모레|글피)${until}(?=\\s)`, "u"), (_, w) => setDue(quickDate(relative[w])));
  if (!out.due) take(new RegExp(`\\s~?(이번\\s?주|다음\\s?주|담주)?\\s?([${WEEKDAYS}])요일${until}(?=\\s)|\\s~?(이번\\s?주|다음\\s?주|담주)\\s?([${WEEKDAYS}])${until}(?=\\s)`, "u"), (_, w1, d1, w2, d2) => {
    const which = (w1 || w2 || "").replace(/\s/g, "");
    const day = WEEKDAYS.indexOf(d1 || d2);
    const now = weekdayOf(today());
    let offset = day - now;
    if (which === "다음주" || which === "담주") offset += 7;
    else if (!which && offset < 0) offset += 7;
    setDue(quickDate(offset));
  });
  // English: "today", "by tomorrow", "Fri", "next friday", "due Monday", "in 3 days"
  if (!out.due) take(/\s(?:by |due |on )?(today|tomorrow|tmrw)(?=\s)/i, (_, w) => setDue(quickDate(/^tod/i.test(w) ? 0 : 1)));
  if (!out.due) take(/\s(by |due |on )?(this |next )?(mon|tue|wed|thu|fri|sat|sun)(day|sday|nesday|rsday|urday)?\.?(?=\s)/i, (_, by, which, d, full) => {
    if (!by && !which && !full) return false; // a bare "sun" / "sat" is just a word
    const day = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"].indexOf(d.toLowerCase());
    let offset = day - weekdayOf(today());
    if (/next/i.test(which || "")) offset += 7;
    else if (!which && offset < 0) offset += 7;
    else if (/this/i.test(which || "") && offset < 0) offset += 7;
    setDue(quickDate(offset));
  });
  if (!out.due) take(/\s(?:by |due )?in (\d{1,3}) days?(?=\s)/i, (_, n) => setDue(quickDate(Number(n))));
  // 12/10, 12월 10일 always; 12.10 only with "~" or "까지" (so "v1.2" or "1.2 배포" stay in the title).
  if (!out.due) take(new RegExp(`\\s~?(\\d{1,2})\\s?(?:/|월\\s?)(\\d{1,2})일?${until}(?=\\s)|\\s~(\\d{1,2})\\.(\\d{1,2})(?:\\s*까지)?(?=\\s)|\\s(\\d{1,2})\\.(\\d{1,2})\\s*까지(?=\\s)`, "u"), (_, m1, d1, m2, d2, m3, d3) => {
    const m = m1 || m2 || m3, d = d1 || d2 || d3;
    const month = Number(m), day = Number(d);
    if (month < 1 || month > 12 || day < 1 || day > 31) return false;
    let year = Number(today().slice(0, 4));
    let date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (date < quickDate(-30)) date = `${year + 1}${date.slice(4)}`;
    if (Number.isNaN(Date.parse(date))) return false;
    setDue(date);
  });
  if (!out.due) take(new RegExp(`\\s(\\d{1,3})일\\s?(?:뒤|후)${until}(?=\\s)`, "u"), (_, n) => setDue(quickDate(Number(n))));
  out.title = title.replace(/\s+/g, " ").trim();
  out.hints = hints;
  return out;
}
var quickContext = () => ({ people: (state.data?.people || []).filter((p) => p.active), parts: (state.data?.parts || []).filter((p) => p.active !== false) });
// Called by quickAdd (21-v2.js): parsed tokens win over the selects only when they were typed.
function smartQuick(values) {
  const parsed = parseQuick(values.title, quickContext());
  if (!parsed.hints.length || !parsed.title) return values;
  return { ...values, title: parsed.title, ...parsed.person ? { person: parsed.person } : {}, ...parsed.part ? { part: parsed.part } : {}, ...parsed.due ? { due: parsed.due } : {} };
}
document.addEventListener("input", (event) => {
  if (event.target.id !== "quickTitle") return;
  const parsed = parseQuick(event.target.value, quickContext());
  let hint = document.getElementById("quickParse");
  if (!hint) {
    hint = document.createElement("p");
    hint.id = "quickParse";
    hint.className = "meta quick-parse";
    hint.setAttribute("aria-live", "polite");
    event.target.closest("form")?.after(hint);
  }
  hint.textContent = parsed.hints.length && parsed.title ? `알아들었어요 · ${parsed.hints.join(" · ")} · 제목 "${parsed.title}"` : "";
});

// ── F3. Voice input ──
var Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
var voiceTarget = (el) => el?.matches?.("textarea:not([readonly]):not([disabled]), input[data-voice]");
document.addEventListener("focusin", (event) => {
  const el = event.target;
  if (!Speech || !voiceTarget(el) || el.nextElementSibling?.classList.contains("voice-btn")) return;
  const mic = document.createElement("button");
  mic.type = "button";
  mic.className = "small ghost voice-btn";
  mic.textContent = "🎙 말로 입력";
  mic.setAttribute("aria-label", "말로 입력");
  el.after(mic);
});
var listening = null;
document.addEventListener("click", (event) => {
  const mic = event.target.closest(".voice-btn");
  if (!mic) return;
  const el = mic.previousElementSibling;
  if (listening) {
    listening.stop();
    return;
  }
  const rec = new Speech();
  rec.lang = isEn() ? "en-US" : "ko-KR";
  rec.interimResults = false;
  rec.onresult = (e) => {
    const said = [...e.results].map((r) => r[0].transcript).join(" ").trim();
    if (!said) return;
    el.value = el.value ? `${el.value.replace(/\s+$/, "")}${el.tagName === "TEXTAREA" ? "\n" : " "}${said}` : said;
    el.dispatchEvent(new Event("input", { bubbles: true }));
  };
  rec.onend = () => {
    listening = null;
    mic.textContent = "🎙 말로 입력";
    mic.classList.remove("on");
    el.focus();
  };
  rec.onerror = (e) => flash(e.error === "not-allowed" ? "마이크 권한을 허용해 주세요." : "음성을 알아듣지 못했어요. 다시 시도해 주세요.");
  listening = rec;
  mic.textContent = "■ 듣는 중 · 누르면 멈춤";
  mic.classList.add("on");
  rec.start();
});
