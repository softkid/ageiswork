// Shared constants and date helpers
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

// Sysnal loading mark (public/loader.css): three ribbon layers that sweep in, then wave while loading.
var sxMark = '<span class="sx-mark" aria-hidden="true"><img class="sx-o" src="/brand/mark-orange.webp" alt=""><img class="sx-b" src="/brand/mark-blue.webp" alt=""><img class="sx-g" src="/brand/mark-gray.webp" alt=""></span>';
var loader = (text) => '<div class="loading sx-loader sx-small" role="status">' + sxMark + '<span class="sx-text">' + text + "</span></div>";
var task = "태스크";
var priorityKind = "다음 주 우선순위";
var sourceKinds = ["회의록", "오전 스크럼", "저녁 스크럼", "태스크 기록"];
var kinds = [task, "주요 결정", "미해결 이슈", "협업 확인", priorityKind, ...sourceKinds, "주간 요약"];
var statuses = ["미확정", "확정", "진행 중", "완료", "지연", "보류"];
var priorities = ["미지정", "긴급", "높음", "보통", "낮음"];
var categories = ["개발", "회의 준비", "문서화", "검수", "에셋\xB7자료 정리", "기타 운영", "일정\xB7진행 관리", "예산\xB7구매", "Git\xB7브랜치", "QA\xB7협업 확인", "기술 검수"];
var defaultParts = ["기획", "레벨", "프로그래밍", "사운드", "UI", "애니", "아트", "운영"].map((name, i2) => ({ id: `p${i2}`, name, version: 0 }));
var labels = { title: "제목", kind: "기록 유형", status: "상태", priority: "우선순위", part: "파트", person: "담당", category: "업무 분류", due: "기한", date: "기록일", note: "내용", evidence: "근거 메모", link: "근거 링크", source: "연결 기록", week: "기준 주", name: "이름", role: "역할" };
var shift = (date, days) => new Date(Date.parse(`${date}T12:00:00Z`) + days * 864e5).toISOString().slice(0, 10);
var monday = (date) => shift(date, -(((/* @__PURE__ */ new Date(`${date}T12:00:00Z`)).getUTCDay() + 6) % 7));
var isDate = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && shift(value, 0) === value;
var reviewCategories = ["검수", "기술 검수", "QA·협업 확인"];
var evidencePolicies = [
  { id: "important", name: "중요 항목만 — 주요 결정 확정, 검수·QA 태스크 완료" },
  { id: "strict", name: "엄격 — 모든 확정·완료에 근거 필요" },
  { id: "off", name: "사용 안 함 — 근거는 선택 입력" }
];
function needsEvidence(item, policy = "strict") {
  if (!["확정", "완료"].includes(item.status) || sourceKinds.includes(item.kind) || policy === "off") return false;
  if (policy === "important") {
    if (item.kind === "주요 결정") return item.status === "확정";
    return item.kind === task && item.status === "완료" && reviewCategories.includes(item.category);
  }
  return true;
}
var seoulCalendar = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" });
var seoulDate = (value = /* @__PURE__ */ new Date()) => seoulCalendar.format(new Date(value));
