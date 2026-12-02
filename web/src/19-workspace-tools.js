// Sign-up approval, batch create / update
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

function workInWeek(items, week) {
  return items.filter((item) => item.kind === task && item.week === week && !item.deletedAt);
}
function parseBatch(value) {
  const normalized = value.trim().replace(/\r\n?/g, "\n");
  if (!normalized) return [];
  const separator = /^---[ \t]*$/m;
  const chunks = separator.test(normalized) ? normalized.split(separator) : normalized.split("\n");
  return chunks.filter((chunk) => chunk.trim()).map((chunk) => {
    const [title, ...notes] = chunk.trim().split("\n");
    return { title: title.trim(), note: notes.join("\n").trim() };
  });
}
function initWorkspaceTools(ui) {
  const { rpc: rpc2, esc: esc2, button: button2, field: field2, input: input2, select: select2, area: area2, modal: modal2, getState, today: today2, canEdit: canEdit2, render: render2 } = ui;
  let queue = [], queueError = "";
  const data = () => getState().data;
  const addBatchButton = () => button2("일괄 등록", 'id="batchCreate"') + button2("태스크 일괄 수정", 'id="batchUpdate"');
  const signupButton = (id) => `data-signup="${esc2(id)}"`;
  function signupView() {
    const pending = queue.filter((q) => q.status === "pending").length;
    const rows = queue.map((q) => `<tr><td>${esc2(q.email)}</td><td>${q.confirmed ? "이메일 인증 완료" : "이메일 인증 대기"}</td>
      <td>${{ active: "활성", pending: "승인 대기", rejected: "반려" }[q.status]}</td><td>${q.status === "active" ? "" : button2(q.status === "rejected" ? "다시 열기" : "처리", signupButton(q.id))}</td></tr>`).join("");
    return ui.panel("가입 승인 \xB7 대기 " + pending + "건", queueError ? `<p class="meta">${esc2(queueError)}</p>` : rows ? `<div class="table-wrap"><table><thead><tr><th>가입 이메일</th><th>이메일 인증</th><th>상태</th><th>처리</th></tr></thead><tbody>${rows}</tbody></table></div>` : ui.empty("확인할 가입 요청이 없어요."));
  }
  let syncId = 0;
  async function loadQueue() {
    const id = ++syncId;
    try {
      const next = await rpc2("gs_signup_queue");
      if (id !== syncId) return;
      if (JSON.stringify(next) !== JSON.stringify(queue) || queueError) {
        queue = next;
        queueError = "";
        render2();
      }
    } catch (error) {
      if (id === syncId && queueError !== error.message) {
        queueError = error.message;
        render2();
      }
    }
  }
  function reset() {
    syncId++;
    queue = [];
    queueError = "";
  }
  function decide(id) {
    const request = queue.find((entry) => entry.id === id);
    if (!request) return;
    const slots = data().people.filter((p) => p.access_role === "member" && !p.active && (!p.email || p.email === request.email.toLowerCase()));
    const decisions = [
      ...request.confirmed && slots.length ? [{ id: "approve", name: "팀원 자리 연결 및 승인" }] : [],
      ...request.status === "pending" ? [{ id: "reject", name: "반려" }] : []
    ];
    modal2(
      "가입 요청 처리",
      `<p class="wide">${esc2(request.email)} \xB7 ${request.confirmed ? "이메일 인증 완료" : "이메일 인증 대기"}</p>` + (!slots.length ? '<p class="meta wide">연결 가능한 팀원 자리가 없어요. 팀원 설정을 확인해 주세요.</p>' : "") + (decisions.length ? field2("처리", select2("decision", decisions, decisions[0].id), true) + (slots.length ? field2("팀원 자리", select2("slot", slots, "", "선택"), true) : "") : ""),
      decisions.length ? (values) => {
        const slot = slots.find((entry) => entry.id === values.slot);
        if (values.decision === "approve" && !slot) throw Error("팀원 자리를 선택해 주세요.");
        return rpc2("gs_signup_decide", { input: { user_id: id, decision: values.decision, slot: slot?.id, version: slot?.version } });
      } : null
    );
  }
  function batchCreate() {
    const { week, filters, screen } = getState();
    const { parts, people, items } = data();
    const milestoneOptions = ui.milestoneOptions();
    const defaultWeek = filters.scope === "unassigned" ? "" : week;
    const known = [...items, ...getState().project?.tasks || []];
    const team = screen === "people";
    function initial(values = {}) {
      modal2(
        "태스크 일괄 등록",
        field2("기준 주 (비우면 미배정)", input2("week", values.week ?? defaultWeek, 'type="date"')) + (milestoneOptions.length ? field2("공통 목표 마일스톤", select2("milestoneId", milestoneOptions, values.milestoneId, "미지정")) : "") + field2("공통 업무 유형", select2("workType", ["개발", "운영"], values.workType || "개발")) + field2("공통 담당 파트", select2("part", parts, values.part ?? (team ? filters.cross : filters.group), "미지정")) + field2("공통 담당 팀원", select2("person", people, values.person ?? (team ? filters.group : filters.cross), "미지정")) + field2("공통 업무 분류", select2("category", ui.categories, values.category || "개발")) + field2("공통 우선순위", select2("priority", ui.priorities, values.priority || "미지정")) + '<p class="meta wide">한 줄에 제목 하나씩 적어 주세요. 설명도 함께 넣을 때는 제목 다음 줄부터 적고, 태스크 사이에 ---를 한 줄에 단독으로 넣어 주세요.</p>' + field2("제목 및 업무 설명 *", area2("bulk", values.bulk, 65e3).replace("<textarea ", "<textarea required "), true),
        (draft) => {
          const entries = parseBatch(draft.bulk);
          if (!entries.length || entries.length > 50) throw Error("태스크를 1~50개 입력해 주세요.");
          if (entries.some((e) => e.title.length > 160 || e.note.length > 12e3)) throw Error("제목 160자, 설명 12,000자까지 입력할 수 있어요.");
          preview(draft, entries);
          return null;
        },
        "미리보기"
      );
    }
    function preview(draft, entries) {
      const token = crypto.randomUUID();
      const chosenWeek = draft.week ? monday(draft.week) : null;
      const existing = new Set(workInWeek(known, chosenWeek).filter((p) => (p.part || "") === (draft.part || "") && (p.person || "") === (draft.person || "")).map((p) => p.title.trim().toLocaleLowerCase()));
      modal2(
        "일괄 등록 미리보기",
        `<p class="meta wide">${entries.length}건 \xB7 기준 주 ${esc2(chosenWeek || "미배정")} \xB7 각 제목과 설명을 수정할 수 있어요.</p>` + entries.map((entry, i2) => field2(i2 + 1 + "번째 제목 *", input2("title" + i2, entry.title, 'required maxlength="160"'), true) + field2("업무 설명", area2("note" + i2, entry.note, 12e3), true)).join("") + `<div class="wide">${button2("입력으로 돌아가기", 'id="batchBack"')}</div>`,
        async (values) => {
          const seen = new Set(existing);
          const rows = entries.map((_, i2) => {
            const title = values["title" + i2].trim();
            const key = title.toLocaleLowerCase();
            if (!title || seen.has(key)) throw Error(i2 + 1 + "번째 제목을 확인해 주세요. 같은 주\xB7파트\xB7담당자에 중복되는 태스크가 있어요.");
            seen.add(key);
            return {
              title,
              note: values["note" + i2],
              week: chosenWeek,
              date: !chosenWeek || monday(today2()) === chosenWeek ? today2() : chosenWeek,
              part: draft.part,
              person: draft.person,
              workType: draft.workType,
              category: draft.category,
              priority: draft.priority,
              milestoneId: draft.milestoneId,
              status: "미확정"
            };
          });
          await rpc2("gs_task_batch", { input: { action: "create", request_id: token, entries: rows } });
          return { week: chosenWeek };
        }
      );
      document.getElementById("batchBack").onclick = () => {
        const form = document.getElementById("editorForm");
        const current = entries.map((_, i2) => [form.elements["title" + i2].value, form.elements["note" + i2].value].filter(Boolean).join("\n"));
        initial({ ...draft, bulk: current.join("\n---\n") });
      };
    }
    initial();
  }
  function batchUpdate() {
    const { week, filters, project } = getState();
    const scope = filters.scope || "project";
    const entries = scopedTasks(scope, project?.tasks || [], workInWeek(data().items, week)).filter(canEdit2).sort((a, b) => a.title.localeCompare(b.title, "ko"));
    if (!entries.length) return modal2("태스크 일괄 수정", '<p class="wide">이 주에 수정할 수 있는 태스크가 없어요.</p>');
    const key = crypto.randomUUID();
    modal2(
      "태스크 일괄 수정",
      `<p class="meta wide">현재 조회 범위에서 수정할 수 있는 태스크를 최대 50건 선택해 주세요.</p><fieldset class="wide task-picks"><legend>변경할 태스크</legend>${entries.map((e) => `<label><input name="tasks" type="checkbox" value="${esc2(e.id)}"><span>${esc2(e.title)} \xB7 ${esc2(e.status)} \xB7 ${esc2(e.week || "주차 미배정")}</span></label>`).join("")}</fieldset>` + field2("새 상태", select2("status", ui.statuses, "", "현재 상태 유지")) + field2("새 담당자", select2("person", [{ id: "-", name: "담당 없음" }, ...data().people], "", "현재 담당 유지")) + (project ? field2("새 목표 마일스톤", select2(
        "milestoneId",
        [{ id: "-", name: "마일스톤 미지정" }, ...ui.milestoneOptions()],
        "",
        "현재 마일스톤 유지"
      )) : "") + field2("근거 메모 (확정\xB7완료에 필요할 수 있어요)", input2("evidence", "", 'maxlength="500"'), true),
      async (values, form) => {
        const selected = form.getAll("tasks");
        if (!selected.length || selected.length > 50) throw Error("태스크를 1~50개 선택해 주세요.");
        if (!values.status && !values.person && !values.milestoneId) throw Error("변경할 상태, 담당자 또는 마일스톤을 선택해 주세요.");
        const rows = selected.map((id) => ({
          id,
          version: entries.find((entry) => entry.id === id).version,
          status: values.status,
          person: values.person === "-" ? "" : values.person || void 0,
          evidence: values.evidence,
          milestoneId: values.milestoneId === "-" ? "" : values.milestoneId || void 0
        }));
        await rpc2("gs_task_batch", { input: { action: "update", request_id: key, entries: rows } });
        return {};
      }
    );
  }
  return { addBatchButton, batchCreate, batchUpdate, decide, signupView, loadQueue, reset };
}
