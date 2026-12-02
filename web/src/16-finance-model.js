// Finance model
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var financeStatus = {
  pending: "승인 대기",
  on_hold: "보류",
  approved: "승인 완료",
  rejected: "반려",
  purchased: "구매 완료",
  awaiting: "증빙 제출 대기",
  review: "증빙 검수 중",
  revise: "증빙 보완 요청",
  settled: "정산 완료",
  cancelled: "신청 취소",
  refunded: "환불 처리"
};
var financeCategories = { asset: "에셋", ai: "AI 서비스", software: "소프트웨어", course: "강의", other: "기타" };
function purchaseAmounts(purchase) {
  if (purchase.retired_kind === "deleted") return { spent: 0, reserved: 0, pending: 0, settled: 0, unsettled: 0 };
  const waiting = ["pending", "on_hold"].includes(purchase.status);
  const live = !waiting && (!["cancelled", "rejected"].includes(purchase.status) || purchase.actual != null);
  const spent = live ? (purchase.actual ?? 0) - purchase.refund : 0;
  const reserved = purchase.status === "approved" && purchase.actual == null ? purchase.estimate : 0;
  const pending = waiting ? purchase.estimate : 0;
  const settled = purchase.settled_at ? spent : 0;
  return { spent, reserved, pending, settled, unsettled: spent - settled };
}
function summarizeFinance(purchases, total) {
  const totals = { spent: 0, reserved: 0, pending: 0, settled: 0, unsettled: 0 };
  for (const purchase of purchases) {
    const amounts = purchaseAmounts(purchase);
    for (const key of Object.keys(totals)) totals[key] += amounts[key];
  }
  return { ...totals, available: total - totals.spent - totals.reserved, rate: total > 0 ? totals.spent / total * 100 : 0 };
}
var budgetCategories = {
  game_assets: "게임 에셋",
  production_tools: "AI 및 제작 도구",
  learning: "기술 학습 자료",
  testing_operations: "테스트 및 운영",
  reserve: "예비비"
};
function summarizeFunding(purchases, pool) {
  const totals = summarizeFinance(purchases, pool.total);
  const paid = pool.rounds.reduce((sum, round) => sum + (round.status === "paid" ? round.amount : 0), 0);
  return {
    ...totals,
    planned: pool.total,
    paid,
    unpaid: pool.total - paid,
    available: paid - totals.spent - totals.reserved,
    projectRemaining: totals.available
  };
}
