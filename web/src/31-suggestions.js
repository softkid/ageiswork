// V3 · AI 제안함 (docs/PRD-v3.md F3): the "AI 제안" card on 홈. Rules or AI propose; the member
// applies, edits before applying, or dismisses. Nothing is saved until the member chooses.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var suggestionKinds = {
  stalled: { label: "정체 감지", desc: "진행 중인데 하루 넘게 변화가 없는 내 업무 (리드: 사흘 넘은 파트 업무)" },
  meeting_followup: { label: "회의 후속 업무", desc: "회의록에서 AI가 찾은 할 일" },
  checkin_carry: { label: "체크인 정리", desc: "오후 체크인의 미완료 목표를 다음 날로" }
};
var mySuggestions = () => (state.suggestions || []).filter((s) => !(state.data?.viewer?.ai_muted || []).includes(s.kind));
var modelName = (model) => model === "rule" ? "규칙 기반" : `AI · ${model}`;

function suggestionCard(s) {
  const p = s.payload || {};
  const act = (label, action, style = "small ghost", swipe = "") => button(label, `data-sugg="${esc(s.id)}" data-sugg-act="${action}"${swipe ? ` data-swipe="${swipe}"` : ""}`, style);
  let body = "", actions = [];
  if (s.kind === "stalled") {
    body = p.escalated
      ? `<p>${esc(groupName(state.data.people, p.assignee, "담당자"))}님의 <strong>${esc(p.title)}</strong>이(가) ${esc(String(p.days || 1))}일째 그대로예요. 리드로서 도와줄까요?</p>`
      : `<p><strong>${esc(p.title)}</strong>이(가) ${esc(String(p.days || 1))}일째 그대로예요. 막혔다면 이렇게 해 볼까요?</p>`;
    actions = [act("이슈로 올리기", "issue", "small primary", "right"), act("마감 조정", "due"), act("도움 요청", "help")];
  } else if (s.kind === "meeting_followup") {
    const meta = [p.person ? groupName(state.data.people, p.person, "") : "", p.due ? `마감 ${dateLabel(p.due)}` : ""].filter(Boolean).join(" · ");
    body = p.existing_task_id
      ? `<p>회의록의 할 일 <strong>${esc(p.title)}</strong>은(는) 이미 있는 태스크 '${esc(p.existing_title || p.title)}'와 같아요. 회의록에 연결할까요?</p>`
      : `<p><strong>${esc(p.title)}</strong>${meta ? ` <span class="meta">${esc(meta)}</span>` : ""}</p>${p.note ? `<p class="meta">${esc(p.note)}</p>` : ""}`;
    actions = p.existing_task_id ? [act("연결", "apply", "small primary", "right")] : [act("태스크로 만들기", "apply", "small primary", "right"), act("고쳐서 만들기", "edit")];
  } else if (s.kind === "checkin_carry") {
    body = `<p>${esc(dateLabel(p.from_day))} 오후 체크인에서 끝내지 못한 목표 ${(p.goals || []).length}개를 ${esc(dateLabel(p.to_day))} 오전 체크인으로 넘길까요?</p><ul class="sugg-goals">${(p.goals || []).map((g) => `<li>${esc(g.text)} <span class="meta">${g.outcome === "partial" ? "부분 달성" : "미달성"}</span></li>`).join("")}</ul>`;
    actions = [act("모두 넘기기", "apply", "small primary", "right"), ...(p.goals || []).length > 1 ? [act("골라서 넘기기", "edit")] : []];
  }
  const evidence = (s.evidence || []).map((e) => e.type === "record"
    ? button(e.title || "근거 기록", `data-view-source="${esc(e.id)}" title="${esc(e.why || "")}"`, "small ghost sugg-evidence")
    : button(e.title || "근거", `data-go="daily" title="${esc(e.why || "")}"`, "small ghost sugg-evidence")).join("");
  return `<li class="sugg-card swipe"><div class="sugg-head">${badge(suggestionKinds[s.kind]?.label || s.kind, "active")}<span class="meta">${esc(modelName(s.model))}</span></div>${body}
    <div class="sugg-actions">${actions.join("")}${act("넘기기", "dismiss", "small ghost", "left")}</div>
    <div class="sugg-foot"><span class="meta">근거</span>${evidence}<button type="button" class="link-button" data-sugg="${esc(s.id)}" data-sugg-act="mute">이런 제안은 그만 보기</button></div></li>`;
}
function suggestionSection() {
  const list = mySuggestions();
  if (!list.length) return "";
  const expanded = state.filters.more === "sugg";
  const shown = expanded ? list : list.slice(0, 5);
  const more = list.length > 5 ? button(expanded ? "접기" : `${list.length - 5}건 더 보기`, `data-home-more="${expanded ? "" : "sugg"}"`, "small ghost home-more") : "";
  return `<section class="home-card sugg-section"><header><h2>AI 제안</h2><span class="meta">${list.length}건</span></header>
    <p class="meta">제안은 내가 고르기 전까지 아무것도 바꾸지 않아요.</p><ul class="sugg-list">${shown.map(suggestionCard).join("")}</ul>${more}</section>`;
}

async function suggestionRpc(input, message) {
  const result = await rpc("gs_suggestions", { input });
  if (message) flash(message);
  return result;
}
// Remove locally right away (optimistic), then reload the home.
function dropSuggestion(id) {
  state.suggestions = (state.suggestions || []).filter((s) => s.id !== id);
  render();
}
async function quickSuggestion(control, input, message) {
  if (saving) return;
  saving = control.disabled = true;
  try {
    await suggestionRpc(input, message);
    dropSuggestion(input.id);
  } catch (error) {
    modal("제안을 처리하지 못했어요", `<p class="wide">${esc(error.message)}</p>`);
  } finally {
    saving = control.disabled = false;
  }
  await refresh(false, true);
}
function openSuggestion(control) {
  const s = (state.suggestions || []).find((entry) => entry.id === control.dataset.sugg);
  if (!s) return;
  const p = s.payload || {};
  const action = control.dataset.suggAct;
  const apply = (extra, message) => async () => {
    await suggestionRpc({ action: "apply", id: s.id, ...extra }, message);
    dropSuggestion(s.id);
    return {};
  };
  if (action === "dismiss") return quickSuggestion(control, { action: "dismiss", id: s.id }, "제안을 넘겼어요.");
  if (action === "mute") return quickSuggestion(control, { action: "mute", kind: s.kind }, `'${suggestionKinds[s.kind]?.label}' 제안을 더 보지 않아요. 나 탭에서 다시 켤 수 있어요.`).then(() => {
    if (state.data?.viewer) state.data.viewer.ai_muted = [...new Set([...state.data.viewer.ai_muted || [], s.kind])];
  });
  if (s.kind === "stalled") {
    const lead = `<p class="wide"><strong>${esc(p.title)}</strong> · ${esc(String(p.days || 1))}일째 변화 없음</p>`;
    if (action === "issue") return modal("이슈로 올리기", lead + field("이슈 제목", input("title", `막힘: ${p.title}`, 'required maxlength="160"'), true) + field("막힌 점", area("note", "", 4e3), true),
      async (values) => apply({ choice: "issue", title: values.title, note: values.note }, "이슈로 올렸어요.")(), "이슈 올리기");
    if (action === "due") return modal("마감 조정", lead + field("새 마감일", input("due", "", `type="date" required min="${today()}"`)),
      async (values) => apply({ choice: "due", due: values.due }, "마감을 바꿨어요.")(), "마감 바꾸기");
    if (action === "help") {
      const people = state.data.people.filter((person) => person.active && person.id !== state.data.viewer.id);
      return modal("도움 요청", lead + field("요청 제목", input("title", `도움 요청: ${p.title}`, 'required maxlength="160"'), true) + field("도와줄 팀원", multiple("collabPeople", people, []), true) + field("요청 내용", area("note", "", 4e3), true),
        async (values) => {
          if (!values.collabPeople.length) throw Error("도와줄 팀원을 한 명 이상 골라 주세요.");
          return apply({ choice: "help", title: values.title, note: values.note, people: values.collabPeople }, "도움을 요청했어요.")();
        }, "요청 보내기");
    }
  }
  if (s.kind === "meeting_followup") {
    if (action === "apply") return quickSuggestion(control, { action: "apply", id: s.id }, p.existing_task_id ? "회의록에 태스크를 연결했어요." : `'${p.title}' 태스크를 만들었어요.`);
    if (action === "edit") return modal("고쳐서 태스크 만들기",
      field("제목", input("title", p.title, 'required maxlength="160"'), true) + field("담당자", select("person", state.data.people.filter((person) => person.active), p.person, "미지정")) + field("마감일", input("due", p.due, 'type="date"')) + field("내용", area("note", p.note, 12e3), true) + `<p class="meta wide">${esc(modelName(s.model))} 초안</p>`,
      async (values) => apply({ title: values.title, person: values.person, due: values.due, note: values.note }, `'${values.title}' 태스크를 만들었어요.`)(), "태스크 만들기");
  }
  if (s.kind === "checkin_carry") {
    if (action === "apply") return quickSuggestion(control, { action: "apply", id: s.id }, `${dateLabel(p.to_day)} 오전 체크인에 목표를 넘겼어요.`);
    if (action === "edit") return modal("골라서 넘기기",
      `<p class="meta wide">${esc(dateLabel(p.to_day))} 오전 체크인(작성 중)에 추가돼요.</p>` + (p.goals || []).map((g) => `<label class="inline-check wide"><input type="checkbox" name="goal" value="${esc(g.id)}" checked> ${esc(g.text)}</label>`).join(""),
      async (values, form) => {
        const goalIds = form.getAll("goal");
        if (!goalIds.length) throw Error("넘길 목표를 하나 이상 골라 주세요.");
        return apply({ goal_ids: goalIds }, `${dateLabel(p.to_day)} 오전 체크인에 목표를 넘겼어요.`)();
      }, "넘기기");
  }
}
function mutedSection() {
  const muted = state.data.viewer.ai_muted || [];
  const rows = Object.entries(suggestionKinds).map(([kind, info]) => {
    const off = state.data.settings.ai_kinds?.[kind] === false;
    const control = off ? badge("관리자가 꺼 둠") : kind === "meeting_followup" && !aiOn() ? badge("AI 연결 필요") : muted.includes(kind) ? button("다시 보기", `data-sugg-unmute="${kind}"`, "small") : badge("받는 중", "good");
    return `<li><div><strong>${esc(info.label)}</strong><span class="meta">${esc(info.desc)}</span></div>${control}</li>`;
  }).join("");
  return `<section class="home-card"><header><h2>AI 제안</h2></header><ul class="checkin-list">${rows}</ul></section>`;
}
document.addEventListener("click", async (event) => {
  const control = event.target.closest("[data-sugg],[data-sugg-unmute]");
  if (!control) return;
  if (control.dataset.suggUnmute) {
    const kind = control.dataset.suggUnmute;
    try {
      const result = await suggestionRpc({ action: "unmute", kind }, `'${suggestionKinds[kind]?.label}' 제안을 다시 받아요.`);
      state.data.viewer.ai_muted = result.muted;
      render();
      await refresh(false, true);
    } catch (error) {
      flash(error.message);
    }
    return;
  }
  openSuggestion(control);
});
