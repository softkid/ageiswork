// v4 F8b · launch kit (docs/PRD-v4.md F8b). Managers. Toward the final deadline Pulse drafts an
// investor e-mail, a business plan and an IR deck from the records (English first); the team edits
// them and mails investors it knows, one by one, with an opt-out link (or through its own mail app).
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

Object.assign(iconPaths, { launch: "M10 2c3 2 4.5 5 4.5 9l-2 2h-5l-2-2c0-4 1.5-7 4.5-9Z M10 8.5h.01 M7.5 13 5 16l3 .5 M12.5 13l2.5 3-3 .5 M8.5 15.5 10 18l1.5-2.5" });
var launchData = null;
var launchTab = "email";
var launchLang = "en";
var launchPick = new Set();
var LAUNCH_DOCS = [["email", "투자자 메일"], ["plan", "사업계획서"], ["ir", "IR 자료"]];
var LAUNCH_STAGES = { new: "연락 전", contacted: "연락함", meeting: "미팅", passed: "보류·거절", invested: "투자" };
var LAUNCH_SKIP = { opted_out: "수신 거부", recent: "최근에 보냄", not_found: "삭제됨" };

async function loadLaunch(force = false) {
  if (launchData && !launchData.error && !force) return;
  try {
    launchData = await rpc("gs_launch", { input: { action: "list" } });
    const lang = Object.values(launchData.docs).find(Boolean)?.lang;
    if (lang) launchLang = lang;
    else if (!force) launchLang = isEn() ? "en" : launchLang;
  } catch (error) {
    launchData = { error: error.message };
  }
  if (state.screen === "launch") render();
}

// "## heading" / "- item" / text → HTML (same rules as the public share page).
function launchRich(body) {
  let list = false;
  const out = [];
  const close = () => { if (list) { out.push("</ul>"); list = false; } };
  for (const raw of String(body || "").split("\n")) {
    const line = raw.trim();
    if (!line) { close(); continue; }
    if (/^#{1,3}\s+/.test(line)) { close(); out.push(`<h3>${esc(line.replace(/^#{1,3}\s+/, ""))}</h3>`); continue; }
    if (/^[-•*]\s+/.test(line)) { if (!list) { out.push("<ul>"); list = true; } out.push(`<li>${esc(line.replace(/^[-•*]\s+/, ""))}</li>`); continue; }
    close();
    out.push(`<p>${esc(line)}</p>`);
  }
  close();
  return out.join("");
}
var launchPersonal = (s, inv) => String(s || "").replaceAll("{{name}}", inv.name.split(/\s+/)[0] || inv.name).replaceAll("{{firm}}", inv.firm || "");
var launchMailto = (doc, inv) => `mailto:${encodeURIComponent(inv.email)}?subject=${encodeURIComponent(launchPersonal(doc.subject, inv))}&body=${encodeURIComponent(launchPersonal(doc.body, inv))}`;

function launchView() {
  if (!isManager()) return panel("런치 키트", empty("관리자만 투자자 자료와 메일을 다룰 수 있어요."));
  if (!launchData) {
    loadLaunch();
    return `<div class="loading">런치 키트를 불러오는 중이에요.</div>`;
  }
  if (launchData.error) return panel("런치 키트를 불러오지 못했어요", empty(launchData.error));
  const d = launchData;
  const f = d.final;
  const period = f ? `${f.days >= 0 ? `D-${f.days}` : `D+${-f.days}`} · ${dateLabel(f.due_on)}` : "LAUNCH";
  const finalLine = f ? `<p class="launch-final">최종 마감 <strong data-raw>${esc(f.title)}</strong> · ${esc(dateLabel(f.due_on))} · ${f.days >= 0 ? `${f.days}일 남음` : `${-f.days}일 지남`}</p>` : `<p class="launch-final meta">마일스톤을 정하면 마지막 마감에 맞춰 준비 일정을 보여 줘요.</p>`;
  const tabs = `<div class="view-switch launch-tabs" role="group" aria-label="문서">${LAUNCH_DOCS.map(([id, label]) => `<button type="button" class="small" data-launch-tab="${id}" aria-pressed="${launchTab === id}">${esc(label)}</button>`).join("")}</div>`;
  return hero("런치 키트", "마지막 마감에 맞춰 기록·제품 피드백으로 투자자 메일, 사업계획서, IR 자료 초안을 만들어요. 업무 제목과 팀원 이름은 넣지 않아요. 아는 투자자에게 한 명씩 보내요.", false, period) +
    finalLine + tabs + launchDocView(launchTab) + launchInvestorsView();
}

function launchDocView(kind) {
  const d = launchData;
  const doc = d.docs[kind];
  const label = LAUNCH_DOCS.find(([id]) => id === kind)[1];
  const langPick = `<label class="launch-lang">언어 <select data-launch-lang aria-label="초안 언어"><option value="en" ${launchLang === "en" ? "selected" : ""}>English</option><option value="ko" ${launchLang === "ko" ? "selected" : ""}>한국어</option></select></label>`;
  const ai = aiOn() && planAllows("ai");
  if (!doc) {
    const hint = { email: "제품·단계·마일스톤·지표로 짧은 첫 연락 메일을 써요. {{name}} 자리에 받는 분 이름이 들어가요.", plan: "요약·문제·해결책·시장·성과·로드맵·팀·리스크·투자 요청 순서로 쓰고, 기록에 없는 부분은 '작성 필요'로 남겨요.", ir: "표지부터 투자 요청까지 9장짜리 IR 슬라이드를 만들어요. 발표 모드와 PDF 저장도 돼요." }[kind];
    return `<section class="panel launch-doc"><div class="section-title"><h2>${esc(label)}</h2>${langPick}</div><p class="meta">${esc(hint)}</p><div class="row">${button("기록으로 초안 만들기", `data-launch="facts" data-kind="${kind}"`, "small primary")}${ai ? button("AI로 초안 만들기", `data-launch="ai" data-kind="${kind}"`, "small") : ""}</div></section>`;
  }
  const sourceText = { facts: "기록에서 자동 생성", ai: "AI로 다듬음", edited: "직접 수정함" }[doc.source] || "";
  const actions = [
    button("수정", `data-launch="edit" data-kind="${kind}"`, "small primary"),
    button("복사", `data-launch="copy" data-kind="${kind}"`, "small"),
    kind === "ir" ? button("발표 모드", `data-launch="show"`, "small") : "",
    kind !== "email" ? button("PDF로 저장·인쇄", `data-launch="print" data-kind="${kind}"`, "small") : "",
    button("기록으로 다시 만들기", `data-launch="facts" data-kind="${kind}"`, "small ghost"),
    ai ? button("AI로 다듬기", `data-launch="ai" data-kind="${kind}"`, "small ghost") : ""
  ].join("");
  const content = kind === "email"
    ? `<div class="launch-mail"><p class="launch-subject"><span class="meta">메일 제목</span> <strong data-raw>${esc(doc.subject)}</strong></p><pre data-raw>${esc(doc.body)}</pre></div><p class="meta">보낼 때 {{name}}은 받는 분 이름으로, {{firm}}은 소속으로 바뀌고, 맨 아래에 수신 거부 링크가 붙어요.</p>`
    : kind === "plan" ? `<article class="launch-plan" data-raw>${launchRich(doc.body)}</article>`
    : `<div class="deck-grid">${doc.slides.map((s, i) => slideHtml(s, i, doc.slides.length)).join("")}</div>`;
  return `<section class="panel launch-doc"><div class="section-title"><h2>${esc(label)}</h2>${langPick}</div><p class="meta">${esc(doc.lang === "ko" ? "한국어" : "English")} · ${esc(sourceText)} · ${esc(timeOf(doc.updated_at))}</p><div class="row present-actions">${actions}</div>${content}</section>`;
}

function launchInvestorsView() {
  const d = launchData;
  const doc = d.docs.email;
  const list = d.investors;
  const lastSend = (id) => d.sends.find((s) => s.investor_id === id);
  const rows = list.map((inv) => {
    const s = lastSend(inv.id);
    const status = inv.opted_out_at ? badge("수신 거부", "late") : s?.status === "failed" ? badge("실패", "late") : inv.last_sent_at ? badge(`보냄 ${dateLabel(inv.last_sent_at.slice(0, 10))}${inv.sends > 1 ? ` · ${inv.sends}회` : ""}`, "done") : "";
    return `<tr>
      <td><input type="checkbox" data-launch-pick="${esc(inv.id)}" ${launchPick.has(inv.id) ? "checked" : ""} ${inv.opted_out_at ? "disabled" : ""} aria-label="${esc(inv.name)} 선택"></td>
      <td><strong data-raw>${esc(inv.name)}</strong>${inv.firm ? `<span class="meta" data-raw> · ${esc(inv.firm)}</span>` : ""}<br><span class="meta" data-raw>${esc(inv.email)}</span>${inv.note ? `<br><span class="meta" data-raw>${esc(inv.note)}</span>` : ""}</td>
      <td><select data-launch-stage="${esc(inv.id)}" aria-label="${esc(inv.name)} 단계">${Object.entries(LAUNCH_STAGES).map(([k, v]) => `<option value="${k}" ${inv.stage === k ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></td>
      <td>${status}</td>
      <td><div class="launch-row-actions">${doc && !inv.opted_out_at ? `<a class="launch-mailto" href="${esc(launchMailto(doc, inv))}">메일 앱으로</a>` : ""}${button("수정", `data-launch="investor" data-id="${esc(inv.id)}"`, "small ghost")}${button("삭제", `data-launch="remove" data-id="${esc(inv.id)}"`, "small ghost")}</div></td>
    </tr>`;
  }).join("");
  const picked = [...launchPick].filter((id) => list.some((x) => x.id === id && !x.opted_out_at));
  const sendBar = list.length ? `<div class="launch-send">
      ${button(picked.length ? `선택한 ${picked.length}명에게 보내기` : "보낼 투자자를 고르세요", `data-launch="send" ${picked.length && doc ? "" : "disabled"}`, "small primary")}
      <span class="meta">${doc ? "" : "먼저 투자자 메일 초안을 만들어 주세요. "}${d.mail_ready ? `한 명씩 따로 보내요(한 번에 ${d.limits.per_send}명까지). 같은 분께는 ${d.limits.resend_after_days}일 안에 다시 보내지 않고, 수신 거부한 분께는 보내지 않아요. 답장은 내 이메일로 와요.` : "메일 발송이 설정되지 않았어요. '메일 앱으로'를 눌러 내 메일에서 보내 주세요."}</span>
    </div>` : "";
  const sends = d.sends.length ? `<details class="launch-log"><summary>보낸 기록 ${d.sends.length}건</summary><ul>${d.sends.map((s) => {
    const inv = list.find((x) => x.id === s.investor_id);
    return `<li>${esc(timeOf(s.sent_at))} · <span data-raw>${esc(inv?.name || "—")}</span> · <span data-raw>${esc(s.subject)}</span> · ${s.status === "sent" ? esc("보냄") : esc("실패") + (s.error ? ` (${esc(s.error)})` : "")}</li>`;
  }).join("")}</ul></details>` : "";
  return `<section class="panel launch-investors"><div class="section-title"><h2>투자자</h2>${panelActions(button("＋ 투자자 추가", 'data-launch="investor"', "small"))}</div>
    <p class="meta">직접 알고 있거나 소개받은 투자자만 한 명씩 추가해 주세요. 명단 일괄 등록이나 주소 수집은 지원하지 않아요.</p>
    ${list.length ? `<div class="table-scroll"><table class="launch-table"><thead><tr><th><span class="sr-only">선택</span></th><th>투자자</th><th>단계</th><th>상태</th><th><span class="sr-only">작업</span></th></tr></thead><tbody>${rows}</tbody></table></div>` : empty("아직 등록한 투자자가 없어요.")}
    ${sendBar}${sends}</section>`;
}

function launchPrint(kind) {
  const doc = launchData.docs[kind];
  const holder = document.createElement("div");
  holder.id = "deckPrint";
  holder.innerHTML = kind === "ir"
    ? doc.slides.map((s, i) => slideHtml(s, i, doc.slides.length)).join("")
    : `<section class="deck-print-report launch-plan"><h2>${esc(doc.title)}</h2>${launchRich(doc.body)}</section>`;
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
var launchText = (kind, doc) => kind === "email" ? `${doc.subject}\n\n${doc.body}` : kind === "ir" ? deckToText(doc.slides) : doc.body;

function launchEdit(kind) {
  const doc = launchData.docs[kind];
  const label = LAUNCH_DOCS.find(([id]) => id === kind)[1];
  const body = kind === "email"
    ? field("메일 제목", input("subject", doc.subject, 'required maxlength="160"')) + `<label class="wide">본문 · {{name}} 받는 분 이름, {{firm}} 소속<textarea name="body" rows="16" maxlength="6000" required>${esc(doc.body)}</textarea></label>`
    : kind === "plan" ? field("제목", input("title", doc.title, 'maxlength="160"')) + `<label class="wide">본문 · "## 소제목", "- 항목"<textarea name="body" rows="22" maxlength="20000" required>${esc(doc.body)}</textarea></label>`
    : field("제목", input("title", doc.title, 'maxlength="160"')) + `<label class="wide">슬라이드 · "# 제목", "- 항목", "> 발표자 메모"<textarea name="deck" rows="20" maxlength="40000" class="deck-text">${esc(deckToText(doc.slides))}</textarea></label>`;
  modal(`${label} 수정`, body, async (values) => {
    const payload = { action: "save", kind, version: doc.version, title: values.title ?? values.subject, subject: values.subject, body: values.body };
    if (kind === "ir") {
      payload.slides = textToDeck(values.deck);
      if (!payload.slides.length) throw new Error("슬라이드가 한 장 이상 있어야 해요. '# 제목'으로 시작해 주세요.");
    }
    await rpc("gs_launch", { input: payload });
    await loadLaunch(true);
    return {};
  });
}

function launchInvestorForm(inv) {
  modal(inv ? "투자자 수정" : "투자자 추가",
    field("이름", input("name", inv?.name || "", 'required maxlength="80" autocomplete="off"')) + field("이메일", input("email", inv?.email || "", 'type="email" required maxlength="200" autocomplete="off"')) +
    field("소속 · 선택", input("firm", inv?.firm || "", 'maxlength="120" autocomplete="off"')) +
    `<label class="wide">메모 · 선택 (어떻게 알게 됐는지, 관심 분야)<textarea name="note" rows="3" maxlength="1000">${esc(inv?.note || "")}</textarea></label>`,
    async (values) => {
      await rpc("gs_launch", { input: { action: "investor_save", id: inv?.id, version: inv?.version, stage: inv?.stage || "new", ...values } });
      await loadLaunch(true);
      return {};
    }, inv ? "저장" : "추가");
}

document.addEventListener("click", async (event) => {
  if (state.screen !== "launch" || !launchData || launchData.error) return;
  const tab = event.target.closest("[data-launch-tab]");
  if (tab) { launchTab = tab.dataset.launchTab; return render(); }
  const control = event.target.closest("[data-launch]");
  if (!control) return;
  const act = control.dataset.launch;
  const kind = control.dataset.kind;
  const doc = kind && launchData.docs[kind];
  if (act === "edit") return launchEdit(kind);
  if (act === "print") return launchPrint(kind);
  if (act === "show") return presentDeck({ slides: launchData.docs.ir.slides });
  if (act === "copy") {
    await navigator.clipboard?.writeText(launchText(kind, doc)).then(() => flash("복사했어요."), () => flash("복사하지 못했어요."));
    return;
  }
  if (act === "investor") return launchInvestorForm(launchData.investors.find((x) => x.id === control.dataset.id));
  if (act === "remove") {
    if (!confirm("이 투자자를 목록에서 지울까요? 보낸 기록은 남아요.")) return;
  }
  if ((act === "facts" || act === "ai") && doc?.source === "edited" && !confirm("직접 고친 내용이 새 초안으로 바뀌어요. 계속할까요?")) return;
  let picked = [];
  if (act === "send") {
    picked = [...launchPick].filter((id) => launchData.investors.some((x) => x.id === id && !x.opted_out_at));
    if (!launchData.mail_ready) return flash("메일 발송이 설정되지 않았어요. '메일 앱으로'를 눌러 보내 주세요.");
    if (!confirm(`투자자 ${picked.length}명에게 메일을 한 통씩 따로 보낼까요?`)) return;
  }
  control.disabled = true;
  const label = control.textContent;
  if (act === "ai") control.textContent = "AI가 쓰는 중…";
  try {
    if (act === "facts" || act === "ai") await rpc("gs_launch", { input: { action: "generate", kind, lang: launchLang, ai: act === "ai", version: doc?.version } });
    if (act === "remove") await rpc("gs_launch", { input: { action: "investor_remove", id: control.dataset.id } });
    if (act === "send") {
      const r = await rpc("gs_launch", { input: { action: "send", ids: picked, origin: location.origin } });
      const skipped = r.skipped.map((s) => LAUNCH_SKIP[s.reason] || s.reason);
      flash(`${r.sent}명에게 보냈어요${skipped.length ? ` · 건너뜀 ${skipped.length}명 (${[...new Set(skipped)].join(", ")})` : ""}${r.failed.length ? ` · 실패 ${r.failed.length}명` : ""}`);
      launchPick.clear();
    }
    await loadLaunch(true);
  } catch (error) {
    flash(error.message);
    control.disabled = false;
    control.textContent = label;
  }
});
document.addEventListener("change", async (event) => {
  if (state.screen !== "launch" || !launchData) return;
  const el = event.target;
  if (el.matches("[data-launch-lang]")) { launchLang = el.value; return; }
  if (el.dataset.launchPick) {
    if (el.checked) launchPick.add(el.dataset.launchPick); else launchPick.delete(el.dataset.launchPick);
    return render();
  }
  if (el.dataset.launchStage) {
    const inv = launchData.investors.find((x) => x.id === el.dataset.launchStage);
    try {
      await rpc("gs_launch", { input: { action: "investor_save", ...inv, stage: el.value } });
    } catch (error) {
      flash(error.message);
    }
    loadLaunch(true);
  }
});
