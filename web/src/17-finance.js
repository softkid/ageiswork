// Budget / accounting UI
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var tabs = {
  overview: "개요",
  requests: "지출 요청",
  receipts: "증빙",
  assets: "자산",
  subscriptions: "구독",
  settlement: "정산"
};
var teamFund = "팀 공용 예산";
var roundStatus = { scheduled: "지급 예정", paid: "지급 완료" };
var subscriptionState = { active: "이용 중", paused: "일시 중지", ended: "이용 종료" };
var reviewable = /* @__PURE__ */ new Set(["pending", "on_hold"]);
var plannedStatus = (status) => reviewable.has(status) || status === "approved";
var expenseCategories = { ...financeCategories, reserve: "예비비" };
var statusTone2 = {
  pending: "draft",
  on_hold: "wait",
  approved: "active",
  purchased: "active",
  awaiting: "wait",
  review: "active",
  revise: "late",
  settled: "good",
  rejected: "late",
  refunded: "wait"
};
var purchaseActions = {
  pending: [["approve", "승인"], ["hold", "보류"], ["reject", "반려"], ["cancel", "신청 취소"]],
  on_hold: [["approve", "승인"], ["reject", "반려"], ["cancel", "신청 취소"]],
  approved: [["purchase", "구매 완료 등록"], ["cancel", "신청 취소"]],
  purchased: [["await", "증빙 대기로 이동"], ["submit", "증빙 제출"], ["refund", "환불 등록"]],
  awaiting: [["submit", "증빙 제출"], ["refund", "환불 등록"]],
  review: [["revise", "보완 요청"], ["settle", "정산 완료"], ["refund", "환불 등록"]],
  revise: [["submit", "보완 자료 재제출"], ["refund", "환불 등록"]],
  settled: [["refund", "환불 등록"]],
  refunded: [["refund", "추가 환불 등록"]]
};
var managedActions = /* @__PURE__ */ new Set(["approve", "hold", "reject", "revise", "settle", "refund"]);
var number = new Intl.NumberFormat("ko-KR");
var money = (value) => value == null ? "\u2014" : isEn() ? "₩" + number.format(value) : number.format(value) + "원";
var choices = (dictionary) => Object.entries(dictionary).map(([id, name]) => ({ id, name }));
var canUpload = (purchase, manager) => !purchase.retired_kind && (["purchased", "awaiting", "revise"].includes(purchase.status) || manager && ["review", "settled"].includes(purchase.status));
var recordActions = {
  delete: "논리 삭제",
  archive: "보관",
  restore: "복원",
  purge: "영구 삭제",
  undo_approval: "승인 취소",
  undo_settlement: "정산 취소",
  correct_payment: "결제 정정"
};
var auditLabels = { ...recordActions, receipt_remove: "증빙 삭제", receipt_reopen: "증빙 재검수" };
var receiptFormats = "PNG, JPG, JPEG, PDF \xB7 파일당 10 MiB \xB7 구매 건당 최대 30개";
var filenamePart = (value) => String(value || "").replace(/[<>:"/\\|?*\x00-\x1f]/gu, "_").trim().slice(0, 70) || "미기록";
var shortDate = (value) => value ? seoulDate(value) : "";
function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 3e4);
}
async function fileData(receipt) {
  const { data, error } = await receiptStorage.download(receipt.storage_path);
  if (error) throw new Error("증빙 다운로드에 실패했어요. 권한과 연결을 확인해 주세요.");
  return data;
}
async function makeZip(entries, name) {
  const chunks = [];
  const zip = new Zip((error, data) => {
    if (error) throw error;
    chunks.push(data);
  });
  for (const [path, body] of entries) {
    const entry = new ZipPassThrough(path);
    zip.add(entry);
    const content = typeof body === "function" ? await body() : body;
    if (content instanceof Blob) {
      for await (const bytes of content.stream()) entry.push(bytes);
      entry.push(new Uint8Array(), true);
    } else {
      entry.push(strToU8(content), true);
    }
  }
  zip.end();
  download(new Blob(chunks, { type: "application/zip" }), name);
}
function initFinance(ui) {
  const { rpc: rpc2, esc: esc2, button: button2, badge: badge2, panel: panel2, empty: empty2, field: field2, input: input2, select: select2, area: area2, check: check2, modal: modal2, getWorkspace, today: today2, render: render2 } = ui;
  let data = null, activeTab = "overview", criteria = {}, error = "", request = 0;
  const selectedExpenses = /* @__PURE__ */ new Map();
  const financeButton = (label, action, id = "", style = "small") => button2(label, `data-finance="${action}" data-fid="${esc2(id)}"`, style);
  const name = (id) => getWorkspace()?.people.find((person) => person.id === id)?.name || "미지정";
  const part = (id) => getWorkspace()?.parts.find((entry) => entry.id === id)?.name || "미지정";
  const productLink = (url) => url && /^https?:\/\//i.test(url) ? `<a href="${esc2(url)}" target="_blank" rel="noopener noreferrer">구매 링크</a>` : "\u2014";
  const member = () => getWorkspace()?.viewer.id;
  const participants = () => getWorkspace().people.filter((person) => person.active);
  const simpleInput = (key, value, attrs) => input2(key, value, attrs);
  const wonInput = (key, value = "", min = 1) => simpleInput(key, value, `type="number" min="${min}" max="1000000000" step="1" required`);
  const dateInput = (key, value = "", required = false) => simpleInput(key, value, `type="date" ${required ? "required" : ""}`);
  const status = (p) => badge2(financeStatus[p.status], statusTone2[p.status]) + (p.retired_kind === "archived" ? badge2("보관") : "");
  const own = (p) => data.manager || [p.applicant, p.purchaser].includes(member());
  const managesRequest = (p) => data.manager || p.applicant === member();
  const budgetName = (p) => budgetCategories[p.budget_category];
  const purchaseFor = (id) => data.retired?.find((p) => p.id === id) || data.purchases.find((p) => p.id === id);
  const receiptsFor = (id) => data.receipts.filter((r) => r.purchase_id === id);
  const rowTable = (head2, rows) => rows.length ? `<div class="table-wrap"><table class="finance-items"><thead><tr>${head2.map((cell) => `<th scope="col">${esc2(cell)}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : empty2("표시할 내역이 없어요.");
  const moneyText = (value) => `<span class="money">${esc2(money(value))}</span>`;
  const purchaseName = (p) => `<strong>${esc2(p.title)}</strong><span class="meta">${esc2([p.vendor, financeCategories[p.category]].filter(Boolean).join(" \xB7 "))}</span>`;
  const detailsButton = (p) => financeButton("상세", "detail", p.id, "small ghost");
  const commonRows = (items) => items.map((p) => [
    purchaseName(p),
    esc2(name(p.purchaser)),
    moneyText(p.estimate),
    moneyText(p.actual != null ? purchaseAmounts(p).spent : null),
    status(p),
    detailsButton(p)
  ]);
  const requestTable = (items) => rowTable(["구매 항목", "구매 담당", "예상 결제", "실제 지출", "상태", "기록"], commonRows(items));
  function stats() {
    const t = summarizeFunding(data.purchases, data.pool);
    const cards = [
      ["planned", "총 지원 예정액", t.planned],
      ["paid", "누적 지급액", t.paid],
      ["unpaid", "미지급 예정액", t.unpaid],
      ["available", "현재 가용 예산", t.available],
      ["spent", "실제 지출액", t.spent],
      ["reserved", "승인된 구매 예정액", t.reserved],
      ["pending", "승인 대기 신청액", t.pending],
      ["projectRemaining", "전체 프로젝트 잔여 예산", t.projectRemaining]
    ];
    return `<div class="stats finance-stats">${cards.map(([key, label, value]) => `<div class="stat" data-balance="${key}">
      <span class="stat-label">${label}</span><strong>${moneyText(value)}</strong></div>`).join("")}</div>`;
  }
  function overview() {
    const { allocations, rounds, total } = data.pool;
    const rows = Object.entries(budgetCategories).map(([id, label]) => {
      const allocation = allocations[id];
      const used = summarizeFinance(data.purchases.filter((p) => p.budget_category === id), allocation);
      return [esc2(label), moneyText(allocation), moneyText(used.spent), moneyText(used.reserved), moneyText(used.available)];
    });
    const unallocated = total - Object.values(allocations).reduce((sum, amount) => sum + amount, 0);
    const unscheduled = total - rounds.reduce((sum, round) => sum + round.amount, 0);
    let cumulativePaid = 0;
    const received = [...rounds].filter((round) => round.status === "paid").sort((a, b) => a.received_on.localeCompare(b.received_on) || a.round_no - b.round_no);
    const paidTo = new Map(received.map((round) => [round.id, cumulativePaid += round.amount]));
    const roundRows = rounds.map((round) => [
      esc2(round.round_no + "차"),
      esc2(round.scheduled_on || "미정"),
      esc2(round.received_on || "\u2014"),
      moneyText(round.amount),
      moneyText(paidTo.get(round.id)),
      badge2(roundStatus[round.status], round.status === "paid" ? "good" : "wait"),
      ...data.manager ? [financeButton("수정", "round-edit", round.id)] : []
    ]);
    const through = shift(today2(), data.settings.reminder_days);
    const reminders = data.subscriptions.filter((s) => s.state === "active").flatMap((s) => [["다음 결제", s.next_date], ["종료", s.end_date]].filter(([, date]) => date && date <= through).map(([label, date]) => [esc2(s.title), esc2(label), esc2(date), date < today2() ? "확인 필요" : "예정"]));
    return panel2(
      "지원금 지급 회차",
      rowTable(["회차", "예정일", "실제 지급일", "지급액", "누적 지급액", "상태", ...data.manager ? ["관리"] : []], roundRows) + `<p class="meta">마지막 지급 회차까지 합산한 현재 가용액 ${moneyText(summarizeFunding(data.purchases, data.pool).available)} \xB7 미사용액은 다음 회차로 이월됩니다.${unscheduled ? ` \xB7 회차 미편성 ${moneyText(unscheduled)}` : ""}</p>`,
      data.manager ? financeButton("\uFF0B 지급 회차 추가", "round-new") : ""
    ) + panel2(
      "프로젝트 카테고리별 예산",
      rowTable(["예산 카테고리", "배정액", "실제 지출", "승인된 구매 예정", "배정 잔여"], rows) + `<p class="meta">미배정 ${moneyText(unallocated)} \xB7 배정 잔여는 프로젝트 전체 배정액에서 실제 지출과 미집행 승인액을 차감한 금액입니다.</p>
        ${data.settings.policy ? `<div class="item"><strong>팀 정산 기준</strong><p>${esc2(data.settings.policy)}</p></div>` : ""}`,
      data.manager ? financeButton("예산 배정\xB7정산 설정", "budget") + (data.admin ? financeButton("회계 권한", "role") : "") : ""
    ) + panel2("다가오는 구독 일정", rowTable(["서비스", "일정", "날짜", "확인"], reminders)) + panel2("처리 대기", requestTable(data.purchases.filter((p) => !p.retired_kind && ["pending", "on_hold", "awaiting", "review", "revise", "purchased"].includes(p.status)).slice(0, 8))) + panel2("최근 구매 기록", requestTable(data.purchases.filter((p) => !p.retired_kind).slice(0, 8)));
  }
  function filterForm(items) {
    const filterSelect = (key, label, catalog) => field2(label, select2(key, catalog, criteria[key], "전체"));
    return `<form id="financeFilter" class="toolbar">${field2("검색", simpleInput("q", criteria.q, 'type="search" placeholder="이름\xB7구매처"'))}
      ${items.includes("member") ? filterSelect("member", "팀원", getWorkspace().people) : ""}
      ${items.includes("applicant") ? filterSelect("applicant", "신청자", getWorkspace().people) : ""}
      ${items.includes("purchaser") ? filterSelect("purchaser", "구매자", getWorkspace().people) : ""}
      ${items.includes("category") ? filterSelect("category", "구매 분류", choices(financeCategories)) : ""}
      ${items.includes("budget") ? filterSelect("budget_category", "예산 카테고리", choices(budgetCategories)) : ""}
      ${items.includes("month") ? field2("월 (구매일\xB7신청일)", simpleInput("month", criteria.month, 'type="month"')) : ""}
      ${items.includes("expenseStatus") ? field2("승인 상태", select2("status", [
      { id: "planning", name: "구매 예정 전체" },
      { id: "all", name: "전체 상태" },
      ...choices(financeStatus)
    ], criteria.status || "planning")) : ""}
      ${items.includes("status") ? filterSelect("status", "상태", choices(financeStatus)) : ""}
      ${items.includes("settlement") ? filterSelect("settlement", "정산 상태", [{ id: "unsettled", name: "미정산" }, { id: "settled", name: "정산 완료" }]) : ""}
      ${items.includes("period") ? field2("시작일", dateInput("from", criteria.from)) + field2("종료일", dateInput("to", criteria.to)) : ""}
      <button class="small">검색</button>${financeButton("초기화", "clear", "", "small ghost")}</form>`;
  }
  function filtered() {
    const query = (criteria.q || "").toLocaleLowerCase();
    return data.purchases.filter((p) => {
      const date = p.purchased_on || shortDate(p.created_at);
      const amounts = purchaseAmounts(p);
      return (activeTab === "settlement" || !p.retired_kind) && (!query || [p.title, p.vendor, p.purpose, p.license].some((value) => value?.toLocaleLowerCase().includes(query))) && (!criteria.member || [p.applicant, p.purchaser, p.assignee].includes(criteria.member)) && (!criteria.category || p.category === criteria.category) && (!criteria.status || criteria.status === "all" || (criteria.status === "planning" ? plannedStatus(p.status) : p.status === criteria.status)) && (!criteria.applicant || p.applicant === criteria.applicant) && (!criteria.purchaser || p.purchaser === criteria.purchaser) && (!criteria.budget_category || p.budget_category === criteria.budget_category) && (!criteria.month || date.slice(0, 7) === criteria.month) && (!criteria.from || date >= criteria.from) && (!criteria.to || date <= criteria.to) && (!criteria.settlement || (criteria.settlement === "settled" ? Boolean(p.settled_at) : amounts.unsettled > 0 && !p.settled_at));
    });
  }
  function updateBulkButton() {
    const control = document.getElementById("bulkExpenseApproval");
    if (!control) return;
    control.disabled = !selectedExpenses.size;
    control.textContent = selectedExpenses.size ? "선택 " + selectedExpenses.size + "건 승인" : "선택 승인";
  }
  document.addEventListener("change", (event) => {
    const picker = event.target.closest("input[data-expense-select]");
    if (!picker || !data?.manager) return;
    const id = picker.dataset.expenseSelect;
    if (picker.checked) selectedExpenses.set(id, Number(picker.dataset.version));
    else selectedExpenses.delete(id);
    updateBulkButton();
  });
  function requests() {
    const items = filtered().filter((p) => criteria.status || plannedStatus(p.status));
    const counted = items.filter((p) => !["rejected", "cancelled"].includes(p.status));
    const total = counted.reduce((sum, p) => sum + p.estimate, 0);
    const approved = counted.reduce((sum, p) => sum + (p.approved_at ? p.estimate : 0), 0);
    const rows = items.map((p) => [
      ...data.manager ? [reviewable.has(p.status) ? `<input type="checkbox" data-expense-select="${esc2(p.id)}" data-version="${p.version}"
        aria-label="${esc2(p.title)} 승인 선택" ${selectedExpenses.has(p.id) ? "checked" : ""}>` : "\u2014"] : [],
      `<strong>${esc2(p.title)}</strong><span class="meta">${esc2(shortDate(p.created_at))}</span>`,
      `${esc2(name(p.applicant))}<span class="meta">${esc2(part(p.part_id))}</span>`,
      esc2(p.budget_category === "reserve" ? "예비비" : financeCategories[p.category]),
      moneyText(p.estimate),
      productLink(p.url),
      `<span class="expense-purpose">${esc2(p.purpose)}</span>`,
      status(p),
      detailsButton(p) + (managesRequest(p) && reviewable.has(p.status) ? financeButton("수정", "edit-request", p.id) : "")
    ]);
    const count = selectedExpenses.size;
    const approval = data.manager ? button2(
      count ? "선택 " + count + "건 승인" : "선택 승인",
      `id="bulkExpenseApproval" data-finance="bulk" ${count ? "" : "disabled"}`,
      "small primary"
    ) : "";
    const table = rowTable([...data.manager ? ["선택"] : [], "에셋 / 서비스", "신청자\xB7파트", "카테고리", "예상 비용", "구매 링크", "사용 목적", "승인 상태", "관리"], rows);
    return filterForm(["applicant", "category", "budget", "expenseStatus", "month"]) + panel2(
      "팀 구매 예정 목록",
      `<div class="expense-sums"><div><span>신청 금액 합계</span><strong>${moneyText(total)}</strong></div>
        <div><span>승인 금액 합계</span><strong>${moneyText(approved)}</strong></div></div>
        <div class="expense-table${data.manager ? " with-selection" : ""}">${table}</div>`,
      approval + financeButton("구매 완료 건 사후 등록", "retrospective")
    );
  }
  function receipts() {
    const items = filtered().filter((p) => p.approved_at && p.actual != null && (own(p) || receiptsFor(p.id).length));
    return filterForm(["status"]) + panel2("구매 건별 영수증 및 증빙", rowTable(
      ["구매 항목", "실제 지출", "상태", "열람 가능한 증빙", "작업"],
      items.map((p) => [
        purchaseName(p),
        moneyText(p.actual - p.refund),
        status(p),
        esc2(receiptsFor(p.id).length + "개"),
        detailsButton(p) + (own(p) && canUpload(p, data.manager) ? financeButton("증빙 추가", "upload", p.id) : "")
      ])
    ));
  }
  function assets() {
    const items = filtered().filter((p) => p.category === "asset" && p.actual != null && p.approved_at);
    return filterForm([]) + panel2("에셋 구매 대장", rowTable(
      ["에셋", "구매일\xB7금액", "구매\xB7사용 담당", "활용 파트", "라이선스", "프로젝트 적용", "연결"],
      items.map((p) => [
        purchaseName(p),
        esc2(p.purchased_on) + "<br>" + moneyText(p.actual - p.refund),
        esc2(name(p.purchaser)) + " \xB7 " + esc2(name(p.assignee)),
        esc2(part(p.part_id)),
        esc2(p.license || "미기록"),
        p.applied ? "적용 완료" : "미적용",
        detailsButton(p) + (data.manager ? financeButton("대장 수정", "asset", p.id) : "")
      ])
    ));
  }
  function subscriptions() {
    const subList = data.subscriptions.map((s) => {
      const cycles = data.purchases.filter((p) => p.subscription_id === s.id).sort((a, b) => b.subscription_cycle.localeCompare(a.subscription_cycle));
      const seed = purchaseFor(s.id);
      return panel2(
        s.title,
        `<p class="meta">${esc2(s.plan)} \xB7 ${esc2(subscriptionState[s.state])} \xB7 ${moneyText(s.amount)}</p>
        <p>${esc2(s.purpose)}</p><p class="meta">이용 ${esc2(name(s.assignee))} \xB7 결제 ${esc2(name(s.purchaser))}
        \xB7 ${esc2(s.start_date)} ~ ${esc2(s.end_date || "미정")} \xB7 다음 결제 ${esc2(s.next_date || "미정")} \xB7 자동 갱신 ${s.auto_renew ? "사용" : "미사용"}</p>
        ${s.notes ? `<div class="item"><p>${esc2(s.notes)}</p></div>` : ""}
        ${rowTable(["결제 회차", "구매 항목", "실제 지출", "상태", "증빙"], cycles.map((p) => [
          esc2(p.subscription_cycle),
          purchaseName(p),
          moneyText(purchaseAmounts(p).spent),
          status(p),
          detailsButton(p)
        ]))}`,
        (data.manager ? financeButton("구독 수정", "subscription", s.id) : "") + (s.state === "active" && (data.manager || [s.purchaser, s.assignee].includes(member())) && seed ? financeButton("결제 회차 신청", "cycle", s.id) : "")
      );
    });
    const single = data.purchases.filter((p) => p.category === "ai" && !p.subscription_id);
    return subList.join("") + panel2("일회성 AI 구매", rowTable(
      ["구매 항목", "실제 지출", "상태", "작업"],
      single.map((p) => [purchaseName(p), moneyText(purchaseAmounts(p).spent), status(p), detailsButton(p) + (data.manager && p.approved_at && !["cancelled", "rejected", "refunded"].includes(p.status) ? financeButton("구독으로 관리", "subscription-new", p.id) : "")])
    ));
  }
  function settlement() {
    const items = filtered();
    const sum = summarizeFinance(items, data.pool.total);
    const buyers = Array.from(new Set(items.map((p) => p.purchaser)));
    const rows = buyers.map((id) => {
      const total = summarizeFinance(items.filter((p) => p.purchaser === id), data.pool.total);
      return [esc2(name(id)), moneyText(total.spent), moneyText(total.settled), moneyText(total.unsettled)];
    });
    const controls = data.manager ? `<div class="row">${financeButton("CSV 다운로드", "csv")}${financeButton("증빙 ZIP 다운로드", "zip")}${financeButton("정산 요약 인쇄\xB7PDF", "print")}</div>` : "";
    return filterForm(["purchaser", "category", "budget", "settlement", "month", "period"]) + panel2("구매자별 지출\xB7정산", rowTable(["구매자", "실제 지출", "정산 완료", "미정산"], rows)) + panel2("정산 내역", `<p class="meta">${items.length}건 \xB7 실제 지출 ${moneyText(sum.spent)} \xB7 정산 완료 ${moneyText(sum.settled)} \xB7 미정산 ${moneyText(sum.unsettled)}</p>` + rowTable(["구매 항목", "구매일", "구매자", "예산 카테고리", "실제 지출", "정산 상태", "증빙"], items.map((p) => [
      purchaseName(p),
      esc2(p.purchased_on || "\u2014"),
      esc2(name(p.purchaser)),
      esc2(budgetName(p)),
      moneyText(p.actual != null ? purchaseAmounts(p).spent : null),
      status(p),
      detailsButton(p)
    ])), controls);
  }
  function view() {
    if (!data) return panel2("예산\xB7회계 관리", (error ? empty2(error) : loader("회계 기록을 불러오는 중이에요.")), error ? financeButton("다시 시도", "refresh") : "");
    const views = { overview, requests, receipts, assets, subscriptions, settlement, retired };
    return `<section class="hero"><div class="section-code">FINANCE / BUDGET CONTROL</div><h1>예산\xB7회계 관리</h1><p>${teamFund} \xB7 구매 신청부터 증빙 제출과 정산까지 관리합니다.</p></section>
      ${hasModule("runway") ? runwayCard(data) : ""}${stats()}<p class="meta finance-balance-note">현재 가용 예산은 누적 지급액에서, 전체 프로젝트 잔여 예산은 총 지원 예정액에서 실제 지출과 미집행 승인액을 뺀 금액입니다. 승인 대기 신청액에는 보류 건이 포함됩니다.</p><nav class="finance-tabs" aria-label="회계 메뉴">${Object.entries(data.manager && data.retired ? { ...tabs, retired: "삭제\xB7보관" } : tabs).map(([id, label]) => button2(label, `data-finance="tab" data-fid="${id}" aria-pressed="${id === activeTab}"`)).join("")}</nav>${views[activeTab]()}`;
  }
  async function load(force = false) {
    const id = ++request;
    try {
      const next = await rpc2("gs_finance_snapshot");
      if (id !== request) return;
      if (!next?.pool) throw Error("팀 공용 예산을 표시하려면 지원금 회차 마이그레이션을 먼저 적용해 주세요.");
      if (force || JSON.stringify(next) !== JSON.stringify(data)) {
        data = next;
        error = "";
        render2();
      }
    } catch (failure) {
      if (id !== request) return;
      if (force || !data) {
        error = failure.message;
        render2();
      }
    }
  }
  function reset() {
    request++;
    data = null;
    criteria = {};
    activeTab = "overview";
    error = "";
    selectedExpenses.clear();
  }
  const submit = (name2, values) => rpc2(name2, { input: values });
  function expenseRequest(p) {
    const viewer = getWorkspace().people.find((person) => person.id === member());
    const parts = getWorkspace().parts;
    const normalize = (value) => value.trim().toLocaleLowerCase();
    const matches = (labels2) => {
      const names = new Set((labels2 || []).map(normalize));
      return parts.filter((entry) => names.has(normalize(entry.name)));
    };
    const development = matches(viewer?.development);
    const suggested = development.length ? development : matches(viewer?.operations);
    const options2 = [...suggested, ...parts.filter((entry) => !suggested.includes(entry))];
    const selectedPart = p ? p.part_id : suggested.length === 1 ? suggested[0].id : "";
    const category = p?.budget_category === "reserve" ? "reserve" : p?.category || "asset";
    const id = p?.id || crypto.randomUUID();
    modal2(
      p ? "지출 신청 수정" : "지출 사전 공유 및 승인 신청",
      `<p class="meta wide">신청자 ${esc2(p ? name(p.applicant) : name(member()))} \xB7 신청일 ${esc2(p ? shortDate(p.created_at) : today2())}</p>` + field2("에셋 / 서비스명 *", input2("title", p?.title, 'required maxlength="240"'), true) + field2("담당 파트", select2("part_id", options2, selectedPart, "미지정")) + field2("카테고리", select2("category", choices(p?.subscription_id ? { ai: financeCategories.ai } : expenseCategories), p?.subscription_id ? "ai" : category)) + field2("예상 비용 (원) *", wonInput("estimate", p?.estimate)) + field2("구매 링크", input2("url", p?.url, 'type="url" maxlength="1500" placeholder="https://"')) + field2("사용 목적 *", area2("purpose", p?.purpose, 4e3).replace("<textarea ", "<textarea required "), true) + field2("자유 메모", area2("notes", p?.notes, 4e3), true),
      async (values) => {
        const chosen = values.category;
        const payload = {
          ...values,
          id,
          category: chosen === "reserve" ? category === "reserve" && p ? p.category : "other" : chosen,
          budget_category: chosen === "reserve" ? "reserve" : chosen === category || p?.subscription_id ? p?.budget_category : void 0
        };
        const record = await submit(
          p ? "gs_finance_transition" : "gs_finance_create",
          p ? { ...payload, version: p.version, action: "edit_request" } : payload
        );
        selectedExpenses.delete(id);
        if (!p) {
          activeTab = "requests";
          criteria = {};
          selectedExpenses.clear();
        }
        return record;
      }
    );
  }
  function bulkApproval() {
    const entries = [...selectedExpenses].map(([id, version5]) => ({ id, version: version5, purchase: purchaseFor(id) }));
    if (!entries.length) return;
    if (entries.length > 50) throw Error("한 번에 최대 50건을 선택할 수 있어요.");
    if (entries.some((entry) => !entry.purchase || !reviewable.has(entry.purchase.status) || entry.purchase.version !== entry.version)) {
      selectedExpenses.clear();
      render2();
      throw Error("선택한 신청이 변경됐어요. 최신 목록에서 다시 선택해 주세요.");
    }
    const amount = entries.reduce((sum, entry) => sum + (entry.purchase.actual ?? entry.purchase.estimate), 0);
    const available = summarizeFunding(data.purchases, data.pool).available;
    modal2(
      "지출 신청 일괄 승인",
      `<div class="wide"><p>${entries.length}건 \xB7 ${moneyText(amount)}</p><ul class="expense-review-list">
        ${entries.map(({ purchase: p }) => `<li>${esc2(p.title)} \xB7 ${moneyText(p.actual ?? p.estimate)}</li>`).join("")}</ul></div>` + (amount > available ? `<p class="error wide">현재 가용 예산 ${moneyText(available)}을 초과합니다. 누적 지급액과 승인 내역을 확인해 주세요.</p>` : "") + field2("공통 의견 (선택)", area2("reason", "", 2e3), true),
      async (values) => {
        const saved = await submit("gs_finance_bulk_approve", { reason: values.reason, requests: entries.map(({ id, version: version5 }) => ({ id, version: version5 })) });
        selectedExpenses.clear();
        return saved;
      },
      "일괄 승인"
    );
  }
  function createRequest(subscription) {
    if (!data) return;
    const source = subscription ? purchaseFor(subscription.id) : null;
    const p = source ? { ...source, purchaser: subscription.purchaser, assignee: subscription.assignee, estimate: subscription.amount, purpose: subscription.purpose } : null;
    const token = crypto.randomUUID();
    modal2(
      subscription ? "결제 회차 신청" : "구매 완료 건 사후 등록",
      `<p class="meta wide">신청자 ${esc2(name(member()))} \xB7 요청일 ${esc2(today2())} \xB7 ${teamFund} \xB7 * 필수</p>` + field2("구매 항목 *", simpleInput("title", p?.title, 'required maxlength="240"'), true) + field2("구매 분류 *", select2("category", choices(financeCategories), p?.category || "asset")) + field2("구매처 *", simpleInput("vendor", p?.vendor, 'required maxlength="160"')) + field2("상품 링크", simpleInput("url", p?.url, 'type="url" maxlength="1500" placeholder="https://"'), true) + field2("예상 결제 금액 (원) *", wonInput("estimate", p?.estimate)) + field2("외화 통화 코드", simpleInput("foreign_currency", "", 'pattern="[A-Za-z]{3}" maxlength="3" placeholder="USD"')) + field2("외화 결제 금액", simpleInput("foreign_amount", "", 'type="number" min="0.0001" max="999999999999.9999" step="0.0001"')) + field2("사용 담당자 *", select2("assignee", participants(), p?.assignee || member())) + field2("구매 담당자 *", select2("purchaser", participants(), p?.purchaser || member())) + field2("예산 카테고리", select2("budget_category", choices(budgetCategories), p?.budget_category, "구매 분류에 따라 자동 배정")) + field2("활용 파트", select2("part_id", getWorkspace().parts, p?.part_id, "미지정")) + (subscription ? field2("구독 결제 회차일 *", dateInput("subscription_cycle", subscription.next_date || today2(), true)) : "") + field2("사용 목적 *", area2("purpose", p?.purpose, 4e3).replace("<textarea ", "<textarea required "), true) + field2("라이선스 및 팀 사용 범위", area2("license", p?.license, 4e3), true) + field2("비고", area2("notes", "", 4e3), true) + field2("구매 완료 건 사후 신청", check2("retrospective", !subscription), true) + `<div id="retroFields" class="wide fields" hidden>${field2("실제 결제 금액 (원) *", wonInput("actual"))}${field2("실제 구매일 *", dateInput("purchased_on", today2(), true))}</div>`,
      async (values) => {
        const retro2 = values.retrospective === "on";
        return submit("gs_finance_create", {
          ...values,
          id: token,
          retrospective: retro2,
          subscription_id: subscription?.id,
          ...subscription ? { category: "ai" } : {}
        });
      }
    );
    const retro = document.querySelector("[name=retrospective]");
    const fields = document.getElementById("retroFields");
    const sync = () => {
      fields.hidden = !retro.checked;
      fields.querySelectorAll("input").forEach((el) => el.disabled = !retro.checked);
    };
    retro.onchange = sync;
    if (!subscription) retro.closest("label").hidden = true;
    sync();
    if (subscription) document.querySelector("[name=category]").disabled = true;
  }
  function receiptFilename(p, r) {
    const extension = { "image/png": ".png", "image/jpeg": ".jpg", "application/pdf": ".pdf" }[r.mime];
    return [p.purchased_on || "구매일미기록", filenamePart(name(p.purchaser)), filenamePart(p.title), r.id].join("_") + extension;
  }
  function detail(p) {
    const available = receiptsFor(p.id);
    const active = !p.retired_kind;
    const actions = active && own(p) ? (purchaseActions[p.status] || []).filter(([action]) => (!managedActions.has(action) || data.manager) && !(p.actual != null && ["cancel", "reject"].includes(action))).map(([action, label]) => financeButton(label, "transition:" + action, p.id)) : [];
    const dataRows = [
      ["상태", status(p)],
      ["구매처", esc2(p.vendor || "\u2014")],
      ["상품 링크", productLink(p.url)],
      ["신청", esc2(name(p.applicant)) + " \xB7 " + esc2(shortDate(p.created_at))],
      ["담당 파트", esc2(part(p.part_id))],
      ["실제 구매자", esc2(name(p.purchaser))],
      ["사용 담당", esc2(name(p.assignee))],
      ["예산 구분", teamFund],
      ["예산 카테고리", esc2(budgetName(p))],
      ["예상 금액", moneyText(p.estimate)],
      ["외화 결제", p.foreign_currency ? esc2(p.foreign_currency) + " " + esc2(p.foreign_amount) : "\u2014"],
      ["실제 결제 금액", moneyText(p.actual)],
      ["예상 대비 차액", moneyText(p.actual == null ? null : p.actual - p.estimate)],
      ["환불액", moneyText(p.refund)],
      ["실제 구매일", esc2(p.purchased_on || "\u2014")],
      ["사용 목적", esc2(p.purpose)],
      ["라이선스", esc2(p.license || "\u2014")],
      ["비고", esc2(p.notes || "\u2014")],
      ["처리 사유", esc2(p.reason || "\u2014")],
      ["승인", p.approved_at ? esc2(name(p.approved_by)) + " \xB7 " + esc2(new Date(p.approved_at).toLocaleString(LOCALE, { timeZone: "Asia/Seoul" })) : "\u2014"],
      ["증빙 제출", p.submitted_at ? esc2(name(p.submitted_by)) + " \xB7 " + esc2(shortDate(p.submitted_at)) : "\u2014"],
      ["정산", esc2(p.settled_at ? shortDate(p.settled_at) : "\u2014")]
    ];
    modal2(p.title, `<dl class="finance-detail wide">${dataRows.map(([label, value]) => `<dt>${label}</dt><dd>${value}</dd>`).join("")}</dl>
      <div class="wide"><h3>증빙 자료</h3>${available.map((r) => `<div class="item"><strong>${esc2(r.filename)}</strong><p class="meta">
        ${esc2(name(r.uploaded_by))} \xB7 ${esc2(shortDate(r.committed_at))}</p>
        <div class="row">${financeButton(r.mime === "application/pdf" ? "PDF 열기" : "미리보기", "preview", r.id)}${financeButton("다운로드", "file", r.id)}
        ${canEditReceipt(p, r) ? financeButton("교체", "replace", r.id) + financeButton("증빙 삭제", "remove-receipt", r.id, "small finance-danger") : ""}</div></div>`).join("") || empty2("열람할 수 있는 증빙이 없어요.")}
      </div><div class="row wide">${own(p) && canUpload(p, data.manager) ? financeButton("증빙 추가", "upload", p.id) : ""}
      ${available.length ? financeButton("이 구매 건 증빙 ZIP", "purchasezip", p.id) : ""}
      ${active && managesRequest(p) && reviewable.has(p.status) ? financeButton("신청 수정", "edit-request", p.id) : ""}
      ${active && managesRequest(p) && p.status === "approved" ? financeButton("구매 담당 지정", "assign-buyer", p.id) : ""}
      ${actions.join("")}${active && data.manager ? financeButton("예산 분류 수정", "classify", p.id) : ""}
      ${own(p) ? financeButton("처리 이력", "history", p.id) : ""}</div>${data.manager && data.retired ? recordControls(p) : ""}`);
  }
  function canEditReceipt(p, r) {
    return canUpload(p, data.manager) && (data.manager || [r.uploaded_by, p.purchaser].includes(member()));
  }
  function retired() {
    const rows = (data.retired || []).map((p) => [
      purchaseName(p),
      badge2(p.retired_kind === "deleted" ? "논리 삭제" : "보관"),
      status(p),
      moneyText(p.estimate),
      moneyText(p.actual),
      esc2(name(p.retired_by)) + " \xB7 " + esc2(shortDate(p.retired_at)),
      esc2(p.retirement_reason),
      detailsButton(p)
    ]);
    return panel2(
      "삭제\xB7보관 기록",
      '<p class="meta">결제가 기록된 보관 건은 예산 집계와 정산 내보내기에 계속 포함돼요.</p>' + rowTable(["구매 항목", "관리 상태", "처리 상태", "신청액", "결제액", "처리자\xB7일자", "사유", "작업"], rows),
      financeButton("영구 삭제 이력", "purge-log")
    );
  }
  function recordControls(p) {
    const commands = [];
    if (p.retired_kind) {
      commands.push("restore");
      if (p.purge_eligible) commands.push("purge");
    } else {
      if (p.actual == null && ["pending", "on_hold", "rejected", "cancelled"].includes(p.status)) commands.push("delete");
      if (["rejected", "cancelled", "settled", "refunded"].includes(p.status)) commands.push("archive");
      if (p.status === "approved" && p.actual == null && p.id !== p.subscription_id) commands.push("undo_approval");
      if (p.status === "settled") commands.push("undo_settlement");
      if (p.actual != null && p.status !== "refunded") commands.push("correct_payment");
    }
    if (!commands.length) return "";
    return `<div class="wide finance-management"><h3>회계 기록 관리</h3>
      ${p.retired_kind ? `<p class="meta">${esc2(p.retirement_reason)} \xB7 ${esc2(name(p.retired_by))} \xB7 ${esc2(shortDate(p.retired_at))}</p>` : ""}
      <div class="row">${commands.map((key) => financeButton(
      recordActions[key],
      "manage:" + key,
      p.id,
      ["delete", "purge", "undo_approval", "undo_settlement"].includes(key) ? "small finance-danger" : "small"
    )).join("")}</div></div>`;
  }
  function manageRecord(p, action) {
    const descriptions = {
      delete: purchaseAmounts(p).pending ? "승인 대기 집계에서 신청액이 빠집니다. 가용 예산은 그대로입니다." : "현재 예산 집계에 변화가 없습니다.",
      archive: "보관 후에도 결제 내역과 증빙 연결은 유지되고 실제 지출이 예산과 정산에 반영됩니다.",
      restore: p.retired_kind === "deleted" && reviewable.has(p.status) ? "승인 대기 집계에 신청액이 다시 반영됩니다." : "기본 목록에 다시 표시됩니다.",
      purge: "기록을 복원할 수 없습니다. 기존 처리 이력과 영구 삭제 사유는 보존됩니다.",
      undo_approval: "승인 예정액에서 제외되고 같은 금액이 현재 가용 예산에 돌아갑니다.",
      undo_settlement: "실제 지출과 예산 잔액은 그대로이며 정산 완료액이 미정산액으로 이동합니다.",
      correct_payment: "정정 차액이 실제 지출과 가용 예산에 반영됩니다. 정산 완료 건은 재검수로 돌아갑니다."
    };
    const form = `<dl class="finance-detail wide"><dt>기록명</dt><dd>${esc2(p.title)}</dd>
      <dt>현재 처리 상태</dt><dd>${status(p)}</dd><dt>신청 금액</dt><dd>${moneyText(p.estimate)}</dd>
      <dt>실제 지출</dt><dd>${moneyText(p.actual == null ? null : p.actual - p.refund)}</dd>
      <dt>예산 영향</dt><dd>${esc2(descriptions[action])}</dd></dl>` + (action === "correct_payment" ? field2("정정 결제액 (원) *", wonInput("actual", p.actual, p.refund + 1)) + field2("실제 구매일 *", dateInput("purchased_on", p.purchased_on, true)) : "") + field2("처리 사유 *", area2("reason", "", 2e3).replace("<textarea ", "<textarea required "), true) + (action === "purge" ? field2("영구 삭제 유형 *", select2(
      "basis",
      [{ id: "test", name: "테스트" }, { id: "misentry", name: "오등록" }],
      "",
      "유형 선택"
    ).replace("<select ", "<select required "), true) + field2("확인 문구 \xB7 영구 삭제 *", input2("confirm", "", `required pattern="(영구 삭제|DELETE)" autocomplete="off" placeholder="${isEn() ? "DELETE" : "영구 삭제"}"`), true) : "");
    modal2(
      recordActions[action],
      form,
      (values) => submit("gs_finance_manage", { ...values, action, id: p.id, version: p.version }),
      action === "delete" ? "삭제 확인" : recordActions[action]
    );
  }
  function removeReceipt(p, receipt) {
    modal2(
      "증빙 삭제",
      `<p class="wide">${esc2(receipt.filename)} \xB7 ${esc2(p.title)}</p>
      <p class="meta wide">활성 증빙에서 제외되며 원본은 감사 및 백업에 보존돼요. 정산 완료 건은 다시 검수합니다.</p>` + field2("삭제 사유 *", area2("reason", "", 2e3).replace("<textarea ", "<textarea required "), true),
      (values) => submit("gs_finance_receipt", { ...values, action: "remove", id: receipt.id, purchase_id: p.id }),
      "증빙 삭제 확인"
    );
  }
  function transition(p, action) {
    const label = purchaseActions[p.status].find(([key]) => key === action)[1];
    let form = `<p class="wide">${esc2(p.title)} \xB7 ${esc2(financeStatus[p.status])}</p>`;
    if (action === "purchase") {
      form += field2("실제 결제 금액 (원) *", wonInput("actual", p.actual ?? p.estimate)) + field2("실제 구매일 *", dateInput("purchased_on", p.purchased_on || today2(), true));
    }
    if (action === "purchase" && managesRequest(p)) {
      form += field2("실제 구매자 *", select2("purchaser", participants(), p.purchaser || "", "활성 팀원 선택").replace("<select ", "<select required "), true);
    }
    if (["approve", "hold"].includes(action)) form += field2("의견 (선택)", area2("reason", "", 2e3), true);
    if (action === "refund") form += field2("누적 환불 금액 (원) *", wonInput("actual", p.refund || ""), true);
    if (["reject", "revise", "refund"].includes(action)) {
      form += field2("처리 사유 *", area2("reason", "", 2e3).replace("<textarea ", "<textarea required "), true);
    }
    if (action === "approve") {
      const available = summarizeFunding(data.purchases, data.pool).available;
      const category = data.purchases.filter((row) => row.budget_category === p.budget_category);
      const budget = summarizeFinance(category, data.pool.allocations[p.budget_category]).available;
      const amount = p.actual ?? p.estimate;
      if (amount > available) form += `<p class="error wide">현재 가용 예산 ${moneyText(available)}을 초과합니다. 누적 지급액과 승인 내역을 확인해 주세요.</p>`;
      if (amount > budget) form += `<p class="error wide">${esc2(budgetName(p))} 배정 잔여 ${moneyText(budget)}을 초과합니다.</p>`;
    }
    modal2(label, form, (values) => submit("gs_finance_transition", { ...values, id: p.id, version: p.version, action }));
  }
  function assignBuyer(p) {
    modal2(
      "구매 담당 지정",
      `<p class="wide">${esc2(p.title)}</p>` + field2("실제 구매자 *", select2("purchaser", participants(), p.purchaser || "", "활성 팀원 선택").replace("<select ", "<select required "), true),
      (values) => submit("gs_finance_transition", { ...values, id: p.id, version: p.version, action: "assign_buyer" })
    );
  }
  function upload(p, replaces) {
    const tokens = /* @__PURE__ */ new WeakMap();
    modal2(
      replaces ? "증빙 교체" : "증빙 추가",
      `<p class="wide">${esc2(p.title)} \xB7 ${receiptFormats}</p>` + field2("증빙 파일 *", `<input type="file" name="documents" required accept=".png,.jpg,.jpeg,.pdf" ${replaces ? "" : "multiple"}>`, true) + `<p class="meta wide">${p.status === "settled" ? "정산 완료 건의 증빙을 변경하면 재검수로 돌아갑니다." : p.status === "review" ? "변경 사항은 검수 중인 기록에 반영됩니다." : "첨부 후 \u2018증빙 제출\u2019을 선택하면 검수가 시작돼요."}</p>`,
      async (_values, form) => {
        const files = form.getAll("documents");
        for (const file of files) {
          if (!file.size || file.size > 10485760) throw Error("10 MiB 이하의 파일을 첨부해 주세요.");
          if (!["image/png", "image/jpeg", "application/pdf"].includes(file.type)) throw Error("PNG, JPG, JPEG, PDF 파일을 선택해 주세요.");
          const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());
          const signature = { "image/png": [137, 80, 78, 71, 13, 10, 26, 10], "image/jpeg": [255, 216, 255], "application/pdf": [37, 80, 68, 70, 45] }[file.type];
          if (!signature.every((byte, index) => header[index] === byte)) throw Error("파일 내용과 확장자가 일치하는지 확인해 주세요.");
        }
        for (const file of files) {
          const current2 = document.querySelector("[name=documents]");
          let prior = tokens.get(current2);
          if (!prior) {
            prior = /* @__PURE__ */ new Map();
            tokens.set(current2, prior);
          }
          const key = [file.name, file.size, file.lastModified].join(":");
          const id = prior.get(key) || crypto.randomUUID();
          prior.set(key, id);
          const record = await submit("gs_finance_receipt", { action: "reserve", id, purchase_id: p.id, filename: file.name, mime: file.type, replaces });
          if (record.committed_at) continue;
          const result = await receiptStorage.upload(record.storage_path, file, { contentType: file.type, upsert: false });
          try {
            await submit("gs_finance_receipt", { action: "commit", id, purchase_id: p.id });
          } catch (failure) {
            if (result.error) throw Error("증빙 업로드에 실패했어요. " + result.error.message);
            throw failure;
          }
        }
        return {};
      }
    );
    const current = document.querySelector("[name=documents]");
    current.onchange = () => tokens.delete(current);
  }
  function editAsset(p) {
    modal2(
      "에셋 대장 수정",
      field2("활용 파트", select2("part_id", getWorkspace().parts, p.part_id, "미지정")) + field2("프로젝트에 적용 완료", check2("applied", p.applied)) + field2("라이선스 및 사용 범위", area2("license", p.license, 4e3), true),
      (values) => submit("gs_finance_transition", { ...values, id: p.id, version: p.version, action: "asset", applied: values.applied === "on" })
    );
  }
  function editSubscription(entry, purchase) {
    const seed = entry || purchase;
    modal2(
      entry ? "구독 수정" : "구독 설정",
      `<p class="wide">${esc2(seed.title)}</p>` + (!entry && !purchase?.purchaser ? field2("결제 담당 팀원 *", select2("purchaser", participants(), "", "활성 팀원 선택").replace("<select ", "<select required "), true) : "") + field2("구독 플랜 *", simpleInput("plan", entry?.plan, 'required maxlength="120"')) + field2("회차별 결제 금액 (원) *", wonInput("amount", entry?.amount || purchase?.actual || purchase?.estimate)) + field2("이용 시작일 *", dateInput("start_date", entry?.start_date || purchase?.purchased_on || today2(), true)) + field2("이용 종료일", dateInput("end_date", entry?.end_date)) + field2("다음 결제일", dateInput("next_date", entry?.next_date)) + field2("구독 상태", select2("state", choices(subscriptionState), entry?.state || "active")) + field2("자동 갱신", check2("auto_renew", entry?.auto_renew)) + field2("프로젝트 사용 및 라이선스 메모", area2("notes", entry?.notes || purchase?.license, 4e3), true),
      (values) => submit("gs_finance_subscription", { ...values, id: entry?.id, version: entry?.version, purchase_id: purchase?.id, auto_renew: values.auto_renew === "on" })
    );
  }
  function editBudget() {
    const config2 = data.settings;
    const entries = Object.entries(budgetCategories);
    modal2(
      "예산 배정\xB7정산 설정",
      `<p class="meta wide">총 지원 예정액 ${moneyText(data.pool.total)} \xB7 배정액 합계는 총 지원 예정액 이하여야 합니다.</p>` + field2("총 지원 예정액 (원)", wonInput("total", data.pool.total, 0), true) + entries.map(([id, label]) => field2(label + " (원)", wonInput(id, data.pool.allocations[id], 0))).join("") + field2("구독 일정 표시 기간 (일)", simpleInput("reminder_days", config2.reminder_days, 'type="number" min="1" max="90" required')) + field2("지원 정책 및 정산 기준", area2("policy", config2.policy, 4e3), true),
      (values) => submit("gs_finance_save_allocations", {
        version: config2.version,
        total: values.total,
        policy: values.policy,
        reminder_days: values.reminder_days,
        allocations: Object.fromEntries(entries.map(([id]) => [id, values[id]]))
      })
    );
  }
  function editRound(round) {
    const token = round?.id || crypto.randomUUID();
    const taken = new Set(data.pool.rounds.map((entry) => entry.round_no));
    const next = Array.from({ length: 99 }, (_, index) => index + 1).find((no) => !taken.has(no));
    modal2(
      round ? "지급 회차 수정" : "지급 회차 추가",
      field2("회차 *", simpleInput("round_no", round?.round_no ?? next, 'type="number" min="1" max="99" step="1" required')) + field2("지급액 (원) *", simpleInput("amount", round?.amount, `type="number" min="1" max="${data.pool.total}" step="1" required`)) + field2("예정일", dateInput("scheduled_on", round?.scheduled_on)) + field2("지급 상태 *", select2("status", choices(roundStatus), round?.status || "scheduled")) + field2("실제 지급일", simpleInput("received_on", round?.received_on, `type="date" max="${today2()}"`), true),
      (values) => submit("gs_finance_save_round", { ...values, id: token, version: round?.version || 0 })
    );
    const form = document.getElementById("editorForm");
    const statusField = form.elements.status;
    const receivedDate = form.elements.received_on;
    const sync = () => {
      const paid = statusField.value === "paid";
      receivedDate.disabled = !paid;
      receivedDate.required = paid;
    };
    statusField.onchange = sync;
    sync();
  }
  function classifyPurchase(p) {
    modal2(
      "예산 분류 수정",
      `<p class="wide">${esc2(p.title)}</p>` + field2("예산 카테고리", select2("budget_category", choices(budgetCategories), p.budget_category), true),
      (values) => submit("gs_finance_classify_purchase", { ...values, id: p.id, version: p.version })
    );
  }
  function editRole() {
    const config2 = data.settings;
    modal2(
      "회계 담당자 지정",
      field2("활성 팀원", select2("member_id", participants(), member())) + field2("회계 권한 부여", check2("enabled", data.managers.includes(member()))) + `<p class="meta wide">소유자와 공동 관리자는 회계 관리 권한을 함께 갖습니다.</p>`,
      (values) => submit("gs_finance_config", { ...values, version: config2.version, action: "role", enabled: values.enabled === "on" })
    );
    const picker = document.querySelector("[name=member_id]");
    picker.onchange = () => document.querySelector("[name=enabled]").checked = data.managers.includes(picker.value);
  }
  function csv(items) {
    const encode = (value) => {
      const raw = String(value ?? "");
      const text = /^[\s\uFEFF]*[=+@-]/u.test(raw) && typeof value !== "number" ? "'" + raw : raw;
      return '"' + text.replaceAll('"', '""') + '"';
    };
    const rows = [
      [
        "신청일",
        "구매일",
        "구매 항목",
        "구매처",
        "구매 분류",
        "지원금 구분",
        "예산 카테고리",
        "신청자",
        "구매자",
        "사용 담당",
        "예상 결제액",
        "실제 결제액",
        "실제 지출",
        "환불액",
        "정산액",
        "미정산액",
        "상태",
        "정산일",
        "구독 회차",
        "처리 사유",
        "상품 링크"
      ],
      ...items.map((p) => {
        const a = purchaseAmounts(p);
        return [
          shortDate(p.created_at),
          p.purchased_on,
          p.title,
          p.vendor,
          financeCategories[p.category],
          teamFund,
          budgetName(p),
          name(p.applicant),
          name(p.purchaser),
          name(p.assignee),
          p.estimate,
          p.actual,
          a.spent,
          p.refund,
          a.settled,
          a.unsettled,
          financeStatus[p.status],
          shortDate(p.settled_at),
          p.subscription_cycle,
          p.reason,
          p.url
        ];
      })
    ];
    return "\uFEFF" + rows.map((row) => row.map(encode).join(",")).join("\r\n");
  }
  async function exportReceipts(items, zipName) {
    const lookup = new Map(items.map((p) => [p.id, p]));
    const entries = data.receipts.filter((r) => lookup.has(r.purchase_id)).map((r) => [receiptFilename(lookup.get(r.purchase_id), r), () => fileData(r)]);
    if (!entries.length) throw Error("다운로드할 수 있는 증빙이 없어요.");
    await makeZip(entries, zipName);
  }
  async function backup() {
    const payload = await rpc2("gs_export");
    const entries = [["workspace.json", JSON.stringify(payload, null, 2)]];
    for (const receipt of payload.finance?.receipts || []) entries.push(["receipts/" + receipt.storage_path, () => fileData(receipt)]);
    await makeZip(entries, "workspace-backup-" + today2() + ".zip");
  }
  function print(items) {
    const container = document.createElement("section");
    container.id = "settlementPrint";
    container.className = "print-only";
    const summary2 = summarizeFinance(items, data.pool.total);
    const ws = getWorkspace()?.settings;
    container.innerHTML = `<p class="print-brand">${esc2(ws ? ws.brand + " · " + ws.title : "")}</p><h1>정산 요약</h1>
      <p>출력일 ${esc2(today2())} \xB7 ${items.length}건 \xB7 합계 ${esc2(money(summary2.spent))}
      \xB7 정산 완료 ${esc2(money(summary2.settled))} \xB7 미정산 ${esc2(money(summary2.unsettled))}</p>
      ${rowTable(["구매 항목", "구매일", "구매자", "실제 지출", "상태"], items.map((p) => [
      esc2(p.title),
      esc2(p.purchased_on || "\u2014"),
      esc2(name(p.purchaser)),
      moneyText(purchaseAmounts(p).spent),
      esc2(financeStatus[p.status])
    ]))}`;
    document.body.append(container);
    document.body.classList.add("settlement-print");
    try {
      window.print();
    } finally {
      container.remove();
      document.body.classList.remove("settlement-print");
    }
  }
  async function openReceipt(receipt) {
    if (receipt.mime === "application/pdf") {
      const tab = window.open("about:blank", "_blank");
      if (!tab) throw Error("브라우저의 팝업 차단을 해제한 후 다시 시도해 주세요.");
      tab.opener = null;
      try {
        const url = URL.createObjectURL(new Blob([await fileData(receipt)], { type: "application/pdf" }));
        tab.location.replace(url);
        setTimeout(() => URL.revokeObjectURL(url), 3e5);
      } catch (failure) {
        tab.close();
        throw failure;
      }
    } else {
      const url = URL.createObjectURL(new Blob([await fileData(receipt)], { type: receipt.mime }));
      modal2(receipt.filename, `<img class="receipt-preview wide" src="${esc2(url)}" alt="영수증 미리보기">`);
      document.getElementById("editor").addEventListener("close", () => URL.revokeObjectURL(url), { once: true });
    }
  }
  async function act(action, id, target) {
    if (action === "refresh") return load(true);
    if (!data) return;
    if (action === "tab" || action === "clear") {
      if (action === "tab") activeTab = id === "retired" && !data.manager ? "overview" : id;
      criteria = {};
      selectedExpenses.clear();
      render2();
      return;
    }
    const p = purchaseFor(id);
    const receipt = data.receipts.find((r) => r.id === id);
    const subscription = data.subscriptions.find((s) => s.id === id);
    const editor = document.getElementById("editor");
    if (editor.open) editor.close();
    if (action === "new") return expenseRequest();
    if (action === "edit-request" && p) return expenseRequest(p);
    if (action === "retrospective") return createRequest();
    if (action === "assign-buyer" && p) return assignBuyer(p);
    if (action === "bulk") return bulkApproval();
    if (action === "detail" && p) return detail(p);
    if (action.startsWith("manage:") && p && data.manager) return manageRecord(p, action.split(":")[1]);
    if (action === "remove-receipt" && receipt) {
      const parent = purchaseFor(receipt.purchase_id);
      if (canEditReceipt(parent, receipt)) return removeReceipt(parent, receipt);
    }
    if (action === "purge-log" && data.manager) {
      const history2 = await rpc2("gs_finance_purge_log");
      return modal2("영구 삭제 이력", '<div class="wide">' + rowTable(
        ["기록 ID", "처리자", "처리일", "유형", "사유"],
        history2.map((event) => [esc2(event.former_purchase_id), esc2(name(event.actor)), esc2(shortDate(event.occurred_at)), event.detail.basis === "test" ? "테스트" : "오등록", esc2(event.detail.reason)])
      ) + "</div>");
    }
    if (action.startsWith("transition:") && p) return transition(p, action.split(":")[1]);
    if (action === "upload" && p) return upload(p);
    if (action === "replace" && receipt) return upload(purchaseFor(receipt.purchase_id), receipt.id);
    if (action === "preview" && receipt) return openReceipt(receipt);
    if (action === "file" && receipt) return download(await fileData(receipt), receiptFilename(purchaseFor(receipt.purchase_id), receipt));
    if (action === "asset" && p) return editAsset(p);
    if (action === "subscription-new" && p) return editSubscription(null, p);
    if (action === "subscription" && subscription) return editSubscription(subscription);
    if (action === "cycle" && subscription) return createRequest(subscription);
    if (action === "budget") return editBudget();
    if (action === "round-new") return editRound();
    if (action === "round-edit") {
      const round = data.pool.rounds.find((entry) => entry.id === id);
      if (round) return editRound(round);
    }
    if (action === "classify" && p) return classifyPurchase(p);
    if (action === "role") return editRole();
    if (action === "history" && p) {
      const history2 = await rpc2("gs_finance_history", { purchase: p.id });
      return modal2("처리 이력 \xB7 " + p.title, '<div class="wide">' + rowTable(["작업", "처리자", "처리 시각", "결과"], history2.map((event) => [
        esc2({
          ...auditLabels,
          create: "신청",
          edit_request: "신청 수정",
          assign_buyer: "구매 담당 지정",
          approve: "승인",
          hold: "보류",
          reject: "반려",
          cancel: "취소",
          purchase: "구매 완료",
          await: "증빙 대기",
          submit: "증빙 제출",
          revise: "보완 요청",
          settle: "정산",
          refund: "환불",
          asset: "에셋 정보 수정",
          receipt: "파일 첨부",
          subscription: "구독 설정",
          budget_category: "예산 분류 수정"
        }[event.action] || event.action),
        esc2(name(event.actor)),
        esc2(new Date(event.occurred_at).toLocaleString(LOCALE, { timeZone: "Asia/Seoul" })),
        esc2(event.action === "budget_category" ? budgetCategories[event.detail.to] : event.detail.reason || event.detail.to?.reason || financeStatus[event.detail.to?.status] || "\u2014")
      ])) + "</div>");
    }
    if (action === "csv") return download(new Blob([csv(filtered())], { type: "text/csv;charset=utf-8" }), "settlement-" + today2() + ".csv");
    if (action === "print") return print(filtered());
    if (action === "zip" || action === "purchasezip" && p) {
      target.disabled = true;
      try {
        await exportReceipts(p ? [p] : filtered(), "receipts-" + today2() + ".zip");
      } finally {
        target.disabled = false;
      }
    }
  }
  function applyFilters(form) {
    const values = Object.fromEntries(new FormData(form));
    if (values.from && values.to && values.from > values.to) throw Error("종료일은 시작일과 같거나 이후로 선택해 주세요.");
    if (values.month && !/^\d{4}-(0[1-9]|1[0-2])$/.test(values.month)) throw Error("조회할 월을 YYYY-MM으로 입력해 주세요.");
    criteria = values;
    selectedExpenses.clear();
    render2();
  }
  // 승인함 (PRD-v3 F4): requests waiting for a finance manager's decision.
  const canApprove = () => Boolean(data?.manager);
  const pendingApprovals = () => canApprove() ? data.purchases.filter((p) => !p.retired_kind && reviewable.has(p.status)) : [];
  return { view, load, reset, act, backup, applyFilters, canApprove, pendingApprovals, ready: () => Boolean(data), snapshot: () => data, toolbar: () => financeButton("\uFF0B 지출 사전 신청", "new", "", "primary") };
}
