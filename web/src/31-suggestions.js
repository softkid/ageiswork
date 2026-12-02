// V3.0 F3 — AI 제안함 (docs/PRD-v3.md): suggestions are proposed by rules or the AI;
// the person applies, edits-then-applies, or dismisses. Nothing is saved without a click.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var suggestionKindNames = { stalled: "정체 감지", overdue: "기한 초과", meeting_tasks: "회의 후속 업무", weekly_brief: "주간 요약 초안" };
var suggestionState = { items: [], kinds: Object.keys(suggestionKindNames), muted: [], loadedAt: 0, loading: false, error: "" };

async function loadSuggestions(force = false) {
  if (!state.data?.settings?.setup_done || suggestionState.loading) return;
  if (!force && Date.now() - suggestionState.loadedAt < 6e4) return;
  suggestionState.loading = true;
  try {
    const next = await rpc("gs_suggestions", { input: { action: "list" } });
    const changed = JSON.stringify(next.items) !== JSON.stringify(suggestionState.items);
    Object.assign(suggestionState, { items: next.items, kinds: next.kinds, muted: next.muted, loadedAt: Date.now(), error: "" });
    if (changed && ["home", "summary"].includes(state.screen) && !$("editor").open && !document.activeElement?.closest("#view input,#view textarea,#view select")) render();
  } catch (error) {
    suggestionState.error = error.message;
  } finally {
    suggestionState.loading = false;
  }
}
var findSuggestion = (id) => suggestionState.items.find((item) => item.id === id);

function suggestionPreview(s) {
  if (s.kind === "meeting_tasks") {
    return `<ul class="sugg-items">${s.payload.items.map((item) => `<li>${item.existing_task_id ? badge("기존 연결", "active") : badge("새 태스크")}<span>${esc(item.title)}</span><span class="meta">${esc([item.person ? nameOf(item.person) : "", item.due ? "마감 " + dateLabel(item.due) : ""].filter(Boolean).join(" · "))}</span></li>`).join("")}</ul>`;
  }
  if (s.kind === "weekly_brief") return `<p class="sugg-draft">${esc(String(s.payload.note || "").slice(0, 220))}${String(s.payload.note || "").length > 220 ? "…" : ""}</p>`;
  return "";
}
function suggestionCard(s) {
  const options = (s.payload.options || []).map((option, i2) => button(option.label, `data-sugg-apply="${esc(s.id)}" data-option="${esc(option.id)}"`, i2 === 0 ? "small primary" : "small"));
  const editable = ["meeting_tasks", "weekly_brief"].includes(s.kind) || (s.payload.options || []).some((option) => option.id === "issue");
  const evidence = (s.evidence || []).map((item) => button(item.label, `data-view-source="${esc(item.id)}"`, "small ghost sugg-evidence"));
  const origin = s.model ? `<span class="sugg-origin ai" title="AI가 만든 초안이에요">AI · ${esc(s.model)}</span>` : '<span class="sugg-origin">규칙 기반</span>';
  return `<article class="sugg-card" data-kind="${esc(s.kind)}">
    <header><span class="sugg-kind">${esc(suggestionKindNames[s.kind] || s.kind)}</span>${origin}</header>
    <strong class="sugg-title">${esc(s.title)}</strong>
    ${s.body ? `<p class="meta">${esc(s.body)}</p>` : ""}${suggestionPreview(s)}
    ${evidence.length ? `<div class="sugg-evidence-row"><span class="meta">근거</span>${evidence.join("")}</div>` : ""}
    <div class="sugg-actions">${options.join("")}${editable ? button("고쳐서 적용", `data-sugg-edit="${esc(s.id)}"`, "small") : ""}
      <span class="flex"></span>${button("넘기기", `data-sugg-dismiss="${esc(s.id)}"`, "small ghost")}${button("이런 제안 그만", `data-sugg-mute="${esc(s.kind)}"`, "small ghost")}</div>
  </article>`;
}
function suggestionsSection() {
  queueMicrotask(() => loadSuggestions());
  const items = suggestionState.items;
  if (!items.length) return "";
  return `<section class="home-card sugg-section"><header><h2><span class="advice-mark" aria-hidden="true">✦</span> AI 제안</h2><span class="meta">${items.length}건 · 적용 전에는 아무것도 바뀌지 않아요</span></header>${items.map(suggestionCard).join("")}</section>`;
}

async function applySuggestion(s, option, edits) {
  const result = await rpc("gs_suggestions", { input: { action: "apply", id: s.id, version: s.version, option, edits } });
  suggestionState.items = suggestionState.items.filter((item) => item.id !== s.id);
  const count = (result.result?.created?.length || 0) + (result.result?.updated?.length || 0) + (result.result?.linked?.length || 0);
  flash(count ? `제안을 적용했어요 (${count}건 반영).` : "제안을 적용했어요.");
  return result;
}
function editSuggestion(s) {
  if (s.kind === "meeting_tasks") {
    modal(
      "회의 후속 업무 · 고쳐서 적용",
      `<p class="meta wide">적용할 항목만 체크하고 제목·담당·마감을 고쳐 주세요. 기존 태스크와 같은 항목은 연결만 해요.</p>` + s.payload.items.map((item, i2) => `<fieldset class="wide ai-suggestion"><legend><label class="inline-check"><input type="checkbox" name="inc${i2}" checked> ${item.existing_task_id ? "기존 태스크에 연결" : "새 태스크"}</label></legend>${field("제목", input("title" + i2, item.title, `maxlength="160" ${item.existing_task_id ? "readonly" : ""}`), true)}${item.existing_task_id ? "" : field("담당자", select("person" + i2, state.data.people, item.person, "미지정")) + field("마감일", input("due" + i2, item.due, 'type="date"')) + field("내용", area("note" + i2, item.note, 12e3), true)}</fieldset>`).join("") + (s.model ? `<p class="meta wide">AI 초안 · ${esc(s.model)}</p>` : ""),
      async (values) => {
        const items = s.payload.items.map((item, i2) => ({ include: values["inc" + i2] === "on", title: values["title" + i2], note: values["note" + i2], person: values["person" + i2], due: values["due" + i2] }));
        await applySuggestion(s, "apply", { items });
        return {};
      },
      "선택 항목 적용"
    );
    return;
  }
  if (s.kind === "weekly_brief") {
    modal("주간 요약 초안 · 고쳐서 저장", field("제목", input("title", s.payload.title, 'required maxlength="160"'), true) + field("내용", area("note", s.payload.note, 12e3), true) + `<p class="meta wide">AI 초안 · ${esc(s.model)}</p>`, async (values) => {
      await applySuggestion(s, "apply", { title: values.title, note: values.note });
      return { week: s.payload.week };
    }, "주간 요약으로 저장");
    return;
  }
  const issue = (s.payload.options || []).find((option) => option.id === "issue")?.ops?.[0]?.record;
  if (!issue) return;
  modal("이슈로 올리기 · 고쳐서 적용", field("이슈 제목", input("title", issue.title, 'required maxlength="160"'), true) + field("내용 · 막힌 점과 필요한 도움", area("note", issue.note, 12e3), true), async (values) => {
    await applySuggestion(s, "issue", { title: values.title, note: values.note });
    return {};
  }, "이슈 올리기");
}

document.addEventListener("click", async (event) => {
  const control = event.target.closest("button");
  if (!control || !state.data) return;
  const d = control.dataset;
  if (d.suggApply) {
    const s = findSuggestion(d.suggApply);
    if (!s || saving) return;
    control.disabled = true;
    try {
      await applySuggestion(s, d.option);
      await refresh(false, true);
      loadSuggestions(true);
    } catch (error) {
      modal("제안을 적용하지 못했어요", `<p class="wide">${esc(error.message)}</p>`);
      loadSuggestions(true);
    } finally {
      control.disabled = false;
    }
  }
  if (d.suggEdit) {
    const s = findSuggestion(d.suggEdit);
    if (s) editSuggestion(s);
  }
  if (d.suggDismiss) {
    const s = findSuggestion(d.suggDismiss);
    if (!s) return;
    try {
      await rpc("gs_suggestions", { input: { action: "dismiss", id: s.id, version: s.version } });
      suggestionState.items = suggestionState.items.filter((item) => item.id !== s.id);
      flash("제안을 넘겼어요. 같은 상황으로는 다시 제안하지 않아요.");
      render();
    } catch (error) {
      modal("제안을 넘기지 못했어요", `<p class="wide">${esc(error.message)}</p>`);
    }
  }
  if (d.suggMute) {
    if (!window.confirm(`'${suggestionKindNames[d.suggMute]}' 제안을 더 이상 보지 않을까요? 나 탭에서 다시 켤 수 있어요.`)) return;
    try {
      const result = await rpc("gs_suggestions", { input: { action: "mute", kind: d.suggMute } });
      suggestionState.muted = result.muted;
      suggestionState.items = suggestionState.items.filter((item) => item.kind !== d.suggMute);
      render();
    } catch (error) {
      modal("설정을 바꾸지 못했어요", `<p class="wide">${esc(error.message)}</p>`);
    }
  }
  if (d.suggUnmute) {
    const result = await rpc("gs_suggestions", { input: { action: "unmute", kind: d.suggUnmute } });
    suggestionState.muted = result.muted;
    await loadSuggestions(true);
    render();
  }
});

// 나 tab: muted kinds can be switched back on.
function mutedSuggestionsCard() {
  if (!suggestionState.muted.length) return "";
  return `<section class="home-card"><header><h2>숨긴 AI 제안</h2></header><div class="row">${suggestionState.muted.map((kind) => button(`${suggestionKindNames[kind] || kind} 다시 보기`, `data-sugg-unmute="${esc(kind)}"`, "small")).join("")}</div></section>`;
}
