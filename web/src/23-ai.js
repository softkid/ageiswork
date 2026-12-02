// AI assist UI (meeting follow-ups, weekly brief)
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var aiOn = () => Boolean(state.data?.settings?.ai_enabled);
async function aiMeetingTasks(id) {
  const meeting = lookupRecord(id);
  if (!meeting || !canEdit(meeting) || saving) return;
  modal("AI 후속 업무 제안", '<p class="wide meta" role="status">AI가 회의록을 읽고 후속 업무를 찾는 중이에요…</p>');
  let result;
  try {
    result = await rpc("gs_ai_assist", { input: { action: "meeting_tasks", record_id: id } });
  } catch (error) {
    if ($("editor").open) modal("AI 제안을 받지 못했어요", `<p class="wide">${esc(error.message)}</p>`);
    return;
  }
  if (!$("editor").open) return;
  const linked = new Set(meeting.relatedTasks || []);
  const rows = result.tasks.filter((row) => !linked.has(row.existing_task_id));
  if (!rows.length) return modal("AI 후속 업무 제안", '<p class="wide">회의록에서 새 실행 항목을 찾지 못했어요. 필요하면 후속 태스크를 직접 만들어 주세요.</p>');
  const week = monday(recordDate(meeting) || today());
  modal(
    "AI 후속 업무 제안",
    '<p class="meta wide">AI가 회의록에서 찾은 초안이에요. 확인하고 고친 뒤 저장해 주세요. 이미 있는 태스크와 같은 항목은 새로 만들지 않고 연결만 해요.</p>' + rows.map((row, i2) => `<fieldset class="wide ai-suggestion"><legend><label class="inline-check"><input type="checkbox" name="pick" value="${i2}" checked> ${row.existing_task_id ? "기존 태스크에 연결" : "새 태스크로 만들기"}</label></legend>${field("제목", input("title" + i2, row.title, `maxlength="160" ${row.existing_task_id ? "readonly" : ""}`), true)}${row.existing_task_id ? "" : field("담당자", select("person" + i2, state.data.people, row.person, "미지정")) + field("마감일", input("due" + i2, row.due, 'type="date"')) + field("내용", area("note" + i2, row.note, 12e3), true)}</fieldset>`).join("") + `<p class="meta wide">${result.model ? "AI 초안 · " + esc(result.model) : "AI가 항목을 찾지 못해 회의록 후속 조치 목록에서 가져왔어요."}</p>`,
    async (values, form) => {
      const picks = form.getAll("pick").map(Number);
      if (!picks.length) throw Error("저장할 항목을 하나 이상 선택해 주세요.");
      let version = meeting.version, saved = 0;
      try {
        for (const i2 of picks) {
          const row = rows[i2];
          if (row.existing_task_id) {
            await rpc("gs_record_link_task", { input: { record_id: meeting.id, version, task_id: row.existing_task_id } });
            version++;
          } else {
            const person = values["person" + i2] || "";
            await rpc("gs_meeting_task_create", { input: { meeting_id: meeting.id, task: {
              title: values["title" + i2], note: values["note" + i2], person, part: inferPart(person), due: values["due" + i2] || "",
              week, status: "미확정", priority: "미지정", milestoneId: "", workType: "개발", category: "개발"
            } } });
          }
          saved++;
        }
      } catch (error) {
        if (saved) await refresh(false, true);
        throw Error(saved ? `${saved}건을 저장한 뒤 멈췄어요: ${error.message}` : error.message);
      }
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
