// V3.1 · runway tracker (docs/PRD-v3.md F7), on for the startup preset. Shown on 펄스 and the
// finance screen to managers / finance managers only, never on the member home.
//   cash now   = cash on hand (as of a date) − purchases since − fixed cost since + funding received since
//   burn/month = monthly fixed cost + average variable spend of the last 90 days
//   runway     = cash now ÷ burn (months); under 6 months is a warning.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var RUNWAY_WARN_MONTHS = 6;
var DAYS_PER_MONTH = 30.44;
var daysBetween = (from, to) => Math.max(0, (Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 864e5);

function runwayModel(fin, now = today()) {
  const r = fin?.runway;
  if (!r || r.cash_on_hand == null) return null;
  const asOf = r.cash_as_of || now;
  const purchases = (fin.purchases || []).filter((p) => p.purchased_on);
  const spentSince = purchases.filter((p) => p.purchased_on > asOf).reduce((sum, p) => sum + purchaseAmounts(p).spent, 0);
  const fundedSince = (fin.pool?.rounds || []).filter((x) => x.status === "paid" && x.received_on > asOf).reduce((sum, x) => sum + x.amount, 0);
  const fixed = r.monthly_fixed_cost || 0;
  const fixedSince = Math.round(fixed * daysBetween(asOf, now) / DAYS_PER_MONTH);
  const cash = r.cash_on_hand - spentSince - fixedSince + fundedSince;
  const window = shift(now, -90);
  const variable = Math.round(purchases.filter((p) => p.purchased_on > window && p.purchased_on <= now).reduce((sum, p) => sum + purchaseAmounts(p).spent, 0) / 3);
  const burn = fixed + variable;
  const months = burn > 0 ? Math.max(0, cash) / burn : null;
  return { asOf, cash, fixed, variable, burn, months, spentSince, fixedSince, fundedSince, warn: months !== null && months < RUNWAY_WARN_MONTHS };
}
var runwayMonths = (m) => m.months === null ? "지출 없음" : m.months >= 120 ? "10년 이상" : `${m.months.toFixed(1)}개월`;
var runwayEnd = (m) => m.months === null || m.months >= 120 ? "" : monthsFromToday(Math.floor(m.months)).slice(0, 7).replace("-", ".");

function runwayCard(fin) {
  if (!fin?.runway) return "";
  const edit = button(fin.runway.cash_on_hand == null ? "현금·고정비 입력" : "수정", 'data-runway-edit="1"', "small ghost");
  const m = runwayModel(fin);
  if (!m) return `<section class="home-card runway"><header><h2>런웨이</h2>${edit}</header><p class="meta">현재 현금과 월 고정비(인건비·임대료 등)를 입력하면 지출 기록과 함께 남은 개월 수를 계산해요.</p></section>`;
  const row = (label, value, note = "") => `<div><dt>${esc(label)}</dt><dd>${esc(value)}${note ? `<span class="meta"> ${esc(note)}</span>` : ""}</dd></div>`;
  return `<section class="home-card runway ${m.warn ? "warn" : ""}"><header><h2>런웨이</h2>${edit}</header>
    <p class="runway-main"><strong>${esc(runwayMonths(m))}</strong>${runwayEnd(m) ? `<span class="meta">${esc(runwayEnd(m))}까지</span>` : ""}${m.warn ? badge(`${RUNWAY_WARN_MONTHS}개월 미만`, "late") : ""}</p>
    <dl class="runway-grid">${row("현재 현금(추정)", money(m.cash), `${dateLabel(m.asOf)} 기준`)}${row("월 번레이트", money(m.burn))}${row("고정비", money(m.fixed), "/월")}${row("변동 지출", money(m.variable), "최근 90일 월평균")}</dl>
    <p class="meta">입력한 현금에서 기준일 뒤 지출 ${esc(money(m.spentSince))}과 고정비 ${esc(money(m.fixedSince))}을 빼고, 지급받은 지원금 ${esc(money(m.fundedSince))}을 더했어요.</p></section>`;
}
function editRunway() {
  const fin = finance.snapshot();
  if (!fin?.runway) return;
  const r = fin.runway;
  modal("런웨이 입력",
    field("현재 현금 (원)", input("cash_on_hand", r.cash_on_hand ?? "", 'type="number" min="0" step="1" required'), true) +
    field("현금 기준일", input("cash_as_of", r.cash_as_of || today(), `type="date" max="${today()}" required`)) +
    field("월 고정비 (원)", input("monthly_fixed_cost", r.monthly_fixed_cost || "", 'type="number" min="0" step="1" placeholder="인건비·임대료·구독 등"')) +
    `<p class="meta wide">기준일 뒤의 지출 기록과 지원금 지급은 자동으로 반영돼요. 통장 잔액이 바뀌면 기준일과 함께 다시 입력해 주세요.</p>`,
    async (values) => {
      await rpc("gs_finance_runway", { input: { version: fin.settings.version, cash_on_hand: values.cash_on_hand, cash_as_of: values.cash_as_of, monthly_fixed_cost: values.monthly_fixed_cost || 0 } });
      await finance.load(true);
      return {};
    }, "저장");
}
document.addEventListener("click", (event) => {
  if (event.target.closest("[data-runway-edit]")) editRunway();
});
