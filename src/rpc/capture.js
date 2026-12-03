// V6-F1 composer (docs/PRD-v6.md): "write once, AI files it".
// gs_capture { action: 'parse', text, record_id?, ai? }  → proposed operations (nothing saved)
// gs_capture { action: 'apply', ops, text }               → saves the operations the person kept
// Operations:
//   { op: 'update', id, version, title, changes: { status?, evidence?, link?, due? } }
//   { op: 'create', title, kind, status, person, part, due, evidence, link }
//   { op: 'checkin', phase: 'morning' | 'evening', text }
// The rule parser below always works (no AI, plan without `ai`, provider down); the AI parser is
// tried first when the caller asks for it, and its answer is validated by the same rules.
import { all, first, fail, isDate, monday, seoulDate, shift, text as clean, uuid, commit } from '../lib.js';
import { loadRecords, lookups, prepareSave, assigned, TASK, TASK_STATUSES } from './records.js';
import { recordPushes } from '../push.js';
import { aiEnabled, ask, parseModelJson, modelLabel } from './ai.js';
import { gs_daily_scrum_save } from './scrum.js';

const MAX_TEXT = 4000;
const MAX_OPS = 12;
const OPEN = (r) => !r.deletedAt && !['완료', '취소'].includes(r.status);
const KINDS = { task: TASK, issue: '미해결 이슈', decision: '주요 결정', collab: '협업 확인' };

// ── text helpers ──
const norm = (s) => String(s || '').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// Character bigrams per word: works for Korean (no stemming needed) and English alike.
function grams(s) {
  const out = new Set();
  for (const w of norm(s).split(' ')) {
    if (!w) continue;
    if (w.length === 1) out.add(w);
    for (let i = 0; i < w.length - 1; i++) out.add(w.slice(i, i + 2));
  }
  return out;
}
export function similarity(clause, title) {
  const t = grams(title);
  if (!t.size) return 0;
  const c = grams(clause);
  let hit = 0;
  for (const g of t) if (c.has(g)) hit++;
  return hit / t.size;
}

const DONE = /(끝냈|끝났|끝내|끝남|끝!|끝\b|완료|마쳤|마무리|고쳤|해결|머지|merge|배포했|올렸|보냈|제출|반영했|처리했|정리했|만들었|작성했|done|finished|fixed|merged|shipped|completed|deployed|sent|wrapped up)/i;
const START = /(시작했|시작함|진행 ?중|하는 ?중|작업 ?중|착수|started|working on|in progress)/i;
const HOLD = /(막혔|막힘|보류|대기 ?중|기다리는 ?중|blocked|on hold|waiting)/i;
const FUTURE = /(내일|모레|다음 ?주|할게|할 거|할 예정|예정|하려고|해야|시작할|tomorrow|next week|will |going to|plan to|need to|to do)/i;
const ISSUE = /(문제|이슈|버그가|장애|오류가|에러가|issue|bug|incident|problem)/i;
const EVIDENCE = /(\bPR\s*#?\d+|#\d{2,}|https?:\/\/\S+|커밋|commit [0-9a-f]{6,})/i;
const URL = /https?:\/\/[^\s)]+/i;

// Split a paragraph into clauses: sentences, lines, and Korean "…했고 / …했는데" joins.
export function clauses(input) {
  return String(input || '')
    .replace(/\r/g, '')
    .split(/\n+|(?<=[.!?。])\s+|;\s*|\s+그리고\s+|\s+and then\s+|,\s+(?=[^,]{6,})/i)
    .flatMap((part) => part.split(/(?<=(?:했|었|였|쳤|냈|났|봤|됐|왔|갔|줬|폈|셨))고\s+|(?<=(?:했|었|였))는데\s+/))
    .map((s) => s.trim().replace(/[.。!]+$/, '').trim())
    .filter((s) => s.length >= 2);
}

const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];
const WEEKDAYS_EN = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
// "내일 / 모레 / 금요일까지 / 12/10 / 12월 10일 / tomorrow / friday / next week" → YYYY-MM-DD
export function dueFrom(s, today) {
  const t = String(s || '');
  if (/모레/.test(t)) return shift(today, 2);
  if (/내일|tomorrow/i.test(t)) return shift(today, 1);
  if (/오늘|today|tonight/i.test(t)) return today;
  if (/다음 ?주|next week/i.test(t)) return shift(monday(today), 7 + 4);
  const dow = new Date(`${today}T12:00:00Z`).getUTCDay();
  const ko = t.match(/(?:이번 ?주 ?|다음 ?주 ?)?([월화수목금토일])요일/);
  const en = t.match(/\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/i);
  const target = ko ? WEEKDAYS_KO.indexOf(ko[1]) : en ? WEEKDAYS_EN.indexOf(en[1].toLowerCase()) : -1;
  if (target >= 0) return shift(today, ((target - dow + 7) % 7) || 7);
  const md = t.match(/(\d{1,2})\s*(?:월\s*|\/)(\d{1,2})\s*일?/);
  if (md) {
    const y = Number(today.slice(0, 4));
    const pad = (n) => String(n).padStart(2, '0');
    let d = `${y}-${pad(md[1])}-${pad(md[2])}`;
    if (isDate(d) && d < shift(today, -30)) d = `${y + 1}-${pad(md[1])}-${pad(md[2])}`;
    if (isDate(d)) return d;
  }
  return '';
}

// "@민수 #디자인" → ids; the tokens are removed from the title.
function mentions(s, people, parts) {
  let title = s;
  let person = '';
  let part = '';
  for (const m of s.matchAll(/@([\p{L}\p{N}_.-]+)/gu)) {
    const hit = people.find((p) => norm(p.name) === norm(m[1]) || norm(p.name).startsWith(norm(m[1])));
    if (hit) { person = hit.id; title = title.replace(m[0], ''); }
  }
  for (const m of s.matchAll(/#([\p{L}\p{N}_.-]+)/gu)) {
    const hit = parts.find((p) => norm(p.name) === norm(m[1]));
    if (hit) { part = hit.id; title = title.replace(m[0], ''); }
  }
  return { title: title.replace(/\s+/g, ' ').trim(), person, part };
}

// Make a task title from a clause: drop time words and verb endings that read as chat.
function titleOf(s) {
  return s
    .replace(URL, '')
    .replace(/(오늘은?|내일은?|모레는?|다음 ?주에?는?|이번 ?주에?는?|[월화수목금토일]요일까지|까지는?|tomorrow|today|next week|by \w+day)/gi, ' ')
    .replace(/\s*(할게요?|할 거야|할 예정이?야?|하려고 ?해|해야 ?해|하기로 했어|했어요?|했음|했다|했고|해요|합니다|할게)\s*$/, '')
    .replace(/\s*(이|가)?\s*(있어서|생겨서)?\s*(막혔음|막혔어요?|막힘)\s*$/, '')
    .replace(/^(그리고|또|and|then)\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);
}
// The status is recorded separately, so "결제 오류 고쳤" → "결제 오류", "디자인 리뷰는 보류" → "디자인 리뷰".
const STATUS_TAIL = /\s*(은|는|을|를)?\s*(다 ?)?(고쳤|고침|끝냈|끝났|끝남|마쳤|마무리(했|함)?|완료(했|함)?|해결(했|함)?|머지(했|함)?|배포(했|함)?|보류(함|중)?|막혔|시작(했|함)?|진행 ?중|작업 ?중)\s*$/;
const bareTitle = (s) => { const t = titleOf(s); const cut = t.replace(STATUS_TAIL, '').trim(); return cut.length >= 2 ? cut : t; };

export const phaseOf = (hour) => (hour >= 5 && hour < 13 ? 'morning' : 'evening');

// Rule parser. `candidates` = open records the person may update ({ id, version, title, status }).
export function ruleParse(input, { candidates = [], people = [], parts = [], today, me, hour = 9, scoped = null, checkin = true }) {
  const ops = [];
  const used = new Set();
  // One record (side panel): the whole text is one update — status from any clause, the text as the note.
  if (scoped) {
    const text = String(input).trim();
    const future = FUTURE.test(text);
    const status = DONE.test(text) && !future ? '완료' : HOLD.test(text) ? '보류' : START.test(text) && !future ? '진행 중' : '';
    const changes = {};
    if (status && status !== scoped.status && scoped.kind === TASK) changes.status = status;
    if (text) changes.evidence = text.slice(0, 500);
    const link = (text.match(URL) || [])[0];
    if (link) changes.link = link;
    const due = future ? dueFrom(text, today) : '';
    if (due && due !== scoped.due) changes.due = due;
    return Object.keys(changes).length ? [{ op: 'update', id: scoped.id, version: scoped.version, title: scoped.title, from: scoped.status, changes }] : [];
  }
  for (const raw of clauses(input)) {
    const { title: bare, person, part } = mentions(raw, people, parts);
    const done = DONE.test(bare);
    const hold = HOLD.test(bare);
    const start = START.test(bare);
    const future = FUTURE.test(bare);
    const link = (bare.match(URL) || [])[0] || '';
    const evidenceOnly = EVIDENCE.test(bare) && !hold;
    let best = null;
    let score = 0;
    for (const c of scoped ? [scoped] : candidates) {
      const s = similarity(bare, c.title);
      if (s > score) { best = c; score = s; }
    }
    if (scoped) { best = scoped; score = 1; }
    // A clause that only carries evidence ("PR 214 머지했어") belongs to the previous update.
    const prev = ops[ops.length - 1];
    if (prev && evidenceOnly && score < 0.34 && titleOf(bare.replace(EVIDENCE, '')).length < 6) {
      const into = prev.op === 'update' ? prev.changes : prev;
      into.evidence = [into.evidence, raw].filter(Boolean).join(' · ').slice(0, 500);
      if (link && !into.link) into.link = link;
      continue;
    }
    if (best && score >= 0.34 && !used.has(best.id)) {
      const status = done && !future ? '완료' : hold ? '보류' : start && !future ? '진행 중' : '';
      const changes = {};
      if (status && status !== best.status) changes.status = status;
      if (status === '완료' || status === '보류' || (!status && !future)) changes.evidence = raw.slice(0, 500);
      if (link) changes.link = link;
      const due = future ? dueFrom(bare, today) : '';
      if (due && due !== best.due) changes.due = due;
      if (!Object.keys(changes).length) continue;
      used.add(best.id);
      ops.push({ op: 'update', id: best.id, version: best.version, title: best.title, from: best.status, changes });
      continue;
    }
    if (scoped) continue;
    const title = bareTitle(bare);
    if (title.length < 2) continue;
    const kind = !done && ISSUE.test(bare) && !future ? KINDS.issue : TASK;
    const status = kind !== TASK ? '미확정' : done && !future ? '완료' : hold ? '보류' : start && !future ? '진행 중' : '미확정';
    ops.push({
      op: 'create', kind, title, status,
      person: person || me, part, due: dueFrom(bare, today),
      evidence: status === '완료' ? raw.slice(0, 500) : '', link
    });
  }
  if (checkin && !scoped && String(input).trim()) ops.push({ op: 'checkin', phase: phaseOf(hour), text: String(input).trim().slice(0, MAX_TEXT) });
  return ops.slice(0, MAX_OPS + 1);
}

// ── AI parser ──
const AI_SCHEMA = {
  type: 'object',
  properties: {
    ops: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          op: { type: 'string', enum: ['update', 'create'] },
          ref: { type: 'integer' },
          title: { type: 'string' },
          kind: { type: 'string', enum: ['task', 'issue', 'decision', 'collab'] },
          status: { type: 'string' },
          evidence: { type: 'string' },
          due: { type: 'string' },
          assignee: { type: 'string' }
        },
        required: ['op']
      }
    }
  },
  required: ['ops']
};
const AI_SYSTEM = `너는 팀 업무 기록 도우미야. 사용자가 말하듯 적은 글을 팀 업무 기록으로 바꿔.
- 이미 있는 업무(목록의 번호 ref)에 대한 이야기면 op "update"로 ref와 바뀐 status, 근거(evidence: 사용자가 쓴 표현 그대로, 짧게)를 적어.
- 목록에 없는 새 일이면 op "create"로 짧은 명사형 제목(title), kind(task/issue/decision/collab), status, due(YYYY-MM-DD, 언급이 있을 때만), assignee(이름, 언급이 있을 때만)를 적어.
- status는 다음 중 하나: 미확정, 확정, 진행 중, 완료, 지연, 보류. 끝낸 일은 완료, 시작한 일은 진행 중, 막힌 일은 보류, 앞으로 할 일은 미확정.
- 글에 없는 내용은 지어내지 마. 같은 업무를 두 번 적지 마. 최대 ${MAX_OPS}개.`;

async function aiParse(ctx, input, { candidates, people, today }) {
  const list = candidates.map((c, i) => `${i}. ${c.title} [${c.status}${c.due ? ', 마감 ' + c.due : ''}]`).join('\n') || '(없음)';
  const user = `오늘: ${today}\n팀원: ${people.map((p) => p.name).join(', ')}\n\n내 업무 목록:\n${list}\n\n사용자가 적은 글:\n${input}`;
  const { response, provider } = await ask(ctx, AI_SYSTEM, user, AI_SCHEMA, 900);
  const parsed = parseModelJson(response);
  if (!Array.isArray(parsed?.ops)) throw new Error('ai-shape');
  return { ops: parsed.ops, model: modelLabel(ctx.env, provider) };
}

// Normalise AI ops with the same rules as everything else (unknown refs and values are dropped).
function shapeAiOps(raw, { candidates, people, today, me }) {
  const ops = [];
  const used = new Set();
  for (const o of raw.slice(0, MAX_OPS)) {
    const status = TASK_STATUSES.includes(o.status) ? o.status : '';
    const due = isDate(o.due) && o.due >= shift(today, -365) ? o.due : '';
    const evidence = String(o.evidence || '').trim().slice(0, 500);
    if (o.op === 'update') {
      const c = candidates[o.ref];
      if (!c || used.has(c.id)) continue;
      const changes = {};
      if (status && status !== c.status) changes.status = status;
      if (evidence) changes.evidence = evidence;
      if (due && due !== c.due) changes.due = due;
      if (!Object.keys(changes).length) continue;
      used.add(c.id);
      ops.push({ op: 'update', id: c.id, version: c.version, title: c.title, from: c.status, changes });
    } else if (o.op === 'create') {
      const title = String(o.title || '').trim().slice(0, 160);
      if (title.length < 2) continue;
      const kind = KINDS[o.kind] || TASK;
      const who = people.find((p) => o.assignee && norm(p.name) === norm(o.assignee));
      ops.push({ op: 'create', kind, title, status: status || '미확정', person: who?.id || me, part: '', due, evidence: status === '완료' ? evidence : '', link: '' });
    }
  }
  return ops;
}

// ── context ──
async function context(ctx, recordId) {
  const [records, people, parts] = await Promise.all([
    loadRecords(ctx.db, { includeDeleted: false }),
    all(ctx.db, 'SELECT id, name FROM members WHERE active = 1'),
    all(ctx.db, 'SELECT id, name FROM parts')
  ]);
  const mine = records.filter((r) => OPEN(r) && (assigned(r, ctx.me) || r.createdBy === ctx.me || r.dri === ctx.me));
  const candidates = mine
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
    .slice(0, 60)
    .map((r) => ({ id: r.id, version: r.version, title: r.title, status: r.status, due: r.due || '', kind: r.kind }));
  const scoped = recordId ? records.find((r) => r.id === recordId) : null;
  if (recordId && !scoped) fail('기록을 찾을 수 없어요.', 'P0002', 404);
  return { records, people, parts, candidates, scoped: scoped && { id: scoped.id, version: scoped.version, title: scoped.title, status: scoped.status, due: scoped.due || '', kind: scoped.kind } };
}

const kstHour = () => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', hour12: false }).format(new Date())) % 24;

async function parseAction(ctx, input) {
  const body = clean(input.text, MAX_TEXT, { required: true, label: '내용' });
  const today = seoulDate();
  const { people, parts, candidates, scoped } = await context(ctx, input.record_id);
  const base = { candidates, people, parts, today, me: ctx.me, hour: Number.isInteger(input.hour) ? input.hour : kstHour(), scoped, checkin: input.checkin !== false };
  let ops = null;
  let model = 'rule';
  const ws = await first(ctx.db, 'SELECT ai_provider FROM workspace WHERE id = ?', 'main');
  if (input.ai && !scoped && aiEnabled(ctx.env, ws?.ai_provider)) {
    try {
      const out = await aiParse(ctx, body, base);
      ops = shapeAiOps(out.ops, base);
      model = out.model;
      if (base.checkin) ops.push({ op: 'checkin', phase: phaseOf(base.hour), text: body });
    } catch (error) {
      if (error?.code === '53400') throw error;   // hourly AI limit: say so instead of silently degrading
      console.error('capture-ai', String(error?.message || error));
      ops = null;
    }
  }
  if (!ops || !ops.some((o) => o.op !== 'checkin')) {
    const rule = ruleParse(body, base);
    if (!ops || rule.some((o) => o.op !== 'checkin')) { ops = rule; model = 'rule'; }
  }
  return { ops, model, today };
}

async function saveCheckin(ctx, op, today) {
  const phase = op.phase === 'morning' ? 'morning' : 'evening';
  const prior = await first(ctx.db, 'SELECT content, version, status FROM scrum_entries WHERE day = ? AND member_id = ? AND phase = ?', today, ctx.me, phase);
  const content = prior ? JSON.parse(prior.content || '{}') : {};
  const body = clean(op.text, MAX_TEXT, { required: true, label: '체크인' });
  if (phase === 'morning') {
    const goals = (content.goals || []).slice();
    for (const line of clauses(body).slice(0, 10)) if (!goals.some((g) => g.text === line)) goals.push({ id: uuid(), text: line.slice(0, 400), schedule: '', taskId: '', checklist: [] });
    content.goals = goals.slice(0, 30);
  } else {
    content.results = content.results || [];
    content.additional = [content.additional, body].filter(Boolean).join('\n').slice(0, 4000);
    content.issues = content.issues || '';
    content.next = content.next || [];
  }
  return gs_daily_scrum_save(ctx, { input: { day: today, phase, member_id: ctx.me, version: prior?.version || 0, status: 'submitted', content } });
}

async function applyAction(ctx, input) {
  const ops = Array.isArray(input.ops) ? input.ops.slice(0, MAX_OPS + 1) : [];
  if (!ops.length) fail('저장할 내용이 없어요.', '22023');
  const today = seoulDate();
  const records = await loadRecords(ctx.db);
  const look = await lookups(ctx.db);
  const refs = { records, look };
  const statements = [];
  const saved = [];
  for (const op of ops) {
    if (op?.op === 'update') {
      const prior = records.find((r) => r.id === op.id);
      if (!prior) continue;
      const ch = op.changes || {};
      const next = { ...prior, version: Number(op.version) };
      if (TASK_STATUSES.includes(ch.status)) next.status = ch.status;
      if (ch.evidence) next.evidence = [prior.evidence, String(ch.evidence)].filter(Boolean).join(' · ').slice(-500);
      if (ch.link && !prior.link) next.link = String(ch.link);
      if (isDate(ch.due)) next.due = ch.due;
      if (next.status === '진행 중' && !prior.start) next.start = today;
      const out = await prepareSave(ctx, next, refs);
      statements.push(...out.statements);
      saved.push({ prior, item: out.item });
    } else if (op?.op === 'create') {
      const kind = Object.values(KINDS).includes(op.kind) ? op.kind : TASK;
      const input2 = {
        kind, title: op.title, status: op.status || '미확정', person: op.person || ctx.me, part: op.part || '',
        due: isDate(op.due) ? op.due : '', evidence: op.evidence || '', link: op.link || '',
        week: monday(today), start: op.status === '진행 중' ? today : '', category: '개발', priority: '미지정',
        coowners: [], collabPeople: [], collabParts: [], relatedTasks: [], version: 0
      };
      const out = await prepareSave(ctx, input2, refs);
      refs.records = [...refs.records, out.item];
      statements.push(...out.statements);
      saved.push({ prior: null, item: out.item });
    }
  }
  if (statements.length) await commit(ctx.db, statements);
  for (const { prior, item } of saved) await recordPushes(ctx, prior, item).catch((e) => console.error('push', e));
  let checkin = null;
  const c = ops.find((o) => o?.op === 'checkin');
  if (c) checkin = await saveCheckin(ctx, c, today);
  return { saved: saved.map((s) => s.item), checkin };
}

export async function gs_capture(ctx, { input = {} }) {
  if (input.action === 'apply') return applyAction(ctx, input);
  return parseAction(ctx, input);
}
