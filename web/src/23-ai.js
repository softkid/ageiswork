// AI assist UI (meeting follow-ups, weekly brief)
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var aiOn = () => Boolean(state.data?.settings?.ai_enabled) && planAllows("ai") && currentWorkspaceInfo()?.access !== "read_only";
// Meeting → follow-up tasks. Drafts are stored as suggestions (docs/PRD-v3.md F3): picked rows are
// applied (with edits), unpicked rows are dismissed. Rows also wait in the author's 홈 · AI 제안.
async function aiMeetingTasks(id) {
  const meeting = lookupRecord(id);
  if (!meeting || !canEdit(meeting) || saving) return;
  modal("AI 후속 업무 제안", '<p class="wide meta" role="status">AI가 회의록을 읽고 후속 업무를 찾는 중이에요…</p>');
  let result;
  try {
    result = await rpc("gs_suggestions", { input: { action: "meeting", record_id: id } });
  } catch (error) {
    if ($("editor").open) modal("AI 제안을 받지 못했어요", `<p class="wide">${esc(error.message)}</p>`);
    return;
  }
  if (!$("editor").open) return;
  const rows = result.suggestions || [];
  if (!rows.length) return modal("AI 후속 업무 제안", `<p class="wide">${result.cached ? "이 회의록 버전의 제안은 이미 처리했어요. 회의록을 고치면 다시 제안받을 수 있어요." : "회의록에서 새 실행 항목을 찾지 못했어요. 필요하면 후속 태스크를 직접 만들어 주세요."}</p>`);
  const people = state.data.people.filter((person) => person.active);
  modal(
    "AI 후속 업무 제안",
    '<p class="meta wide">AI가 회의록에서 찾은 초안이에요. 확인하고 고친 뒤 저장해 주세요. 이미 있는 태스크와 같은 항목은 새로 만들지 않고 연결만 해요. 선택하지 않은 항목은 넘겨요.</p>' + rows.map((row, i2) => {
      const p = row.payload;
      return `<fieldset class="wide ai-suggestion"><legend><label class="inline-check"><input type="checkbox" name="pick" value="${i2}" checked> ${p.existing_task_id ? "기존 태스크에 연결" : "새 태스크로 만들기"}</label></legend>${field("제목", input("title" + i2, p.existing_task_id ? p.existing_title || p.title : p.title, `maxlength="160" ${p.existing_task_id ? "readonly" : ""}`), true)}${p.existing_task_id ? "" : field("담당자", select("person" + i2, people, p.person, "미지정")) + field("마감일", input("due" + i2, p.due, 'type="date"')) + field("내용", area("note" + i2, p.note, 12e3), true)}</fieldset>`;
    }).join("") + `<p class="meta wide">AI 초안 · ${esc(rows[0].model)}</p>`,
    async (values, form) => {
      const picks = new Set(form.getAll("pick").map(Number));
      let done = 0;
      try {
        for (const [i2, row] of rows.entries()) {
          const edits = row.payload.existing_task_id ? {} : { title: values["title" + i2], person: values["person" + i2] || "", due: values["due" + i2] || "", note: values["note" + i2] || "" };
          await rpc("gs_suggestions", { input: picks.has(i2) ? { action: "apply", id: row.id, ...edits } : { action: "dismiss", id: row.id } });
          done++;
        }
      } catch (error) {
        if (done) await refresh(false, true);
        throw Error(done ? `${done}건을 처리한 뒤 멈췄어요: ${error.message}` : error.message);
      }
      flash(picks.size ? `${picks.size}건을 저장했어요.` : "제안을 모두 넘겼어요.");
      return {};
    },
    "선택 항목 저장"
  );
}
async function aiWeeklyBrief(control) {
  if (control.disabled) return;
  control.disabled = true;
  flash("AI가 이번 주 기록을 정리하는 중이에요…");
  try {
    const draft = await rpc("gs_ai_assist", { input: { action: "weekly_brief", week: state.week } });
    edit({ kind: "주간 요약", title: draft.title, note: draft.note, week: draft.week });
    flash("AI 초안을 불러왔어요. 확인하고 고친 뒤 저장해 주세요.");
  } catch (error) {
    modal("AI 초안을 만들지 못했어요", `<p class="wide">${esc(error.message)}</p>`);
  } finally {
    control.disabled = false;
  }
}
