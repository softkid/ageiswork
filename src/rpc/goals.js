// V3.1 · squad goals (docs/PRD-v3.md F8): an OKR line per squad (= part) with 1–3 key metrics.
// Managers and the squad's lead create, edit and archive goals; anyone can link a task to one.
// Progress is not stored — the client computes it from the tasks whose body.goalId points here.
import { all, first, stmt, parse, nowIso, uuid, text, fail, denied, notFound, conflict, guard, guardNew, commit } from '../lib.js';
import { leadsPart } from '../context.js';

export const MAX_METRICS = 3;

export const goalJson = (g) => ({
  id: g.id, part_id: g.part_id, title: g.title, period: g.period, metrics: parse(g.metrics, []),
  archived: Boolean(g.archived_at), created_by: g.created_by, version: g.version, updated_at: g.updated_at
});

export const activeGoals = async (db) => (await all(db, 'SELECT * FROM goals WHERE archived_at IS NULL ORDER BY created_at')).map(goalJson);

const canManage = (ctx, part) => ctx.manager || leadsPart(ctx, part);

function metricNumber(value, label) {
  if (value == null || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n) || Math.abs(n) > 1e15) fail(`${label}을(를) 숫자로 입력해 주세요.`, '22023');
  return n;
}
function cleanMetrics(list) {
  const rows = (Array.isArray(list) ? list : []).filter((m) => m && String(m.name || '').trim());
  if (rows.length > MAX_METRICS) fail(`핵심 지표는 ${MAX_METRICS}개까지 둘 수 있어요.`, '22023');
  return rows.map((m, i) => ({
    name: text(m.name, 60, { required: true, label: `${i + 1}번째 지표 이름` }),
    current: metricNumber(m.current, `${i + 1}번째 지표의 현재 값`),
    target: metricNumber(m.target, `${i + 1}번째 지표의 목표 값`),
    unit: text(m.unit, 12, { label: '단위' })
  }));
}

// input.action: save (create / edit, or metrics only) | archive | restore
export async function gs_goals(ctx, { input = {} }) {
  const db = ctx.db;
  if (input.action === 'list') return activeGoals(db);
  const prior = input.id ? await first(db, 'SELECT * FROM goals WHERE id = ?', input.id) : null;
  if (input.action === 'archive' || input.action === 'restore') {
    if (!prior) notFound('목표를 찾을 수 없어요.');
    if (!canManage(ctx, prior.part_id)) denied('관리자와 그 스쿼드의 리드만 목표를 정리할 수 있어요.');
    if (Number(input.version) !== prior.version) conflict();
    await commit(db, [
      guard(db, 'goals', prior.id, prior.version),
      stmt(db, 'UPDATE goals SET archived_at = ?, version = version + 1, updated_at = ? WHERE id = ?', input.action === 'archive' ? nowIso() : null, nowIso(), prior.id)
    ]);
    return goalJson(await first(db, 'SELECT * FROM goals WHERE id = ?', prior.id));
  }
  if (input.action !== 'save') fail('지원하지 않는 작업이에요.', '22023');
  const part = prior ? prior.part_id : input.part_id;
  if (!prior && !(part && await first(db, 'SELECT id FROM parts WHERE id = ? AND active = 1', part))) fail('목표를 둘 스쿼드를 골라 주세요.', '22023');
  if (!canManage(ctx, part)) denied('관리자와 그 스쿼드의 리드만 목표를 정할 수 있어요.');
  if (prior && Number(input.version) !== prior.version) conflict();
  if (prior?.archived_at) fail('보관한 목표는 되살린 뒤 수정해 주세요.', '55000');
  const title = text(input.title, 160, { required: true, label: '목표' });
  const period = text(input.period, 40, { label: '기간' });
  const metrics = JSON.stringify(cleanMetrics(input.metrics));
  const now = nowIso();
  const id = prior?.id || uuid();
  await commit(db, prior
    ? [guard(db, 'goals', id, prior.version), stmt(db, 'UPDATE goals SET title = ?, period = ?, metrics = ?, version = version + 1, updated_at = ? WHERE id = ?', title, period, metrics, now, id)]
    : [guardNew(db, 'goals', id), stmt(db, 'INSERT INTO goals (id, part_id, title, period, metrics, created_by, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)', id, part, title, period, metrics, ctx.me, now, now)]);
  return goalJson(await first(db, 'SELECT * FROM goals WHERE id = ?', id));
}
