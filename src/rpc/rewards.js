// V3.2 · performance rewards (docs/PRD-v3.md F15): contribution shares and payout estimates.
// The automatic score is a reference only — records miss planning, reviews, hiring and other
// unrecorded work — so a manager adjusts each share with a reason and confirms it. Amounts are
// estimates (분배 예상액), not legal equity or a promised payment.
// Visibility: managers only; members get team totals when show_team is on.
import { all, first, stmt, parse, nowIso, uuid, text, isDate, seoulDate, fail, notFound, conflict, guard, guardNew, commit } from '../lib.js';
import { requireManager } from '../context.js';
import { loadRecords, TASK } from './records.js';
import { seoulStart } from './recognition.js';

export const DEFAULT_WEIGHTS = { task: 1, ontime: 0.2, decision: 2, issue: 2, collab: 1, kudos: 1, checkin: 0.1 };
const PRIORITY_POINTS = { '긴급': 3, '높음': 2.5, '보통': 1.5, '낮음': 1, '미지정': 1.5 };
const KUDOS_CAP = 5;
const round1 = (n) => Math.round(n * 10) / 10;

export const weightsOf = (row) => {
  const saved = parse(row?.weights, {});
  return Object.fromEntries(Object.entries(DEFAULT_WEIGHTS).map(([k, v]) => [k, Number.isFinite(Number(saved[k])) ? Number(saved[k]) : v]));
};

// F20 bonus tiers: [{ at: achievement %, percent: payout % }], ascending. Below the first tier the
// base pool_percent applies; at or above a tier, that tier's percent does.
export const tiersOf = (s) => parse(s?.tiers, []).filter((t) => Number.isFinite(t?.at) && Number.isFinite(t?.percent)).sort((a, b) => a.at - b.at);
export function payoutPercent(s, achievement) {
  let pct = Number(s.pool_percent || 0);
  if (achievement == null) return pct;
  for (const t of tiersOf(s)) if (achievement * 100 + 1e-9 >= t.at) pct = t.percent;
  return pct;
}

// Money: payout pool, what it would be at the target, the next bonus tier and the team's equity value.
export function moneyOf(s) {
  const pct = (n) => Number(n || 0) / 100;
  const achievement = s.target_revenue > 0 && s.actual_revenue != null ? s.actual_revenue / s.target_revenue : null;
  const margin = s.actual_revenue > 0 && s.net_profit != null ? s.net_profit / s.actual_revenue : null;
  const nowPct = payoutPercent(s, achievement);
  const pool = s.net_profit != null ? Math.max(0, Math.round(s.net_profit * pct(nowPct))) : null;
  const poolAt = (ratio) => margin != null && s.target_revenue > 0 ? Math.max(0, Math.round(s.target_revenue * ratio * margin * pct(payoutPercent(s, ratio)))) : null;
  const next = achievement == null ? null : tiersOf(s).find((t) => t.at > achievement * 100 + 1e-9);
  const nextTier = next ? { at: next.at, percent: next.percent, revenue_gap: Math.max(0, Math.round(s.target_revenue * next.at / 100 - s.actual_revenue)), pool: poolAt(next.at / 100) } : null;
  const equity = s.valuation != null ? Math.round(s.valuation * pct(s.equity_pool_percent)) : null;
  return { achievement, margin, pool_percent_now: nowPct, pool, pool_at_target: poolAt(1), next_tier: nextTier, tiers: tiersOf(s), team_equity_value: equity };
}

// F19 vesting: each confirmed round grants vest_units × final share, vesting monthly over
// vest_months from the round's end day, nothing before the cliff. Pure (exported for tests).
const addMonths = (day, n) => {
  const [y, m, d] = day.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`;
};
export function vestingOf(rounds, today) {
  const people = new Map();
  for (const r of rounds) {
    if (r.status !== 'confirmed') continue;
    const units = Number(r.money?.vest_units || 0);
    if (!units) continue;
    const months = Math.max(1, Number(r.money.vest_months || 12));
    const cliff = Math.min(months, Math.max(0, Number(r.money.vest_cliff || 0)));
    let elapsed = 0;
    while (elapsed < months && addMonths(r.to, elapsed + 1) <= today) elapsed++;
    const vestedMonths = elapsed < cliff ? 0 : elapsed;
    const nextMonth = vestedMonths >= months ? null : Math.max(elapsed + 1, cliff);
    for (const row of r.rows || []) {
      const grant = Math.round(units * Number(row.final_pct || 0) / 100);
      if (!grant) continue;
      const p = people.get(row.member_id) || { member_id: row.member_id, unit: r.money.vest_unit || '주', granted: 0, vested: 0, next_day: null, grants: [] };
      const vested = Math.floor(grant * vestedMonths / months);
      p.granted += grant;
      p.vested += vested;
      const nextDay = nextMonth == null ? null : addMonths(r.to, nextMonth);
      if (nextDay && (!p.next_day || nextDay < p.next_day)) p.next_day = nextDay;
      p.grants.push({ round_id: r.id, label: r.label, grant, vested, start: r.to, months, cliff });
      people.set(row.member_id, p);
    }
  }
  return [...people.values()];
}

// Pure scoring (exported for tests). `records` are decorated record bodies; days are Seoul dates.
export function scoreMembers({ records, members, kudos = [], checkins = [], from, to, weights = DEFAULT_WEIGHTS }) {
  const inRange = (iso) => { const d = iso && seoulDate(iso); return d && d >= from && d <= to; };
  const score = new Map(members.map((m) => [m.id, { member_id: m.id, score: 0, detail: { tasks: 0, ontime: 0, decisions: 0, issues: 0, collab: 0, kudos: 0, checkins: 0 } }]));
  const add = (id, points, key) => { const s = score.get(id); if (!s) return; s.score += points; if (key) s.detail[key] += 1; };
  for (const r of records) {
    if (r.deletedAt || !inRange(r.updatedAt)) continue;
    if (r.kind === TASK && r.status === '완료') {
      const base = (PRIORITY_POINTS[r.priority] ?? 1.5) * weights.task;
      const onTime = r.due && seoulDate(r.updatedAt) <= r.due;
      const points = base * (onTime ? 1 + weights.ontime : 1);
      if (r.person) { add(r.person, points, 'tasks'); if (onTime && score.has(r.person)) score.get(r.person).detail.ontime += 1; }
      for (const c of r.coowners || []) if (c !== r.person) add(c, points / 2, 'tasks');
    } else if (r.kind === '주요 결정' && r.status === '확정') {
      add(r.dri || r.person, weights.decision, 'decisions');
    } else if (r.kind === '미해결 이슈' && ['확정', '완료'].includes(r.status)) {
      if (r.person) add(r.person, weights.issue, 'issues');
    }
    if (['확정', '완료'].includes(r.status)) for (const c of r.collabPeople || []) add(c, weights.collab, 'collab');
  }
  const kudosCount = new Map();
  for (const k of kudos) kudosCount.set(k.to_member, (kudosCount.get(k.to_member) || 0) + 1);
  for (const [id, n] of kudosCount) { const capped = Math.min(n, KUDOS_CAP); add(id, capped * weights.kudos); if (score.get(id)) score.get(id).detail.kudos = n; }
  for (const c of checkins) { add(c.member_id, c.n * weights.checkin); if (score.get(c.member_id)) score.get(c.member_id).detail.checkins = c.n; }
  const rows = [...score.values()].map((s) => ({ ...s, score: round1(s.score) }));
  const total = rows.reduce((sum, r) => sum + r.score, 0);
  return rows.map((r) => ({ ...r, pct: total > 0 ? round1(100 * r.score / total) : round1(100 / Math.max(1, rows.length)) }));
}

function money(value, label, { required = false } = {}) {
  if (value == null || value === '') { if (required) fail(`${label}을(를) 입력해 주세요.`, '22023'); return null; }
  const n = Number(value);
  if (!Number.isInteger(n) || Math.abs(n) > 1e15) fail(`${label}을(를) 원 단위 숫자로 입력해 주세요.`, '22023');
  return n;
}
function percent(value, label) {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n) || n < 0 || n > 100) fail(`${label}은(는) 0~100 사이로 입력해 주세요.`, '22023');
  return n;
}
const settingsJson = (s) => ({
  target_revenue: s.target_revenue, actual_revenue: s.actual_revenue, net_profit: s.net_profit, pool_percent: s.pool_percent,
  equity_pool_percent: s.equity_pool_percent, valuation: s.valuation, period_label: s.period_label, weights: weightsOf(s),
  show_team: Boolean(s.show_team), tiers: tiersOf(s), points_kudos: s.points_kudos ?? 10, points_badge: s.points_badge ?? 20,
  vest_units: s.vest_units ?? null, vest_unit: s.vest_unit || '주', vest_months: s.vest_months ?? 12, vest_cliff: s.vest_cliff ?? 0,
  version: s.version, updated_at: s.updated_at
});
const roundJson = (r) => ({
  id: r.id, label: r.label, from: r.from_day, to: r.to_day, rows: parse(r.rows, []), money: parse(r.money, {}), status: r.status,
  created_by: r.created_by, created_at: r.created_at, confirmed_by: r.confirmed_by, confirmed_at: r.confirmed_at, version: r.version
});
const day = (v, label) => isDate(v) ? v : fail(`${label}을(를) 확인해 주세요.`, '22007');

async function compute(ctx, from, to) {
  const db = ctx.db;
  const [settings, records, members, kudos, checkins] = await Promise.all([
    first(db, 'SELECT * FROM reward_settings WHERE id = ?', 'main'),
    loadRecords(db, { includeDeleted: false }),
    all(db, 'SELECT id, name FROM members WHERE active = 1 ORDER BY name'),
    all(db, 'SELECT to_member FROM kudos WHERE deleted_at IS NULL AND created_at >= ? AND created_at < ?', seoulStart(from), seoulStart(nextDay(to))),
    all(db, `SELECT member_id, COUNT(*) AS n FROM scrum_entries WHERE status = 'submitted' AND day >= ? AND day <= ? GROUP BY member_id`, from, to)
  ]);
  return scoreMembers({ records, members, kudos, checkins, from, to, weights: weightsOf(settings) });
}
const nextDay = (d) => new Date(Date.parse(`${d}T12:00:00Z`) + 864e5).toISOString().slice(0, 10);

// input.action: summary (anyone) | get | save_settings | compute | save_round | delete_round (managers)
export async function gs_rewards(ctx, { input = {} }) {
  const db = ctx.db;
  const s = await first(db, 'SELECT * FROM reward_settings WHERE id = ?', 'main');
  if (input.action === 'summary') {
    // Team totals only — no per-person shares or amounts.
    if (!s.show_team && !ctx.manager) return { shown: false };
    const m = moneyOf(s);
    return { shown: true, period_label: s.period_label, achievement: m.achievement, pool: m.pool, pool_at_target: m.pool_at_target, team_equity_value: m.team_equity_value,
      pool_percent_now: m.pool_percent_now, base_percent: s.pool_percent, next_tier: m.next_tier, tiers: m.tiers };
  }
  requireManager(ctx);
  if (input.action === 'get') {
    const rounds = await all(db, 'SELECT * FROM contribution_rounds ORDER BY created_at DESC LIMIT 20');
    const list = rounds.map(roundJson);
    return { settings: settingsJson(s), money: moneyOf(s), rounds: list, vesting: vestingOf(list, seoulDate()) };
  }
  if (input.action === 'save_settings') {
    if (Number(input.version) !== s.version) conflict();
    const w = input.weights && typeof input.weights === 'object' ? input.weights : {};
    const weights = Object.fromEntries(Object.keys(DEFAULT_WEIGHTS).map((k) => {
      const n = w[k] == null || w[k] === '' ? DEFAULT_WEIGHTS[k] : Number(w[k]);
      if (!Number.isFinite(n) || n < 0 || n > 100) fail('가중치는 0~100 사이 숫자로 입력해 주세요.', '22023');
      return [k, n];
    }));
    const next = {
      target_revenue: money(input.target_revenue, '목표 매출'), actual_revenue: money(input.actual_revenue, '실제 매출'), net_profit: money(input.net_profit, '순이익'),
      pool_percent: percent(input.pool_percent, '분배 비율'), equity_pool_percent: percent(input.equity_pool_percent, '팀 지분율'), valuation: money(input.valuation, '기업 가치'),
      period_label: text(input.period_label, 40, { label: '기간 이름' })
    };
    if (next.target_revenue != null && next.target_revenue < 0) fail('목표 매출은 0 이상이어야 해요.', '22023');
    await commit(db, [
      guard(db, 'reward_settings', 'main', s.version),
      stmt(db, `UPDATE reward_settings SET target_revenue = ?, actual_revenue = ?, net_profit = ?, pool_percent = ?, equity_pool_percent = ?, valuation = ?,
        period_label = ?, weights = ?, show_team = ?, version = version + 1, updated_at = ? WHERE id = 'main'`,
        next.target_revenue, next.actual_revenue, next.net_profit, next.pool_percent, next.equity_pool_percent, next.valuation,
        next.period_label, JSON.stringify(weights), input.show_team === false ? 0 : 1, nowIso())
    ]);
    const saved = await first(db, 'SELECT * FROM reward_settings WHERE id = ?', 'main');
    return { settings: settingsJson(saved), money: moneyOf(saved) };
  }
  if (input.action === 'save_incentives') {
    // F20 tiers, F17 point values, F19 vesting plan.
    if (Number(input.version) !== s.version) conflict();
    const raw = Array.isArray(input.tiers) ? input.tiers.filter((t) => t && t.at !== '' && t.at != null) : [];
    if (raw.length > 5) fail('보너스 단계는 5개까지 둘 수 있어요.', '22023');
    const tiers = raw.map((t) => {
      const at = Number(t.at);
      if (!Number.isFinite(at) || at <= 0 || at > 300) fail('달성률 기준은 1~300% 사이로 입력해 주세요.', '22023');
      return { at: Math.round(at * 10) / 10, percent: percent(t.percent, '단계별 분배 비율') };
    }).sort((a, b) => a.at - b.at);
    if (new Set(tiers.map((t) => t.at)).size !== tiers.length) fail('같은 달성률 기준이 두 번 들어 있어요.', '22023');
    if (tiers.some((t, i) => i && t.percent < tiers[i - 1].percent)) fail('달성률이 높은 단계일수록 분배 비율이 같거나 커야 해요.', '22023');
    const pts = (v, label) => { const n = Number(v ?? 0); if (!Number.isInteger(n) || n < 0 || n > 1000) fail(`${label}는 0~1000 사이 정수로 입력해 주세요.`, '22023'); return n; };
    const units = input.vest_units == null || input.vest_units === '' ? null : Number(input.vest_units);
    if (units != null && (!Number.isInteger(units) || units < 0 || units > 1e12)) fail('라운드당 부여 수량은 0 이상의 정수로 입력해 주세요.', '22023');
    const months = Number(input.vest_months ?? 12);
    const cliff = Number(input.vest_cliff ?? 0);
    if (!Number.isInteger(months) || months < 1 || months > 120) fail('베스팅 기간은 1~120개월로 입력해 주세요.', '22023');
    if (!Number.isInteger(cliff) || cliff < 0 || cliff > months) fail('클리프는 0개월 이상, 베스팅 기간 이하로 입력해 주세요.', '22023');
    await commit(db, [
      guard(db, 'reward_settings', 'main', s.version),
      stmt(db, `UPDATE reward_settings SET tiers = ?, points_kudos = ?, points_badge = ?, vest_units = ?, vest_unit = ?, vest_months = ?, vest_cliff = ?,
        version = version + 1, updated_at = ? WHERE id = 'main'`,
        JSON.stringify(tiers), pts(input.points_kudos, '칭찬 1장 포인트'), pts(input.points_badge, '배지 1개 포인트'), units,
        text(input.vest_unit, 10, { label: '단위' }) || '주', months, cliff, nowIso())
    ]);
    const saved = await first(db, 'SELECT * FROM reward_settings WHERE id = ?', 'main');
    return { settings: settingsJson(saved), money: moneyOf(saved) };
  }
  if (input.action === 'compute') {
    const from = day(input.from, '시작일');
    const to = day(input.to, '종료일');
    if (to < from) fail('종료일은 시작일 이후여야 해요.', '22023');
    return { from, to, rows: await compute(ctx, from, to) };
  }
  if (input.action === 'save_round') {
    const prior = input.id ? await first(db, 'SELECT * FROM contribution_rounds WHERE id = ?', input.id) : null;
    if (input.id && !prior) notFound('기여 지분 기록을 찾을 수 없어요.');
    if (prior && prior.status === 'confirmed') fail('확정한 기여 지분은 고칠 수 없어요. 새로 계산해 주세요.', '55000');
    if (prior && Number(input.version) !== prior.version) conflict();
    const from = day(input.from, '시작일');
    const to = day(input.to, '종료일');
    if (to < from) fail('종료일은 시작일 이후여야 해요.', '22023');
    const label = text(input.label, 60, { required: true, label: '이름' });
    const members = new Set((await all(db, 'SELECT id FROM members')).map((m) => m.id));
    const auto = new Map((await compute(ctx, from, to)).map((r) => [r.member_id, r]));
    const rows = (Array.isArray(input.rows) ? input.rows : []).filter((r) => members.has(r?.member_id)).map((r) => {
      const a = auto.get(r.member_id);
      const final = percent(r.final_pct, '기여 지분');
      const reason = text(r.reason, 200, { label: '조정 사유' });
      if (a && Math.abs(final - a.pct) >= 0.05 && !reason) fail('자동 계산과 다르게 조정한 사람은 사유를 적어 주세요.', '22023');
      return { member_id: r.member_id, auto_score: a?.score ?? 0, auto_pct: a?.pct ?? 0, final_pct: Math.round(final * 10) / 10, reason, detail: a?.detail || {} };
    });
    if (new Set(rows.map((r) => r.member_id)).size !== rows.length) fail('같은 팀원이 두 번 들어 있어요.', '22023');
    const sum = rows.reduce((t, r) => t + r.final_pct, 0);
    if (!rows.length || Math.abs(sum - 100) > 0.5) fail(`기여 지분의 합이 100%가 되어야 해요. (지금 ${Math.round(sum * 10) / 10}%)`, '22023');
    const confirm = input.confirm === true;
    const now = nowIso();
    const id = prior?.id || uuid();
    const snapshot = confirm ? JSON.stringify({ ...settingsJson(s), ...moneyOf(s) }) : '{}';
    await commit(db, [
      prior ? guard(db, 'contribution_rounds', id, prior.version) : guardNew(db, 'contribution_rounds', id),
      prior
        ? stmt(db, `UPDATE contribution_rounds SET label = ?, from_day = ?, to_day = ?, rows = ?, money = ?, status = ?, confirmed_by = ?, confirmed_at = ?, version = version + 1, updated_at = ? WHERE id = ?`,
          label, from, to, JSON.stringify(rows), snapshot, confirm ? 'confirmed' : 'draft', confirm ? ctx.me : null, confirm ? now : null, now, id)
        : stmt(db, `INSERT INTO contribution_rounds (id, label, from_day, to_day, rows, money, status, created_by, created_at, confirmed_by, confirmed_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
          id, label, from, to, JSON.stringify(rows), snapshot, confirm ? 'confirmed' : 'draft', ctx.me, now, confirm ? ctx.me : null, confirm ? now : null, now)
    ]);
    return roundJson(await first(db, 'SELECT * FROM contribution_rounds WHERE id = ?', id));
  }
  if (input.action === 'delete_round') {
    const prior = await first(db, 'SELECT * FROM contribution_rounds WHERE id = ?', input.id);
    if (!prior) notFound('기여 지분 기록을 찾을 수 없어요.');
    if (prior.status === 'confirmed') fail('확정한 기여 지분은 지울 수 없어요.', '55000');
    await commit(db, [stmt(db, 'DELETE FROM contribution_rounds WHERE id = ?', prior.id)]);
    return {};
  }
  fail('지원하지 않는 작업이에요.', '22023');
}
