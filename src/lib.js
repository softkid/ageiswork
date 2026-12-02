// Shared helpers for the Worker.

export class RpcError extends Error {
  constructor(message, code = 'P0001', status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export const fail = (message, code, status) => { throw new RpcError(message, code, status); };
export const denied = (message = '권한이 없어요.') => fail(message, '42501', 403);
export const conflict = () => fail('다른 사람이 먼저 수정했어요. 새로고침 후 다시 시도해 주세요.', '40001', 409);
export const notFound = (message = '기록을 찾을 수 없어요.') => fail(message, 'P0002', 404);

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...headers } });

export const nowIso = () => new Date().toISOString();
export const uuid = () => crypto.randomUUID();

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v) => typeof v === 'string' && UUID_RE.test(v);

export const shift = (date, days) => new Date(Date.parse(`${date}T12:00:00Z`) + days * 864e5).toISOString().slice(0, 10);
export const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) && shift(v, 0) === v;
export const monday = (date) => shift(date, -(((new Date(`${date}T12:00:00Z`)).getUTCDay() + 6) % 7));
const seoul = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
export const seoulDate = (v = new Date()) => seoul.format(new Date(v));

export const parse = (text, fallback = null) => {
  if (text == null) return fallback;
  try { return JSON.parse(text); } catch { return fallback; }
};

// Text normalisation / validation
export function text(value, max, { required = false, label = '값' } = {}) {
  const v = value == null ? '' : String(value).trim();
  if (required && !v) fail(`${label}을(를) 입력해 주세요.`, '22023');
  if (v.length > max) fail(`${label}은(는) ${max}자 이내로 입력해 주세요.`, '22023');
  return v;
}
export function optDate(value, label = '날짜') {
  if (value == null || value === '') return null;
  if (!isDate(value)) fail(`${label} 형식을 확인해 주세요.`, '22007');
  return value;
}
export function url(value, max = 1500) {
  const v = text(value, max, { label: '링크' });
  if (v && !/^https?:\/\//i.test(v)) fail('링크는 http(s)로 시작해야 해요.', '22023');
  return v;
}
export function int(value, { min = 0, max = 1e9, label = '금액', required = true } = {}) {
  if (value == null || value === '') {
    if (required) fail(`${label}을(를) 입력해 주세요.`, '22023');
    return null;
  }
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) fail(`${label}을(를) 확인해 주세요.`, '22023');
  return n;
}
export function oneOf(value, list, label = '값') {
  if (!list.includes(value)) fail(`${label}을(를) 확인해 주세요.`, '22023');
  return value;
}
export const bool = (v) => v === true || v === 'true' || v === 'on' || v === 1 || v === '1';

export const ids = (value, allowed) => {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  return [...new Set(list.filter((id) => typeof id === 'string' && allowed.has(id)))];
};

// D1 helpers
export const all = async (db, sql, ...args) => (await db.prepare(sql).bind(...args).all()).results;
export const first = (db, sql, ...args) => db.prepare(sql).bind(...args).first();
export const run = (db, sql, ...args) => db.prepare(sql).bind(...args).run();
export const stmt = (db, sql, ...args) => db.prepare(sql).bind(...args);

// Optimistic-lock guard: fails the whole D1 batch (transaction) when the row's
// version has moved on. json('…') on invalid text raises "malformed JSON".
export const guard = (db, table, id, version) =>
  db.prepare(`SELECT CASE WHEN EXISTS (SELECT 1 FROM ${table} WHERE id = ? AND version = ?) THEN 1 ELSE json('version_conflict') END`).bind(id, version);
export const guardNew = (db, table, id) =>
  db.prepare(`SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM ${table} WHERE id = ?) THEN 1 ELSE json('version_conflict') END`).bind(id);

export async function commit(db, statements) {
  try {
    return await db.batch(statements);
  } catch (error) {
    if (/malformed JSON|UNIQUE constraint/i.test(String(error?.message || error))) conflict();
    throw error;
  }
}
