// V3.4 · incentives (docs/PRD-v3.md F17–F20).
// F17 혜택 포인트: kudos received and badges earn points; members spend them on perks the manager
//     defines, managers approve. F18 분기 회고: every card and badge of a quarter as a retro document.
// F19 베스팅: confirmed contribution rounds grant units that vest monthly (managers only).
// F20 보너스 단계: the payout share rises with target achievement (team totals visible to members).
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

Object.assign(iconPaths, { perks: "M3 8h14v3H3z M4 11h12v6H4z M10 8v9 M10 8c-1.5-3-5-3-4.5-.8C6 8 10 8 10 8Zm0 0c1.5-3 5-3 4.5-.8C14 8 10 8 10 8Z" });
var perksData = null;
var perksLoading = false;
var retroData = null; // { quarter, from, to, kudos, awards }
var defaultPerks = [
  ["팀 점심 쿠폰", "원하는 날 팀원과 점심 한 끼 (2만원 한도)", 50],
  ["학습비 5만원", "책·강의·컨퍼런스 등 성장에 쓰는 비용", 100],
  ["반차 1회", "업무 일정과 겹치지 않게 리드와 날짜를 맞춰요", 150],
  ["장비 예산 10만원", "키보드·모니터 등 일하는 환경 개선", 200]
];

async function loadPerks(force = false) {
  if (perksLoading || (perksData && !force)) return;
  perksLoading = true;
  try {
    perksData = await rpc("gs_perks", { input: { action: "board" } });
  } catch (error) {
    perksData = { error: error.message, perks: [], mine: [], points: { balance: 0, earned: 0, held: 0, spent: 0, kudos: 0, badges: 0 }, rules: { kudos: 10, badge: 20 } };
  } finally {
    perksLoading = false;
  }
  if (["perks", "me"].includes(state.screen)) render();
}
var requestStatus = { pending: ["검토 중", "wait"], approved: ["승인", "good"], rejected: ["반려", "late"], cancelled: ["취소", "draft"] };
var requestBadge = (r) => badge(requestStatus[r.status][0], requestStatus[r.status][1]);

// ── F17 혜택 포인트 screen ──
function perksView() {
  if (!perksData) {
    loadPerks();
    return hero("혜택 포인트", "받은 칭찬과 배지가 포인트가 돼요.") + loader("불러오는 중이에요.");
  }
  const d = perksData;
  const p = d.points;
  const manager = isManager();
  const perkRow = (perk) => {
    const short = p.balance < perk.cost;
    const pending = d.mine.some((r) => r.perk_id === perk.id && r.status === "pending");
    const act = !perk.active ? badge("숨김") : pending ? badge("신청함", "wait") : button(short ? `${perk.cost - p.balance}점 더 필요` : "신청", `data-perk-request="${esc(perk.id)}" ${short ? "disabled" : ""}`, short ? "small ghost" : "small primary");
    return `<li class="approval-row"><div class="approval-main"><strong data-raw>${esc(perk.title)}</strong><span class="meta">${perk.cost}점${perk.description ? ` · ${esc(perk.description)}` : ""}</span></div><div class="approval-actions">${act}${manager ? button("수정", `data-perk-edit="${esc(perk.id)}"`, "small ghost") : ""}</div></li>`;
  };
  const mine = d.mine.length ? `<ul class="approval-list">${d.mine.map((r) => `<li class="approval-row"><div class="approval-main"><strong data-raw>${esc(r.title)}</strong><span class="meta">${r.cost}점 · ${esc(timeOf(r.created_at))}${r.reason ? ` · ${esc(r.reason)}` : ""}</span></div><div class="approval-actions">${requestBadge(r)}${r.status === "pending" ? button("취소", `data-perk-cancel="${esc(r.id)}"`, "small ghost") : ""}</div></li>`).join("")}</ul>` : '<p class="meta">아직 신청한 혜택이 없어요.</p>';
  const catalogue = d.perks.length ? `<ul class="approval-list">${d.perks.map(perkRow).join("")}</ul>` : `<p class="meta">${manager ? "아직 혜택이 없어요. 기본 혜택으로 시작하고 고쳐 써도 돼요." : "관리자가 혜택을 준비하고 있어요."}</p>`;
  let admin = "";
  if (manager) {
    const pending = (d.requests || []).filter((r) => r.status === "pending");
    const done = (d.requests || []).filter((r) => r.status !== "pending").slice(0, 10);
    const reqRow = (r) => `<li class="approval-row"><div class="approval-main"><strong>${esc(nameOf(r.member_id))} · <span data-raw>${esc(r.title)}</span></strong><span class="meta">${r.cost}점 · ${esc(timeOf(r.created_at))}${r.note ? ` · ${esc(r.note)}` : ""}</span></div><div class="approval-actions">${r.status === "pending" ? button("승인", `data-perk-decide="${esc(r.id)}" data-approve="1"`, "small primary") + button("반려", `data-perk-decide="${esc(r.id)}"`, "small ghost") : requestBadge(r)}</div></li>`;
    const people = state.data.people.filter((x) => x.active).sort((a, b) => a.name.localeCompare(b.name, "ko"));
    const pointsOf = (id) => (d.everyone || []).find((x) => x.member_id === id) || { kudos: 0, badges: 0, earned: 0, held: 0, spent: 0, balance: 0 };
    admin = `<section class="home-card"><header><h2>혜택 신청</h2><span class="meta">대기 ${pending.length}건</span></header>${pending.length ? `<ul class="approval-list">${pending.map(reqRow).join("")}</ul>` : '<p class="meta">기다리는 신청이 없어요.</p>'}
        ${done.length ? `<details><summary class="meta">처리한 신청 ${done.length}건</summary><ul class="approval-list">${done.map(reqRow).join("")}</ul></details>` : ""}</section>
      <section class="home-card"><header><h2>팀원 포인트</h2><span class="meta">관리자만 봐요 · 이름순</span></header><div class="table-wrap"><table class="reward-table"><thead><tr><th scope="col">팀원</th><th scope="col" class="num">칭찬</th><th scope="col" class="num">배지</th><th scope="col" class="num">적립</th><th scope="col" class="num">사용·대기</th><th scope="col" class="num">잔액</th></tr></thead><tbody>${people.map((x) => { const q = pointsOf(x.id); return `<tr><th scope="row">${esc(x.name)}</th><td class="num">${q.kudos}</td><td class="num">${q.badges}</td><td class="num">${q.earned}</td><td class="num">${q.spent + q.held}</td><td class="num"><strong>${q.balance}</strong></td></tr>`; }).join("")}</tbody></table></div></section>`;
  }
  return hero("혜택 포인트", `받은 칭찬 1장에 ${d.rules.kudos}점, 배지 1개에 ${d.rules.badge}점이 쌓여요. 쌓인 포인트로 팀 혜택을 신청해요.`, false, "오늘 " + dateLabel(today())) +
    `<section class="home-card points-card"><header><h2>내 포인트</h2>${button("칭찬·배지 보기", 'data-go="kudos"', "small ghost")}</header>
      <div class="reward-stats">${moneyStat("쓸 수 있는 포인트", `${p.balance}점`)}${moneyStat("적립", `${p.earned}점`, `칭찬 ${p.kudos}장 · 배지 ${p.badges}개`)}${moneyStat("사용·검토 중", `${p.spent + p.held}점`, p.held ? `검토 중 ${p.held}점` : "")}</div></section>` +
    `<section class="home-card"><header><h2>신청할 수 있는 혜택</h2>${manager ? `<div class="row">${d.perks.length ? "" : button("기본 혜택 추가", 'data-perk-defaults="1"', "small")}${button("＋ 혜택", 'data-perk-edit="new"', "small primary")}</div>` : ""}</header>${catalogue}</section>` +
    `<section class="home-card"><header><h2>내 신청</h2></header>${mine}</section>` + admin;
}
function editPerk(perk) {
  modal(perk ? "혜택 수정" : "혜택 추가",
    field("혜택 이름", input("title", perk?.title || "", 'required maxlength="60" placeholder="예: 학습비 5만원"'), true) +
    field("설명 · 선택", input("description", perk?.description || "", 'maxlength="200" placeholder="예: 책·강의·컨퍼런스"'), true) +
    field("필요 포인트", input("cost", perk?.cost ?? 100, 'type="number" min="1" max="100000" required')) +
    (perk ? `<label class="inline-check wide"><input type="checkbox" name="active" ${perk.active ? "checked" : ""}> 팀원에게 보이기</label>` : ""),
    async (values, form) => {
      await rpc("gs_perks", { input: { action: "save_perk", id: perk?.id, version: perk?.version, title: values.title, description: values.description, cost: Number(values.cost), active: perk ? form.get("active") === "on" : true } });
      perksData = null;
      flash(perk ? "혜택을 고쳤어요." : "혜택을 추가했어요.");
      return {};
    }, perk ? "저장" : "추가");
}
function myPointsLine() {
  if (!planAllows("perks")) return "";
  if (!perksData) { loadPerks(); return ""; }
  return `<p class="meta">혜택 포인트 <strong>${perksData.points.balance}점</strong> · ${button("혜택 보기", 'data-go="perks"', "small ghost")}</p>`;
}

// ── F18 분기 회고 ──
var quarterOf = (day) => `${day.slice(0, 4)}-Q${Math.floor((Number(day.slice(5, 7)) - 1) / 3) + 1}`;
function quarterRange(q) {
  const [y, n] = [Number(q.slice(0, 4)), Number(q.slice(6))];
  const start = `${y}-${String((n - 1) * 3 + 1).padStart(2, "0")}-01`;
  const end = new Date(Date.UTC(y, n * 3, 0)).toISOString().slice(0, 10);
  return { from: start, to: end };
}
function recentQuarters() {
  const out = [];
  let q = quarterOf(today());
  for (let i = 0; i < 4; i++) {
    out.push(q);
    const [y, n] = [Number(q.slice(0, 4)), Number(q.slice(6))];
    q = n === 1 ? `${y - 1}-Q4` : `${y}-Q${n - 1}`;
  }
  return out;
}
var quarterLabel = (q) => `${q.slice(0, 4)}년 ${q.slice(6)}분기`;
function retroModel(r) {
  const people = state.data.people.filter((p) => p.active || r.kudos.some((k) => k.to === p.id)).sort((a, b) => a.name.localeCompare(b.name, "ko"));
  const stickerCount = new Map();
  for (const k of r.kudos) stickerCount.set(k.sticker, (stickerCount.get(k.sticker) || 0) + 1);
  const topStickers = [...stickerCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const team = r.awards.filter((a) => a.member_id === TEAM_ID);
  const rows = people.map((p) => {
    const received = r.kudos.filter((k) => k.to === p.id);
    const sent = r.kudos.filter((k) => k.from === p.id).length;
    const awards = r.awards.filter((a) => a.member_id === p.id);
    const quote = [...received].sort((a, b) => b.message.length - a.message.length).slice(0, 2);
    return { person: p, received, sent, awards, quote };
  }).filter((x) => x.received.length || x.sent || x.awards.length);
  return { team, topStickers, rows };
}
function retroText(r) {
  const m = retroModel(r);
  const lines = [`# ${quarterLabel(r.quarter)} 칭찬·배지 회고`, "", `칭찬 카드 ${r.kudos.length}장, 배지 ${r.awards.filter((a) => a.member_id !== TEAM_ID).length}개, 팀 배지 ${m.team.length}개를 함께 만들었어요.`];
  if (m.topStickers.length) lines.push("", "## 가장 많이 받은 칭찬", ...m.topStickers.map(([id, n]) => `- ${(stickers[id] || ["", "칭찬"])[1]} ${n}장`));
  if (m.team.length) lines.push("", "## 팀 배지", ...m.team.map((a) => `- ${badgeInfo[a.badge]?.[1] || a.badge} ${periodLabel(a)}`));
  lines.push("", "## 사람별");
  for (const x of m.rows) {
    lines.push(`- ${x.person.name}: 받은 칭찬 ${x.received.length}장, 보낸 칭찬 ${x.sent}장${x.awards.length ? `, 배지 ${x.awards.map((a) => badgeInfo[a.badge]?.[1] || a.badge).join("·")}` : ""}`);
    for (const k of x.quote) lines.push(`  - "${k.message}" — ${nameOf(k.from)}`);
  }
  lines.push("", "## 다음 분기에 이어 갈 것", "- (회의에서 함께 적어요)");
  return lines.join("\n");
}
function retroSection() {
  const options = recentQuarters().map((q) => ({ id: q, name: quarterLabel(q) }));
  const r = retroData;
  let body = '<p class="meta">분기마다 받은 칭찬과 배지를 모아 회고 자료로 정리해요. 분기 회고 회의에서 함께 읽어 보세요.</p>';
  if (r) {
    const m = retroModel(r);
    body = `<div class="reward-stats">${moneyStat("칭찬 카드", `${r.kudos.length}장`)}${moneyStat("개인 배지", `${r.awards.filter((a) => a.member_id !== TEAM_ID).length}개`)}${moneyStat("팀 배지", `${m.team.length}개`)}</div>
      ${m.topStickers.length ? `<p class="meta">가장 많이 받은 칭찬: ${m.topStickers.map(([id, n]) => `${(stickers[id] || ["💐"])[0]} ${esc((stickers[id] || ["", "칭찬"])[1])} ${n}장`).join(" · ")}</p>` : ""}
      ${m.rows.length ? `<ul class="shelf-list retro-list">${m.rows.map((x) => `<li class="shelf-row"><div><strong>${esc(x.person.name)}</strong><span class="meta">받은 칭찬 ${x.received.length} · 보낸 칭찬 ${x.sent}</span></div><div><div class="badge-shelf">${badgeShelf(x.awards)}</div>${x.quote.map((k) => `<p class="kudos-message" data-raw>"${esc(k.message)}" <span class="meta">— ${esc(nameOf(k.from))}</span></p>`).join("")}</div></li>`).join("")}</ul>` : '<p class="meta">이 분기에는 칭찬과 배지가 없어요.</p>'}
      <div class="row">${button("회고 문서로 복사", 'data-retro="copy"', "small primary")}</div>`;
  }
  return `<section class="home-card"><header><h2>분기 회고</h2></header><form id="retroForm" class="row">${select("quarter", options, r?.quarter || options[0].id)}${button("정리하기", 'data-retro="load"', "small")}</form>${body}</section>`;
}

// ── F20 보너스 단계 · F19 베스팅 (성과 보상 screen) ──
function tierLadder(m, tiers, base) {
  if (!tiers?.length) return "";
  const ach = m.achievement == null ? null : m.achievement * 100;
  const steps = [{ at: 0, percent: base, label: "기본" }, ...tiers];
  return `<ol class="tier-ladder">${steps.map((t, i) => {
    const reached = ach != null && ach >= t.at;
    const current = reached && (i === steps.length - 1 || ach < steps[i + 1].at);
    return `<li class="${current ? "current" : reached ? "reached" : ""}"><strong>${t.label || `달성률 ${t.at}%`}</strong><span>분배 ${t.percent}%</span></li>`;
  }).join("")}</ol>${m.next_tier ? `<p class="meta tier-next">다음 단계까지 매출 <strong>${esc(moneyShort(m.next_tier.revenue_gap))}</strong> 남았어요. 달성률 ${m.next_tier.at}%가 되면 분배 비율이 ${m.next_tier.percent}%로 올라가 재원이 약 ${esc(moneyShort(m.next_tier.pool))}이 돼요.</p>` : ach != null ? '<p class="meta tier-next">가장 높은 단계에 도달했어요.</p>' : ""}`;
}
function incentiveCard() {
  const s = rewardsData.settings;
  const m = rewardsData.money;
  const vest = rewardsData.vesting || [];
  const unit = s.vest_unit || "주";
  const num = (n) => Number(n || 0).toLocaleString("ko-KR");
  const vestTable = vest.length ? `<div class="table-wrap"><table class="reward-table"><thead><tr><th scope="col">팀원</th><th scope="col" class="num">부여</th><th scope="col" class="num">베스팅 완료</th><th scope="col" class="num">남은 수량</th><th scope="col">다음 베스팅</th></tr></thead><tbody>${vest.sort((a, b) => nameOf(a.member_id).localeCompare(nameOf(b.member_id), "ko")).map((v) => `<tr><th scope="row">${esc(nameOf(v.member_id))}<span class="meta">${v.grants.length}개 라운드</span></th><td class="num">${num(v.granted)}${esc(v.unit)}</td><td class="num"><strong>${num(v.vested)}${esc(v.unit)}</strong><span class="meta">${v.granted ? Math.round(100 * v.vested / v.granted) : 0}%</span></td><td class="num">${num(v.granted - v.vested)}${esc(v.unit)}</td><td>${v.next_day ? esc(dateLabel(v.next_day)) : '<span class="meta">완료</span>'}</td></tr>`).join("")}</tbody></table></div>`
    : `<p class="meta">${s.vest_units ? "확정한 기여 지분이 생기면 여기에 부여·베스팅 현황이 보여요." : "라운드당 부여 수량을 정하면, 확정한 기여 지분에 따라 스톡옵션(또는 성과급)이 부여되고 매달 베스팅돼요."}</p>`;
  return `<section class="home-card"><header><h2>보너스 단계 · 베스팅</h2>${button("설정", 'data-reward="incentives"', "small")}</header>
    <h3 class="setup-sub">목표 달성 보너스 단계</h3>${s.tiers.length ? tierLadder(m, s.tiers, s.pool_percent) : '<p class="meta">달성률 구간마다 분배 비율을 올려 "조금만 더" 동기를 만들어요. 예: 80% → 8%, 100% → 12%, 120% → 15%.</p>'}
    <h3 class="setup-sub">기여 지분 연동 베스팅${s.vest_units ? ` · 라운드당 ${num(s.vest_units)}${esc(unit)}, ${s.vest_months}개월${s.vest_cliff ? `, 클리프 ${s.vest_cliff}개월` : ""}` : ""}</h3>${vestTable}
    <p class="meta">베스팅은 각 라운드 종료일부터 매달 같은 양씩 쌓여요. 확정할 때의 설정이 그 라운드에 적용돼요. 실제 부여는 계약서와 주주총회 등 정해진 절차를 따라야 해요.</p></section>`;
}
function editIncentives() {
  const s = rewardsData.settings;
  const tiers = [...s.tiers, {}, {}, {}].slice(0, Math.max(3, s.tiers.length + 1)).slice(0, 5);
  const tierRows = tiers.map((t, i) => `<div class="setup-member tier-row" role="group" aria-label="${i + 1}번째 단계"><input name="t_at" type="number" step="0.1" min="1" max="300" placeholder="달성률 %" value="${esc(t.at ?? "")}" aria-label="달성률 기준 %"><input name="t_pct" type="number" step="0.1" min="0" max="100" placeholder="분배 비율 %" value="${esc(t.percent ?? "")}" aria-label="분배 비율 %"></div>`).join("");
  modal("보너스 단계 · 포인트 · 베스팅",
    `<fieldset class="wide settings-ai"><legend>목표 달성 보너스 단계 · 최대 5개</legend><p class="meta">기본 분배 비율은 ${s.pool_percent}%예요. 달성률이 기준 이상이면 그 단계의 비율을 써요. 비워 두면 단계 없이 기본 비율만 써요.</p>${tierRows}</fieldset>` +
    `<fieldset class="wide settings-ai"><legend>혜택 포인트</legend><div class="reward-weights">${field("받은 칭찬 1장", input("points_kudos", s.points_kudos, 'type="number" min="0" max="1000" required'))}${field("배지 1개", input("points_badge", s.points_badge, 'type="number" min="0" max="1000" required'))}</div></fieldset>` +
    `<fieldset class="wide settings-ai"><legend>기여 지분 연동 베스팅</legend><div class="reward-weights">${field("라운드당 부여 수량 · 비우면 끔", input("vest_units", s.vest_units ?? "", 'type="number" min="0" step="1" placeholder="예: 10000"'))}${field("단위", input("vest_unit", s.vest_unit, 'maxlength="10" placeholder="주 또는 원"'))}${field("베스팅 기간 (개월)", input("vest_months", s.vest_months, 'type="number" min="1" max="120" required'))}${field("클리프 (개월)", input("vest_cliff", s.vest_cliff, 'type="number" min="0" max="120" required'))}</div></fieldset>`,
    async (values, form) => {
      const ats = form.getAll("t_at");
      const pcts = form.getAll("t_pct");
      const result = await rpc("gs_rewards", { input: { action: "save_incentives", version: s.version,
        tiers: ats.map((at, i) => ({ at: at === "" ? null : Number(at), percent: pcts[i] === "" ? 0 : Number(pcts[i]) })).filter((t) => t.at != null),
        points_kudos: Number(values.points_kudos), points_badge: Number(values.points_badge),
        vest_units: values.vest_units === "" ? null : Number(values.vest_units), vest_unit: values.vest_unit, vest_months: Number(values.vest_months), vest_cliff: Number(values.vest_cliff) } });
      Object.assign(rewardsData, result);
      teamReward = null;
      perksData = null;
      flash("보너스 단계·포인트·베스팅 설정을 저장했어요.");
      return {};
    });
}

document.addEventListener("click", async (event) => {
  const c = event.target.closest("[data-perk-request],[data-perk-cancel],[data-perk-edit],[data-perk-decide],[data-perk-defaults],[data-retro]");
  if (!c) return;
  const d = c.dataset;
  if (d.perkEdit) return editPerk(d.perkEdit === "new" ? null : perksData.perks.find((p) => p.id === d.perkEdit));
  if (d.retro === "copy") {
    try { await navigator.clipboard.writeText(retroText(retroData)); flash("회고 문서를 복사했어요. 회의록에 붙여 넣으세요."); } catch { flash("복사하지 못했어요."); }
    return;
  }
  if (saving) return;
  saving = c.disabled = true;
  try {
    if (d.retro === "load") {
      const quarter = $("retroForm").elements.quarter.value;
      retroData = { quarter, ...(await rpc("gs_recognition", { input: { action: "retro", ...quarterRange(quarter) } })) };
    } else if (d.perkRequest) {
      const perk = perksData.perks.find((p) => p.id === d.perkRequest);
      const note = prompt(`'${perk.title}' (${perk.cost}점)을 신청할게요. 관리자에게 남길 메모가 있으면 적어 주세요.`, "");
      if (note === null) return;
      await rpc("gs_perks", { input: { action: "request", perk_id: perk.id, note } });
      flash("혜택을 신청했어요. 결과는 내 신청에서 볼 수 있어요.");
      perksData = null;
    } else if (d.perkCancel) {
      await rpc("gs_perks", { input: { action: "cancel", id: d.perkCancel } });
      flash("신청을 취소했어요. 포인트가 돌아왔어요.");
      perksData = null;
    } else if (d.perkDecide) {
      const r = perksData.requests.find((x) => x.id === d.perkDecide);
      const approve = d.approve === "1";
      const reason = approve ? "" : prompt("반려 사유를 적어 주세요.", "");
      if (!approve && !reason) return;
      await rpc("gs_perks", { input: { action: "decide", id: r.id, version: r.version, approve, reason } });
      flash(approve ? `${nameOf(r.member_id)}님의 '${r.title}' 신청을 승인했어요.` : "신청을 반려했어요. 포인트는 돌려줘요.");
      perksData = null;
    } else if (d.perkDefaults) {
      for (const [title, description, cost] of defaultPerks) await rpc("gs_perks", { input: { action: "save_perk", title, description, cost } });
      flash("기본 혜택 4개를 추가했어요. 팀에 맞게 고쳐 쓰세요.");
      perksData = null;
    }
  } catch (error) {
    flash(error.message);
  } finally {
    saving = false;
    c.disabled = false;
    render();
  }
});
document.addEventListener("submit", (event) => {
  if (event.target.id === "retroForm") event.preventDefault();
});
