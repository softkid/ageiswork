// V3.2 · performance rewards (docs/PRD-v3.md F15). Managers enter target revenue, actual revenue,
// net profit, the payout share and (optionally) the team's equity pool and company valuation, then
// compute a reference contribution share per member for a period, adjust it with reasons and confirm.
// Members never see per-person shares or amounts; when the manager allows it, they see team totals
// (target achievement, payout pool, team equity value) on the 나 tab.
// Figures are estimates for discussion (기여 지분·분배 예상액), not legal equity or promised pay.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

Object.assign(iconPaths, { rewards: "M3 16h14 M5 16V9h3v7 M9 16V5h3v11 M13 16v-4h3v4" });
var rewardsData = null;     // gs_rewards get result
var rewardsDraft = null;    // { id?, version?, label, from, to, rows, status }
var rewardsLoading = false;
var teamReward = null;      // gs_rewards summary (members)
var weightLabels = { task: "완료 태스크 (우선순위 반영)", ontime: "마감 준수 가산 (비율)", decision: "확정 결정 (DRI)", issue: "해결한 이슈", collab: "마무리한 협업", kudos: "받은 칭찬 (최대 5장)", checkin: "체크인" };
var pctLabel = (ratio) => ratio == null ? "—" : `${Math.round(ratio * 1000) / 10}%`;
var share = (amount, pct) => amount == null ? null : Math.round(amount * pct / 100);
var quarterStart = (day) => `${day.slice(0, 5)}${String(Math.floor((Number(day.slice(5, 7)) - 1) / 3) * 3 + 1).padStart(2, "0")}-01`;

async function loadRewards(force = false) {
  if (rewardsLoading || (rewardsData && !force)) return;
  rewardsLoading = true;
  try {
    rewardsData = await rpc("gs_rewards", { input: { action: "get" } });
  } catch (error) {
    rewardsData = { error: error.message, rounds: [] };
  } finally {
    rewardsLoading = false;
  }
  if (state.screen === "rewards") render();
}
async function loadTeamReward() {
  if (teamReward) return;
  teamReward = { loading: true };
  try {
    teamReward = await rpc("gs_rewards", { input: { action: "summary" } });
  } catch {
    teamReward = { shown: false };
  }
  if (state.screen === "me") render();
}

// 27,000,000 → "2,700만원", 800,000,000 → "8억원", 1,234,500,000 → "12.3억원" (full amount in the tooltip).
var moneyShort = (value) => {
  if (value == null) return "—";
  const abs = Math.abs(value);
  if (isEn() && abs >= 1e4) return "₩" + new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
  if (abs >= 1e8) return `${(Math.round(value / 1e7) / 10).toLocaleString("ko-KR")}억원`;
  if (abs >= 1e4) return `${Math.round(value / 1e4).toLocaleString("ko-KR")}만원`;
  return money(value);
};
function moneyStat(label, value, note = "", full = "") {
  return `<div class="reward-stat"${full ? ` title="${esc(full)}"` : ""}><span class="meta">${esc(label)}</span><strong>${esc(value)}</strong>${note ? `<span class="meta">${esc(note)}</span>` : ""}</div>`;
}
function rewardMoneyCard() {
  const s = rewardsData.settings;
  const m = rewardsData.money;
  const ach = m.achievement == null ? null : Math.round(m.achievement * 100);
  const filled = s.target_revenue != null || s.net_profit != null;
  return `<section class="home-card"><header><h2>성과와 분배 재원${s.period_label ? ` · ${esc(s.period_label)}` : ""}</h2>${button("수치 입력", 'data-reward="settings"', "small")}</header>
    ${filled ? `<div class="reward-stats">
      ${moneyStat("목표 매출", moneyShort(s.target_revenue), "", money(s.target_revenue))}
      ${moneyStat("실제 매출", moneyShort(s.actual_revenue), ach == null ? "" : `목표의 ${ach}%`, money(s.actual_revenue))}
      ${moneyStat("순이익", moneyShort(s.net_profit), m.margin == null ? "" : `순이익률 ${pctLabel(m.margin)}`, money(s.net_profit))}
      ${moneyStat(`분배 재원 (순이익의 ${m.pool_percent_now ?? s.pool_percent}%)`, moneyShort(m.pool), m.pool_at_target != null && m.pool_at_target > (m.pool || 0) ? `목표를 채우면 ${moneyShort(m.pool_at_target)}` : "", money(m.pool))}
      ${m.team_equity_value != null ? moneyStat(`팀 지분 가치 (지분 ${s.equity_pool_percent}%)`, moneyShort(m.team_equity_value), `기업 가치 ${moneyShort(s.valuation)} 기준`, money(m.team_equity_value)) : ""}
    </div>${ach == null ? "" : `<p class="meta"><span class="load-bar" style="--w:${Math.min(100, ach)}%"><b>${ach}%</b></span> 목표 매출 달성률</p>`}`
    : '<p class="meta">목표 매출, 실제 매출, 순이익과 분배 비율을 넣으면 팀이 만든 금전적 가치와 분배 재원을 보여 줘요.</p>'}
    <p class="meta">${s.show_team ? "팀원에게는 달성률·분배 재원·팀 지분 가치 합계만 보여요. 사람별 지분과 금액은 관리자만 봐요." : "팀원에게 팀 합계도 보여 주지 않아요."}</p></section>`;
}
function editRewardSettings() {
  const s = rewardsData.settings;
  const num = (key, value, attrs = "") => input(key, value ?? "", `type="number" step="1" inputmode="numeric" ${attrs}`);
  const weights = Object.entries(weightLabels).map(([k, label]) => field(label, input(`w_${k}`, s.weights[k], 'type="number" step="any" min="0" max="100"'))).join("");
  modal("성과·분배 수치",
    field("기간 이름 · 선택", input("period_label", s.period_label, 'maxlength="40" placeholder="예: 2026 하반기"'), true) +
    field("목표 매출 (원)", num("target_revenue", s.target_revenue, 'min="0"')) +
    field("실제 매출 (원)", num("actual_revenue", s.actual_revenue)) +
    field("순이익 (원)", num("net_profit", s.net_profit)) +
    field("분배 비율 (순이익의 %)", input("pool_percent", s.pool_percent, 'type="number" step="any" min="0" max="100" required')) +
    field("팀 지분율 (%) · 선택", input("equity_pool_percent", s.equity_pool_percent, 'type="number" step="any" min="0" max="100"')) +
    field("기업 가치 (원) · 선택", num("valuation", s.valuation, 'min="0"')) +
    `<label class="inline-check wide"><input type="checkbox" name="show_team" ${s.show_team ? "checked" : ""}> 팀원에게 팀 합계(달성률·분배 재원·팀 지분 가치) 보여 주기</label>` +
    `<details class="wide settings-ai"><summary>기여 점수 가중치</summary><p class="meta">기록된 결과에 주는 점수예요. 기획·리뷰·채용처럼 기록에 남지 않는 일은 확정할 때 조정해 주세요.</p><div class="reward-weights">${weights}</div></details>`,
    async (values, form) => {
      const result = await rpc("gs_rewards", { input: {
        action: "save_settings", version: s.version, period_label: values.period_label,
        target_revenue: values.target_revenue, actual_revenue: values.actual_revenue, net_profit: values.net_profit,
        pool_percent: values.pool_percent, equity_pool_percent: values.equity_pool_percent || 0, valuation: values.valuation,
        show_team: form.get("show_team") === "on",
        weights: Object.fromEntries(Object.keys(weightLabels).map((k) => [k, values[`w_${k}`]]))
      } });
      Object.assign(rewardsData, result);
      teamReward = null;
      flash("성과·분배 수치를 저장했어요.");
      return {};
    });
}

var detailText = (d = {}) => [d.tasks && `태스크 ${d.tasks}`, d.ontime && `마감 준수 ${d.ontime}`, d.decisions && `결정 ${d.decisions}`, d.issues && `이슈 ${d.issues}`, d.collab && `협업 ${d.collab}`, d.kudos && `칭찬 ${d.kudos}`, d.checkins && `체크인 ${d.checkins}`].filter(Boolean).join(" · ") || "기록 없음";
var draftSum = () => Math.round((rewardsDraft?.rows || []).reduce((t, r) => t + (Number(r.final_pct) || 0), 0) * 10) / 10;
function contributionTable(round, editable, moneySource) {
  const pool = moneySource?.pool ?? null;
  const equity = moneySource?.team_equity_value ?? null;
  const rows = round.rows.map((r, i) => {
    const pctCell = editable ? `<input type="number" step="0.1" min="0" max="100" value="${esc(r.final_pct)}" data-reward-row="${i}" data-reward-field="final_pct" aria-label="${esc(nameOf(r.member_id))} 기여 지분">` : `<strong>${esc(r.final_pct)}%</strong>`;
    const reasonCell = editable ? `<input maxlength="200" value="${esc(r.reason || "")}" placeholder="조정 사유" data-reward-row="${i}" data-reward-field="reason" aria-label="${esc(nameOf(r.member_id))} 조정 사유" data-raw>` : `<span class="meta" data-raw>${esc(r.reason || "")}</span>`;
    return `<tr><th scope="row">${esc(nameOf(r.member_id))}<span class="meta">${esc(detailText(r.detail))}</span></th>
      <td class="num">${esc(r.auto_score)}<span class="meta">자동 ${esc(r.auto_pct)}%</span></td><td class="num">${pctCell}</td><td>${reasonCell}</td>
      <td class="num" data-reward-pay="${i}">${esc(money(share(pool, r.final_pct)))}</td>${equity != null ? `<td class="num" data-reward-eq="${i}">${esc(money(share(equity, r.final_pct)))}</td>` : ""}</tr>`;
  }).join("");
  return `<div class="table-wrap"><table class="reward-table"><thead><tr><th scope="col">팀원</th><th scope="col" class="num">자동 점수</th><th scope="col" class="num">기여 지분</th><th scope="col">조정 사유</th><th scope="col" class="num">분배 예상액</th>${equity != null ? '<th scope="col" class="num">지분 가치</th>' : ""}</tr></thead><tbody>${rows}</tbody></table></div>`;
}
function rewardRoundCard() {
  const now = today();
  const d = rewardsDraft;
  const picker = `<form id="rewardRange" class="reward-range">${field("이름", input("label", d?.label || `${rewardsData.settings.period_label || now.slice(0, 7)} 기여 지분`, 'maxlength="60" required'))}${field("시작일", input("from", d?.from || quarterStart(now), 'type="date" required'))}${field("종료일", input("to", d?.to || now, 'type="date" required'))}<div class="row">${button(d ? "다시 계산" : "자동 계산", 'data-reward="compute"', "small primary")}</div></form>`;
  if (!d) return `<section class="home-card"><header><h2>기여 지분 계산</h2></header><p class="meta">기간 안에 마친 태스크(우선순위·마감 준수), 확정한 결정, 해결한 이슈, 마무리한 협업, 받은 칭찬, 체크인으로 참고 점수를 내요. 점수는 출발점일 뿐이에요. 사유를 적어 조정한 뒤 확정해 주세요.</p>${picker}</section>`;
  const sum = draftSum();
  return `<section class="home-card"><header><h2>기여 지분 계산</h2>${d.id ? badge("저장한 초안") : badge("새 계산")}</header>${picker}
    ${contributionTable(d, true, rewardsData.money)}
    <p class="meta reward-sum" id="rewardSum" data-ok="${Math.abs(sum - 100) <= 0.5}">합계 ${sum}% ${Math.abs(sum - 100) <= 0.5 ? "" : "· 100%가 되도록 맞춰 주세요"}</p>
    <p class="meta">자동 계산과 다르게 바꾼 사람은 사유를 적어 주세요. 확정하면 그때의 매출·순이익·분배 비율과 함께 기록되고 더 고칠 수 없어요.</p>
    <div class="sugg-actions">${button("확정", 'data-reward="confirm"', "primary")}${button("초안 저장", 'data-reward="save"', "ghost")}${button("자동값으로 되돌리기", 'data-reward="reset"', "ghost")}${button("100%로 맞추기", 'data-reward="normalize"', "ghost")}${button("닫기", 'data-reward="close"', "ghost")}</div></section>`;
}
function rewardHistory() {
  const rounds = rewardsData.rounds || [];
  if (!rounds.length) return "";
  const item = (r) => {
    const open = r.status === "confirmed" ? `<details><summary>${esc(r.label)} · ${esc(dateLabel(r.from))} ~ ${esc(dateLabel(r.to))} ${badge("확정", "good")}</summary>
      <p class="meta">${esc(nameOf(r.confirmed_by))}님이 ${esc(timeOf(r.confirmed_at))}에 확정 · 순이익 ${esc(money(r.money.net_profit))} · 분배 재원 ${esc(money(r.money.pool))}</p>${contributionTable(r, false, r.money)}</details>`
      : `<div class="approval-row"><div class="approval-main"><strong data-raw>${esc(r.label)}</strong><span class="meta">${esc(dateLabel(r.from))} ~ ${esc(dateLabel(r.to))} · 초안</span></div><div class="approval-actions">${button("이어서 고치기", `data-reward="open" data-id="${esc(r.id)}"`, "small")}${button("지우기", `data-reward="delete" data-id="${esc(r.id)}"`, "small ghost")}</div></div>`;
    return `<li>${open}</li>`;
  };
  return `<section class="home-card"><header><h2>기록</h2><span class="meta">최근 20개</span></header><ul class="reward-history">${rounds.map(item).join("")}</ul></section>`;
}
function rewardsView() {
  if (!isManager()) return hero("성과 보상", "관리자만 볼 수 있어요.") + empty("관리자에게 요청해 주세요.");
  if (!rewardsData) {
    loadRewards();
    return hero("성과 보상", "팀이 만든 가치와 각자의 기여를 함께 봐요.") + loader("불러오는 중이에요.");
  }
  if (rewardsData.error) return hero("성과 보상", "팀이 만든 가치와 각자의 기여를 함께 봐요.") + empty(rewardsData.error);
  return hero("성과 보상", "목표 대비 성과로 분배 재원을 보고, 기록된 기여를 바탕으로 지분을 나눠요. 사람별 수치는 관리자만 봐요.", false, "오늘 " + dateLabel(today())) +
    rewardMoneyCard() + incentiveCard() + rewardRoundCard() + rewardHistory() +
    `<p class="meta reward-note">기여 지분과 금액은 분배를 논의하기 위한 참고 수치예요. 법적 지분이나 확정된 지급액이 아니에요.</p>`;
}

// ── 나 탭: 팀 합계 (사람별 수치 없음) ──
function teamRewardSection() {
  if (!planAllows("rewards")) return "";
  if (!teamReward) loadTeamReward();
  const t = teamReward;
  if (!t || t.loading || !t.shown) return "";
  const ach = t.achievement == null ? null : Math.round(t.achievement * 100);
  if (ach == null && t.pool == null && t.team_equity_value == null) return "";
  return `<section class="home-card team-reward"><header><h2>우리 팀이 만든 가치${t.period_label ? ` · ${esc(t.period_label)}` : ""}</h2></header>
    <div class="reward-stats">${ach == null ? "" : moneyStat("목표 매출 달성률", `${ach}%`)}${t.pool == null ? "" : moneyStat("팀 분배 재원", moneyShort(t.pool), t.pool_at_target != null && t.pool_at_target > t.pool ? `목표를 채우면 ${moneyShort(t.pool_at_target)}` : "", money(t.pool))}${t.team_equity_value == null ? "" : moneyStat("팀 지분 가치", moneyShort(t.team_equity_value), "", money(t.team_equity_value))}</div>
    ${t.tiers?.length ? tierLadder(t, t.tiers, t.base_percent ?? 0) : ""}
    <p class="meta">팀 전체 합계예요. 함께 목표에 가까워질수록 재원이 커져요.</p></section>`;
}

function readRange() {
  const form = $("rewardRange");
  return { label: form.elements.label.value.trim(), from: form.elements.from.value, to: form.elements.to.value };
}
async function rewardAction(control) {
  const act = control.dataset.reward;
  if (act === "settings") return editRewardSettings();
  if (act === "incentives") return editIncentives();
  if (act === "close") { rewardsDraft = null; return render(); }
  if (act === "reset") { rewardsDraft.rows.forEach((r) => Object.assign(r, { final_pct: r.auto_pct, reason: "" })); return render(); }
  if (act === "normalize") {
    const sum = draftSum();
    if (sum > 0) {
      rewardsDraft.rows.forEach((r) => { r.final_pct = Math.round(10 * r.final_pct * 100 / sum) / 10; });
      const diff = Math.round((100 - draftSum()) * 10) / 10;
      const top = rewardsDraft.rows.reduce((a, b) => b.final_pct > a.final_pct ? b : a, rewardsDraft.rows[0]);
      if (top) top.final_pct = Math.round((top.final_pct + diff) * 10) / 10;
    }
    return render();
  }
  if (act === "open") {
    const r = rewardsData.rounds.find((x) => x.id === control.dataset.id);
    if (r) rewardsDraft = structuredClone(r);
    return render();
  }
  if (saving) return;
  if (act === "delete" && !confirm("이 초안을 지울까요?")) return;
  if (act === "confirm" && !confirm("기여 지분을 확정할까요? 확정한 뒤에는 고칠 수 없어요.")) return;
  saving = control.disabled = true;
  try {
    if (act === "compute") {
      const range = readRange();
      const result = await rpc("gs_rewards", { input: { action: "compute", from: range.from, to: range.to } });
      rewardsDraft = { ...(rewardsDraft?.id ? { id: rewardsDraft.id, version: rewardsDraft.version } : {}), ...range,
        rows: result.rows.map((r) => ({ member_id: r.member_id, auto_score: r.score, auto_pct: r.pct, final_pct: r.pct, reason: "", detail: r.detail })) };
    } else if (act === "save" || act === "confirm") {
      const range = readRange();
      const round = await rpc("gs_rewards", { input: { action: "save_round", id: rewardsDraft.id, version: rewardsDraft.version, ...range, confirm: act === "confirm",
        rows: rewardsDraft.rows.map((r) => ({ member_id: r.member_id, final_pct: r.final_pct, reason: r.reason })) } });
      rewardsData.rounds = [round, ...rewardsData.rounds.filter((r) => r.id !== round.id)];
      rewardsDraft = act === "confirm" ? null : structuredClone(round);
      flash(act === "confirm" ? "기여 지분을 확정했어요." : "초안을 저장했어요.");
    } else if (act === "delete") {
      await rpc("gs_rewards", { input: { action: "delete_round", id: control.dataset.id } });
      rewardsData.rounds = rewardsData.rounds.filter((r) => r.id !== control.dataset.id);
      if (rewardsDraft?.id === control.dataset.id) rewardsDraft = null;
      flash("초안을 지웠어요.");
    }
  } catch (error) {
    flash(error.message);
  } finally {
    saving = false;
    render();
  }
}
document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-reward]");
  if (control) rewardAction(control);
});
document.addEventListener("submit", (event) => {
  if (event.target.id === "rewardRange") event.preventDefault();
});
// Keep table edits in memory and update the sum and amounts in place (no re-render while typing).
document.addEventListener("input", (event) => {
  const el = event.target.closest?.("[data-reward-row]");
  if (el && rewardsDraft) {
    const i = Number(el.dataset.rewardRow);
    const row = rewardsDraft.rows[i];
    if (!row) return;
    if (el.dataset.rewardField === "final_pct") {
      row.final_pct = Number(el.value) || 0;
      const pay = document.querySelector(`[data-reward-pay="${i}"]`);
      if (pay) pay.textContent = money(share(rewardsData.money.pool, row.final_pct));
      const eq = document.querySelector(`[data-reward-eq="${i}"]`);
      if (eq) eq.textContent = money(share(rewardsData.money.team_equity_value, row.final_pct));
      const sum = draftSum();
      const out = $("rewardSum");
      if (out) { out.dataset.ok = String(Math.abs(sum - 100) <= 0.5); out.textContent = `합계 ${sum}%${Math.abs(sum - 100) <= 0.5 ? "" : " · 100%가 되도록 맞춰 주세요"}`; }
    } else row.reason = el.value;
    return;
  }
  const range = event.target.closest?.("#rewardRange");
  if (range && rewardsDraft) Object.assign(rewardsDraft, readRange());
});
