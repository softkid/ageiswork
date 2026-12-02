// Meeting minutes UI
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var types = { regular: "정기", planning: "기획", technical: "기술", urgent: "긴급", other: "기타" };
var typeOptions = Object.entries(types).map(([id, name]) => ({ id, name }));
var sections = [["agenda", "논의 안건"], ["decisions", "결정 사항"], ["pending", "미결 사항"], ["followup", "후속 업무"]];
function initMeetings(ui) {
  const {
    esc: esc2,
    button: button2,
    badge: badge2,
    field: field2,
    input: input2,
    area: area2,
    select: select2,
    multiple: multiple2,
    modal: modal2,
    rpc: rpc2,
    empty: empty2,
    panel: panel2,
    getState,
    today: today2,
    canEdit: canEdit2,
    itemList: itemList2,
    nameOf: nameOf2,
    milestoneOptions,
    priorities: priorities2,
    lookupRecord: lookupRecord2,
    hero: hero2,
    filter: filter2,
    textFilter: textFilter2,
    searchControls: searchControls2
  } = ui;
  const state2 = () => getState();
  const active = () => state2().project?.records.filter((item) => item.kind === "회의록") || [];
  const archiveIds = () => state2().project?.archived || [];
  const scrumItems = () => [...state2().scrumData?.shared || [], ...state2().scrumData?.archived || []];
  const taskName = (id) => state2().data.taskRefs.find((task2) => task2.id === id)?.title || archiveIds().find((task2) => task2.id === id)?.title || "이전 연결 태스크";
  const sharedName = (id) => scrumItems().find((row) => row.id === id)?.title || "보관된 스크럼 항목";
  const followups = (id) => (state2().project?.tasks || []).filter((task2) => task2.source === id);
  const linkButton = (id, label, readOnly) => readOnly ? badge2(label) : button2(label, `data-view-source="${esc2(id)}"`, "small ghost");
  const dateInput = 'type="date"';
  function details(item, readOnly) {
    const meeting = item.meeting;
    const linked = followups(item.id).filter((task2) => !item.relatedTasks?.includes(task2.id));
    return (meeting ? `<div class="meeting-details">
      <p class="meta">${badge2(types[meeting.type])} ${esc2(recordDate(item))} ${esc2(meeting.time)} KST
      ${meeting.attendees.length ? " \xB7 참석 " + esc2(meeting.attendees.map(nameOf2).join(", ")) : ""}</p>
      ${meeting.agenda ? `<h4>논의 안건</h4><p class="task-note">${esc2(meeting.agenda)}</p>` : ""}
      ${item.note ? `<h4>논의 내용</h4><p class="task-note">${esc2(item.note)}</p>` : ""}
      ${sections.slice(1).map(([key, label]) => meeting[key] ? `<h4>${label}</h4><p class="task-note">${esc2(meeting[key])}</p>` : "").join("")}
      ${meeting.sharedIds.length ? `<p class="meta">스크럼 연결 \xB7 ${meeting.sharedIds.map((id) => esc2(sharedName(id))).join(" \xB7 ")}</p>` : ""}</div>` : item.note ? `<p class="task-note">${esc2(item.note)}</p>` : "") + (linked.length ? `<div class="row"><span class="meta">생성한 후속 업무</span>${linked.map((task2) => linkButton(task2.id, task2.title, readOnly)).join("")}</div>` : "");
  }
  function edit2(item = {}, fromShared) {
    const data = state2().data;
    const profile = item.meeting || {};
    const ids = [.../* @__PURE__ */ new Set([...profile.sharedIds || [], ...fromShared ? [fromShared.id] : []])];
    const choices2 = scrumItems().filter((row) => !row.deleted_at || ids.includes(row.id)).map((row) => ({ id: row.id, name: `${row.day} \xB7 ${row.kind === "issue" ? "공유 이슈" : "논의 안건"} \xB7 ${row.title}` }));
    const taskOptions = [.../* @__PURE__ */ new Set([...data.taskRefs.map((task2) => task2.id), ...item.relatedTasks || []])].map((id) => ({ id, name: taskName(id) }));
    modal2(
      item.id ? "회의록 수정" : "회의록 추가",
      field2("회의 제목 *", input2("title", item.title, 'required maxlength="160"'), true) + field2("회의 유형", select2("type", typeOptions, profile.type || "regular")) + field2("회의 날짜 (KST) *", input2("date", item.date || item.week || fromShared?.day || today2(), dateInput + " required")) + field2("회의 시간 (KST) *", input2("time", profile.time, 'type="time" required')) + field2("참석자 \xB7 선택", multiple2("attendees", data.people, profile.attendees || [])) + field2("논의 안건", area2("agenda", profile.agenda || fromShared?.title, 4e3), true) + field2("논의 내용", area2("note", item.note, 12e3), true) + sections.slice(1).map(([key, label]) => field2(label, area2(key, profile[key], 4e3), true)).join("") + `<details class="wide record-options" ${fromShared ? "open" : ""}><summary>태스크\xB7스크럼\xB7참고 자료 연결</summary><div class="record-options-grid">
        ${field2("기존 태스크", multiple2("relatedTasks", taskOptions, item.relatedTasks))}
        ${field2("스크럼 안건 및 이슈", multiple2("sharedIds", choices2, ids))}
        <p class="meta wide">여러 항목은 Ctrl 또는 \u2318 키로 선택할 수 있어요.</p>
        ${field2("참고 자료 링크", input2("link", item.link, 'type="url" maxlength="1000"'), true)}
        ${field2("참고 자료 메모", input2("evidence", item.evidence, 'maxlength="500"'), true)}
      </div></details>` + (item.id ? `<div class="wide">${button2("보관함으로 이동", 'id="meetingArchive"', "small ghost")}</div>` : ""),
      (values, form) => rpc2("gs_save_record", { input: {
        ...item,
        kind: "회의록",
        version: item.version || 0,
        category: item.category || "회의 준비",
        workType: item.workType || "운영",
        priority: item.priority || "미지정",
        status: item.status || "미확정",
        week: monday(values.date),
        title: values.title,
        date: values.date,
        note: values.note,
        link: values.link,
        evidence: values.evidence,
        relatedTasks: form.getAll("relatedTasks"),
        meeting: {
          type: values.type,
          time: values.time,
          agenda: values.agenda,
          decisions: values.decisions,
          pending: values.pending,
          followup: values.followup,
          attendees: form.getAll("attendees"),
          sharedIds: form.getAll("sharedIds")
        }
      } })
    );
    const archive2 = document.getElementById("meetingArchive");
    if (archive2) archive2.onclick = () => modal2(
      "회의록 보관",
      `<p class="wide">${esc2(item.title)}을(를) 보관함으로 옮길까요?</p>`,
      () => rpc2("gs_archive_record", { record_id: item.id, expected: item.version, restore: false }),
      "보관"
    );
  }
  function followup(id) {
    const meeting = lookupRecord2(id);
    if (!meeting || !canEdit2(meeting)) return;
    const day = recordDate(meeting) || today2();
    modal2(
      "회의록에서 후속 태스크 만들기",
      `<p class="meta wide">원본 회의록 \xB7 ${esc2(meeting.title)}</p><div class="wide row link-existing-hint"><span class="meta">이미 있는 업무라면 새로 만들지 말고 연결해 주세요.</span>${button2("기존 태스크 연결", `data-link-existing="${esc2(meeting.id)}"`, "small")}${state2().data.settings.ai_enabled ? button2("AI로 후속 업무 찾기", `data-ai-meeting="${esc2(meeting.id)}"`, "small") : ""}</div>` + field2("태스크 제목 *", input2("title", "", 'required maxlength="160"'), true) + field2("내용", area2("note", meeting.meeting?.followup, 12e3), true) + field2("담당자", select2("person", state2().data.people, "", "미지정")) + field2("파트", select2("part", state2().data.parts, "", "미지정")) + field2("주간 배정", input2("week", monday(day), dateInput)) + field2("마감일", input2("due", "", dateInput)) + field2("우선순위", select2("priority", priorities2, "미지정")) + field2("목표 마일스톤", select2("milestoneId", milestoneOptions(), "", "미지정")) + field2("업무 유형", select2("workType", ["개발", "운영"], "운영")),
      (values) => rpc2("gs_meeting_task_create", { input: { meeting_id: id, task: {
        ...values,
        week: values.week ? monday(values.week) : null,
        category: values.workType === "운영" ? "기타 운영" : "개발",
        status: "미확정"
      } } }),
      "태스크 만들기"
    );
  }
  function linkShared(id) {
    const shared = scrumItems().find((row) => row.id === id);
    if (!shared) return;
    const meetings = active().filter(canEdit2);
    modal2(
      "스크럼 안건\xB7이슈 연결",
      `<p class="wide">${esc2(shared.title)}</p><div class="wide">${button2("새 회의록에 가져오기", 'id="meetingFromScrum"', "small primary")}</div>` + (meetings.length ? field2("기존 회의록", select2("existing", meetings.map((item) => ({ id: item.id, name: item.title })), "", "선택").replace("<select ", "<select required "), true) : ""),
      meetings.length ? (values) => {
        edit2(meetings.find((item) => item.id === values.existing), shared);
        return null;
      } : void 0,
      "회의록 열기"
    );
    document.getElementById("meetingFromScrum").onclick = () => edit2({}, shared);
  }
  function view(current) {
    const f = state2().filters;
    const scope = f.scope || "all";
    const sort = f.sort || "newest";
    const q = (f.q || "").toLocaleLowerCase();
    const allowed = (item) => {
      const day = recordDate(item);
      return (!f.author || item.createdBy === f.author) && (!f.attendee || item.meeting?.attendees.includes(f.attendee)) && (!f.meetingType || (f.meetingType === "legacy" ? !item.meeting : item.meeting?.type === f.meetingType)) && (scope !== "period" || (!f.from || day && day >= f.from) && (!f.to || day && day <= f.to)) && (!q || [item.title, item.note, item.evidence, ...sections.map(([key]) => item.meeting?.[key])].filter(Boolean).join(" ").toLocaleLowerCase().includes(q));
    };
    const rows = (scope === "week" ? current.filter((item) => item.kind === "회의록") : active()).filter(allowed);
    const evidence = (scope === "week" ? current : state2().project?.records || []).filter((item) => item.kind === "태스크 기록" && allowed(item));
    return hero2("회의록", "논의 내용과 결정 사항을 누적하고 후속 업무를 연결합니다.", false, "PROJECT MEETINGS") + `<form id="filterForm" class="toolbar record-query">
      ${filter2("scope", "회의록 조회 범위", [{ id: "all", name: "전체 기간" }, { id: "week", name: "선택 주간" }, { id: "period", name: "기간 지정" }], scope)}
      ${scope === "period" ? textFilter2("from", "시작일") + textFilter2("to", "종료일") : ""}
      ${filter2("meetingType", "전체 회의 유형", [...typeOptions, { id: "legacy", name: "기존 회의록" }])}
      ${filter2("author", "전체 작성자", state2().data.people)}${filter2("attendee", "전체 참석자", state2().data.people)}
      ${filter2("sort", "정렬", [{ id: "newest", name: "최신순" }, { id: "oldest", name: "오래된순" }], sort)}
      ${searchControls2("제목\xB7본문 검색")}</form>` + (scope !== "week" && state2().projectError ? empty2(state2().projectError) : "") + (scope === "period" && f.from && f.to && f.from > f.to ? empty2("종료일을 시작일 이후로 선택해 주세요.") : panel2("누적 회의록", itemList2(rows, "조건에 맞는 회의록이 없어요.", sort)) + panel2("태스크 기록", itemList2(evidence, "조회할 태스크 기록이 없어요.", sort), button2("\uFF0B 태스크 기록 추가", 'data-add="태스크 기록"')));
  }
  return { view, details, edit: edit2, followup, linkShared };
}
