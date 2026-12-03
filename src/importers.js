// v4 F9 · import from other tools (docs/PRD-v4.md F9).
// Pure functions: what the browser decoded (tables from CSV / XLSX, JSON, Markdown) or a connector
// fetched → one common shape → a proposed mapping onto Pulse (statuses, parts, people, milestones).
// Nothing here writes; src/rpc/import.js applies an approved mapping.
//
// Item: { key, type, title, note, status, done, priority, assignees: [{name, email}], group, labels,
//         due, start, created, completed, milestone, milestoneDue, parent, url, comments: [{author, at, text}] }

export const MAX_ITEMS = 5000;
const clip = (s, n) => String(s ?? '').trim().slice(0, n);
const lower = (s) => String(s ?? '').trim().toLocaleLowerCase();

// ── Dates ──
const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const pad = (n) => String(n).padStart(2, '0');
const ymd = (y, m, d) => {
  if (y < 100) y += 2000;
  if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31 && y >= 1990 && y <= 2100)) return '';
  const s = `${y}-${pad(m)}-${pad(d)}`;
  return new Date(`${s}T12:00:00Z`).toISOString().slice(0, 10) === s ? s : '';
};
export function toDate(value) {
  if (value == null || value === '') return '';
  if (typeof value === 'number') {
    if (value > 20000 && value < 80000) return new Date(Date.UTC(1899, 11, 30) + Math.round(value) * 864e5).toISOString().slice(0, 10); // Excel serial
    if (value > 1e11) return new Date(value).toISOString().slice(0, 10); // epoch ms
    return '';
  }
  const s = String(value).trim();
  let m = /^(\d{4})[-./](\d{1,2})[-./](\d{1,2})/.exec(s);
  if (m) return ymd(+m[1], +m[2], +m[3]);
  m = /^(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/.exec(s);
  if (m) return ymd(+m[1], +m[2], +m[3]);
  m = /^(\d{1,2})[/\- ]([A-Za-z]{3})[a-z]*[/\- ,]+(\d{2,4})/.exec(s); // Jira: 03/Dec/26 9:00 AM
  if (m && MONTHS[m[2].toLowerCase()]) return ymd(+m[3], MONTHS[m[2].toLowerCase()], +m[1]);
  m = /^([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})/.exec(s); // Dec 3, 2026
  if (m && MONTHS[m[1].toLowerCase()]) return ymd(+m[3], MONTHS[m[1].toLowerCase()], +m[2]);
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/.exec(s); // 12/03/2026 (US order unless the first part > 12)
  if (m) return +m[1] > 12 ? ymd(+m[3], +m[2], +m[1]) : ymd(+m[3], +m[1], +m[2]);
  if (/^\d{10,13}$/.test(s)) return toDate(Number(s.length === 10 ? Number(s) * 1000 : s));
  const t = Date.parse(s);
  return Number.isFinite(t) ? new Date(t).toISOString().slice(0, 10) : '';
}

// ── Plain text from HTML / Atlassian document format / Notion rich text ──
export function plain(value) {
  if (value == null) return '';
  if (typeof value === 'string') {
    return value.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n').replace(/<li[^>]*>/gi, '- ').replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/\{(code|noformat|quote|panel)[^}]*\}/g, '').replace(/\n{3,}/g, '\n\n').trim();
  }
  if (Array.isArray(value)) return value.map((v) => v?.plain_text ?? plain(v)).join('');
  if (typeof value === 'object') {
    if (value.type === 'text') return value.text || '';
    if (value.type === 'hardBreak') return '\n';
    const inner = (value.content || []).map(plain).join('');
    return ['paragraph', 'heading', 'listItem', 'codeBlock', 'blockquote'].includes(value.type) ? inner + '\n' : inner;
  }
  return String(value);
}

// ── Status / priority / type → Pulse ──
export const PULSE_STATUSES = ['미확정', '확정', '진행 중', '완료', '지연', '보류', '취소'];
export function classifyStatus(raw, done) {
  if (done) return '완료';
  const s = lower(raw);
  if (!s) return '미확정';
  if (/(cancel|won'?t|wontfix|duplicate|invalid|reject|abandon|obsolete|취소|중복|폐기|반려)/.test(s)) return '취소';
  if (/(done|complete|closed|resolved|shipped|released|deployed|merged|finished|완료|종료|해결|배포)/.test(s)) return '완료';
  if (/(block|hold|wait|pause|stuck|impeded|보류|막힘|대기)/.test(s)) return '보류';
  if (/(progress|doing|review|testing|\bqa\b|verify|develop|in dev|started|active|working|wip|진행|검토|리뷰|테스트|개발 중|작업 중)/.test(s)) return '진행 중';
  if (/(to ?do|ready|selected|planned|scheduled|next|commit|할 일|예정|확정)/.test(s)) return '확정';
  return '미확정'; // backlog / open / new / triage / anything else
}
export const KNOWN_STATUS = (raw) => /(cancel|won'?t|duplicate|invalid|reject|done|complete|closed|resolved|shipped|released|merged|finished|block|hold|wait|pause|progress|doing|review|test|qa|develop|started|active|wip|to ?do|ready|selected|planned|backlog|open|new|triage|icebox|idea|취소|완료|종료|해결|보류|대기|진행|검토|할 일|예정|백로그)/i.test(String(raw || ''));
export function classifyPriority(raw) {
  const s = lower(raw);
  if (!s) return '미지정';
  if (/^(1|p0|p1)$|highest|urgent|critical|blocker|긴급|최우선/.test(s)) return '긴급';
  if (/^(2|p2)$|high|major|높음|높/.test(s)) return '높음';
  if (/^(3|p3)$|medium|normal|moderate|보통|중간/.test(s)) return '보통';
  if (/^(4|p4|p5)$|low|minor|trivial|낮음|낮/.test(s)) return '낮음';
  return '미지정';
}
// Item type → what Pulse makes of it.
export function classifyType(raw) {
  const s = lower(raw);
  if (/(decision|결정|\badr\b)/.test(s)) return 'decision';
  if (/(risk|리스크|위험|blocker issue|이슈)/.test(s)) return 'issue';
  if (/^(epic|에픽|initiative)$/.test(s)) return 'milestone';
  return 'task';
}

// ── Item helpers ──
const people = (list) => (Array.isArray(list) ? list : String(list || '').split(/[,;\n]/))
  .map((p) => (typeof p === 'string' ? { name: p.trim(), email: /@/.test(p) ? p.trim() : '' } : { name: clip(p?.name || p?.fullName || p?.display_name || p?.displayName || p?.login || p?.username || p?.email || '', 120), email: clip(p?.email || p?.emailAddress || '', 254) }))
  .filter((p) => p.name || p.email);
const list = (v) => (Array.isArray(v) ? v : String(v || '').split(/[,;]/)).map((x) => clip(typeof x === 'string' ? x : x?.name, 60)).filter(Boolean);
function item(fields) {
  return {
    key: clip(fields.key, 200), type: fields.type || 'task', title: clip(fields.title, 300), note: clip(fields.note, 20000),
    status: clip(fields.status, 80), done: Boolean(fields.done), priority: clip(fields.priority, 40),
    assignees: people(fields.assignees || []).slice(0, 6), group: clip(fields.group, 80), labels: list(fields.labels || []).slice(0, 12),
    due: toDate(fields.due), start: toDate(fields.start), created: toDate(fields.created), completed: toDate(fields.completed),
    milestone: clip(fields.milestone, 120), milestoneDue: toDate(fields.milestoneDue), parent: clip(fields.parent, 200),
    url: /^https:\/\//i.test(String(fields.url || '')) ? clip(fields.url, 1000) : '',
    comments: (fields.comments || []).filter((c) => c?.text).slice(-20).map((c) => ({ author: clip(c.author, 80), at: toDate(c.at), text: clip(plain(c.text), 2000) }))
  };
}

// ── Tables (CSV / XLSX rows): header lookup that keeps duplicate columns (Jira repeats Sprint, Comment…) ──
function table(file) {
  const header = (file.header || []).map((h) => String(h ?? '').trim());
  const rows = (file.rows || []).filter((r) => Array.isArray(r) && r.some((c) => String(c ?? '').trim() !== ''));
  const idx = (names) => {
    const want = names.map(lower);
    const out = [];
    header.forEach((h, i) => { if (want.includes(lower(h))) out.push(i); });
    return out;
  };
  const get = (row, names) => { for (const i of idx(names)) { const v = row[i]; if (v != null && String(v).trim() !== '') return v; } return ''; };
  const getAll = (row, names) => idx(names).map((i) => row[i]).filter((v) => v != null && String(v).trim() !== '');
  return { header, rows, get, getAll, has: (names) => idx(names).length > 0 };
}

// Synonyms for spreadsheets of any tool (English / Korean).
export const COLUMNS = {
  title: ['name', 'title', 'summary', 'task', 'task name', 'item', 'subject', 'issue', 'card name', '제목', '이름', '업무', '업무명', '할 일', '태스크', '작업', '작업명', '항목', '내용 요약'],
  status: ['status', 'state', 'stage', 'progress', 'column', 'list', 'section', 'section/column', 'board column', '상태', '진행 상태', '진행상태', '단계'],
  assignee: ['assignee', 'assignees', 'assigned to', 'owner', 'person', 'people', 'responsible', 'members', 'assignee name', '담당', '담당자', '책임자', '작업자', '담당 팀원'],
  email: ['assignee email', 'email', 'owner email', '이메일', '담당자 이메일'],
  due: ['due', 'due date', 'due on', 'deadline', 'end', 'end date', 'target date', 'date', 'timeline - end', '마감', '마감일', '기한', '완료 예정일', '종료일', '목표일'],
  start: ['start', 'start date', 'start on', 'timeline - start', '시작', '시작일'],
  created: ['created', 'created at', 'created on', 'date created', 'creation date', '생성일', '작성일', '등록일'],
  completed: ['completed', 'completed at', 'completed on', 'resolved', 'closed', 'closed at', 'date closed', 'done date', '완료일', '종료 일시'],
  priority: ['priority', '우선순위', '중요도'],
  group: ['part', 'team', 'component', 'components', 'component/s', 'category', 'area', 'group', 'project', 'projects', 'list name', 'folder', 'folder name', 'department', 'squad', '파트', '팀', '분류', '카테고리', '그룹', '부서', '스쿼드', '영역'],
  labels: ['labels', 'label', 'tags', 'tag', '태그', '라벨'],
  description: ['description', 'notes', 'note', 'content', 'details', 'body', 'task content', 'text', '설명', '내용', '메모', '비고', '상세'],
  milestone: ['milestone', 'sprint', 'cycle', 'cycle name', 'version', 'fix version', 'fix version/s', 'release', 'epic', 'epic name', 'phase', '마일스톤', '스프린트', '버전', '릴리스', '에픽', '차수'],
  type: ['type', 'issue type', 'kind', 'task type', 'item type', '유형', '종류', '기록 유형'],
  url: ['url', 'link', 'issue url', 'task url', '링크', '주소'],
  id: ['id', 'key', 'issue key', 'issue id', 'task id', 'card id', 'number', '#', '번호', '아이디'],
  parent: ['parent', 'parent task', 'parent summary', 'parent id', 'epic link', '상위 업무', '상위']
};
export function guessColumns(header) {
  const out = {};
  const used = new Set();
  for (const [field, names] of Object.entries(COLUMNS)) {
    const i = header.findIndex((h, j) => !used.has(j) && names.includes(lower(h)));
    if (i >= 0) { out[field] = header[i]; used.add(i); }
  }
  // Loose second pass: a header that contains a synonym ("Task Name (EN)", "담당자명").
  for (const [field, names] of Object.entries(COLUMNS)) {
    if (out[field]) continue;
    const i = header.findIndex((h, j) => !used.has(j) && names.some((n) => n.length > 3 && lower(h).includes(n)));
    if (i >= 0) { out[field] = header[i]; used.add(i); }
  }
  return out;
}

// ── Adapters ──
const SOURCES = {};

// Trello: board JSON export (Menu → Print, export and share → Export as JSON) or the API.
SOURCES.trello = {
  label: 'Trello',
  detect: (f) => f.kind === 'json' && Array.isArray(f.data?.cards) && Array.isArray(f.data?.lists),
  items(f, opts = {}) {
    const d = f.data;
    const lists = new Map(d.lists.map((l) => [l.id, l]));
    const members = new Map((d.members || []).map((m) => [m.id, m]));
    const checklists = new Map((d.checklists || []).map((c) => [c.id, c]));
    const comments = new Map();
    for (const a of d.actions || []) {
      if (a.type !== 'commentCard' || !a.data?.card?.id) continue;
      const list2 = comments.get(a.data.card.id) || [];
      list2.push({ author: a.memberCreator?.fullName || '', at: a.date, text: a.data.text });
      comments.set(a.data.card.id, list2);
    }
    return d.cards.filter((c) => opts.archived || (!c.closed && !lists.get(c.idList)?.closed)).map((c) => {
      const checks = (c.idChecklists || []).map((id) => checklists.get(id)).filter(Boolean)
        .map((cl) => `${cl.name}\n${(cl.checkItems || []).map((ci) => `- [${ci.state === 'complete' ? 'x' : ' '}] ${ci.name}`).join('\n')}`).join('\n\n');
      const listName = lists.get(c.idList)?.name || '';
      return item({
        key: `trello:${c.id}`, title: c.name, note: [c.desc, checks].filter(Boolean).join('\n\n'),
        status: listName, done: c.dueComplete === true && /done|complete|완료/i.test(listName) ? true : undefined,
        assignees: (c.idMembers || []).map((id) => members.get(id)).filter(Boolean), labels: (c.labels || []).map((l) => l.name || l.color),
        due: c.due, start: c.start, created: c.dateLastActivity, url: c.shortUrl || c.url,
        comments: (comments.get(c.id) || []).reverse()
      });
    });
  },
  name: (f) => f.data?.name || ''
};

// Jira: Filters → Export CSV (all fields).
SOURCES.jira = {
  label: 'Jira',
  detect: (f) => f.kind === 'table' && table(f).has(['issue key']) && table(f).has(['summary']),
  items(f) {
    const t = table(f);
    return t.rows.map((r) => {
      const type = t.get(r, ['issue type']);
      const sprints = t.getAll(r, ['sprint']);
      return item({
        key: `jira:${t.get(r, ['issue key'])}`, type: classifyType(type), title: t.get(r, ['summary']), note: plain(t.get(r, ['description'])),
        status: t.get(r, ['status']), done: /^(done|closed|resolved)$/i.test(t.get(r, ['status category'])) || undefined,
        priority: t.get(r, ['priority']), assignees: [t.get(r, ['assignee'])].filter(Boolean),
        group: t.getAll(r, ['component/s', 'components'])[0] || '', labels: t.getAll(r, ['labels']),
        due: t.get(r, ['due date', 'due']), start: t.get(r, ['start date']), created: t.get(r, ['created']), completed: t.get(r, ['resolved']),
        milestone: sprints.at(-1) || t.getAll(r, ['fix version/s', 'fix versions'])[0] || '',
        parent: t.get(r, ['parent summary', 'epic link summary', 'parent', 'epic link']),
        comments: t.getAll(r, ['comment']).map((c) => { const [at, author, ...rest] = String(c).split(';'); return rest.length ? { at, author, text: rest.join(';') } : { text: c }; })
      });
    });
  }
};

// Jira Cloud REST (search) JSON — from the connector or a saved API response.
SOURCES.jira_json = {
  label: 'Jira',
  detect: (f) => f.kind === 'json' && Array.isArray(f.data?.issues) && f.data.issues.some((i) => i?.fields?.summary !== undefined),
  items(f, opts = {}) {
    return f.data.issues.map((i) => {
      const x = i.fields || {};
      return item({
        key: `jira:${i.key}`, type: classifyType(x.issuetype?.name), title: x.summary, note: plain(x.description),
        status: x.status?.name, done: x.status?.statusCategory?.key === 'done' || undefined, priority: x.priority?.name,
        assignees: x.assignee ? [x.assignee] : [], group: x.components?.[0]?.name || '', labels: x.labels || [],
        due: x.duedate, created: x.created, completed: x.resolutiondate,
        milestone: x.fixVersions?.[0]?.name || '', milestoneDue: x.fixVersions?.[0]?.releaseDate,
        parent: x.parent?.fields?.summary || '', url: opts.site ? `https://${opts.site}/browse/${i.key}` : '',
        comments: (x.comment?.comments || []).map((c) => ({ author: c.author?.displayName, at: c.created, text: plain(c.body) }))
      });
    });
  }
};

// Asana: project → Export / print → CSV.
SOURCES.asana = {
  label: 'Asana',
  detect: (f) => f.kind === 'table' && table(f).has(['task id']) && table(f).has(['section/column', 'assignee email']),
  items(f) {
    const t = table(f);
    return t.rows.map((r) => item({
      key: `asana:${t.get(r, ['task id'])}`, title: t.get(r, ['name']), note: t.get(r, ['notes']),
      status: t.get(r, ['section/column']), done: Boolean(t.get(r, ['completed at'])) || undefined,
      assignees: t.get(r, ['assignee']) ? [{ name: t.get(r, ['assignee']), email: t.get(r, ['assignee email']) }] : [],
      group: t.get(r, ['projects']).split(',')[0] || '', labels: t.get(r, ['tags']),
      due: t.get(r, ['due date']), start: t.get(r, ['start date']), created: t.get(r, ['created at']), completed: t.get(r, ['completed at']),
      parent: t.get(r, ['parent task'])
    }));
  }
};
// Asana REST (project tasks) JSON.
SOURCES.asana_json = {
  label: 'Asana',
  detect: (f) => f.kind === 'json' && Array.isArray(f.data?.data) && f.data.data.some((x) => x?.gid && 'completed' in x),
  items(f) {
    return f.data.data.map((x) => item({
      key: `asana:${x.gid}`, title: x.name, note: x.notes, status: x.memberships?.[0]?.section?.name || '', done: x.completed || undefined,
      assignees: x.assignee ? [x.assignee] : [], group: x.memberships?.[0]?.project?.name || '', labels: (x.tags || []).map((g) => g.name),
      due: x.due_on, start: x.start_on, created: x.created_at, completed: x.completed_at, url: x.permalink_url, parent: x.parent?.name || ''
    }));
  }
};

// Linear: Settings → Import / export → Export CSV.
SOURCES.linear = {
  label: 'Linear',
  detect: (f) => f.kind === 'table' && table(f).has(['id']) && table(f).has(['title']) && table(f).has(['cycle name', 'team']) && table(f).has(['status']),
  items(f) {
    const t = table(f);
    return t.rows.map((r) => item({
      key: `linear:${t.get(r, ['id'])}`, title: t.get(r, ['title']), note: t.get(r, ['description']),
      status: t.get(r, ['status']), done: Boolean(t.get(r, ['completed'])) || undefined, priority: t.get(r, ['priority']),
      assignees: [t.get(r, ['assignee'])].filter(Boolean), group: t.get(r, ['project']) || t.get(r, ['team']), labels: t.get(r, ['labels']),
      due: t.get(r, ['due date']), created: t.get(r, ['created']), completed: t.get(r, ['completed']),
      milestone: t.get(r, ['cycle name']), parent: t.get(r, ['parent issue'])
    }));
  }
};
// Linear GraphQL issues (connector).
SOURCES.linear_json = {
  label: 'Linear',
  detect: (f) => f.kind === 'json' && Array.isArray(f.data?.linearIssues),
  items(f) {
    return f.data.linearIssues.map((x) => item({
      key: `linear:${x.identifier}`, title: x.title, note: x.description, status: x.state?.name,
      done: x.state?.type === 'completed' || undefined, priority: x.priorityLabel || (x.priority ? String(x.priority) : ''),
      assignees: x.assignee ? [x.assignee] : [], group: x.project?.name || x.team?.name || '', labels: (x.labels?.nodes || []).map((l) => l.name),
      due: x.dueDate, created: x.createdAt, completed: x.completedAt, milestone: x.cycle?.name || (x.cycle?.number ? `Cycle ${x.cycle.number}` : ''),
      milestoneDue: x.cycle?.endsAt, url: x.url, parent: x.parent?.title || ''
    }));
  }
};

// GitHub issues: REST JSON (connector) or `gh issue list --json …`.
SOURCES.github = {
  label: 'GitHub',
  detect: (f) => f.kind === 'json' && Array.isArray(f.data) && f.data.length > 0 && f.data.every((x) => x && 'number' in x && 'title' in x && ('state' in x)),
  items(f, opts = {}) {
    const repo = opts.repo || '';
    return f.data.filter((x) => !x.pull_request).map((x) => item({
      key: `github:${repo || (/(?:github\.com|repos)\/([^/]+\/[^/]+)\/issues/.exec(x.repository_url ? `${x.repository_url}/issues` : x.html_url || x.url || '') || [])[1] || ''}#${x.number}`, title: x.title, note: x.body,
      status: x.state_reason === 'not_planned' ? 'canceled' : lower(x.state) === 'closed' ? 'closed' : (x.labels || []).map((l) => l.name || l).find((n) => KNOWN_STATUS(n)) || 'open',
      done: lower(x.state) === 'closed' && x.state_reason !== 'not_planned' ? true : undefined,
      assignees: x.assignees || (x.assignee ? [x.assignee] : []), labels: (x.labels || []).map((l) => l.name || l),
      created: x.created_at || x.createdAt, completed: x.closed_at || x.closedAt,
      milestone: x.milestone?.title || '', milestoneDue: x.milestone?.due_on || x.milestone?.dueOn, url: x.html_url || x.url
    }));
  }
};

// ClickUp: list → Export → CSV.
SOURCES.clickup = {
  label: 'ClickUp',
  detect: (f) => f.kind === 'table' && table(f).has(['task id']) && table(f).has(['task name']),
  items(f) {
    const t = table(f);
    return t.rows.map((r) => item({
      key: `clickup:${t.get(r, ['task id'])}`, title: t.get(r, ['task name']), note: t.get(r, ['task content']),
      status: t.get(r, ['status']), priority: t.get(r, ['priority']),
      assignees: String(t.get(r, ['assignees'])).replace(/^\[|\]$/g, '').split(',').map((s) => s.trim()).filter(Boolean),
      group: t.get(r, ['list name']) || t.get(r, ['folder name']), labels: String(t.get(r, ['tags'])).replace(/^\[|\]$/g, ''),
      due: t.get(r, ['due date']), start: t.get(r, ['start date']), created: t.get(r, ['date created']), completed: t.get(r, ['date closed']),
      parent: t.get(r, ['parent id'])
    }));
  }
};

// Notion: database → Export → Markdown & CSV (zip: one CSV + a .md page per row).
const notionLike = (f) => f.kind === 'table' && f.pages && Object.keys(f.pages).length > 0;
const notionPage = (pages, title) => {
  if (!pages || !title) return '';
  const want = lower(title);
  const hit = Object.entries(pages).find(([name]) => lower(name.replace(/\.md$/i, '').replace(/\s+[0-9a-f]{32}$/i, '')) === want);
  return hit ? hit[1].replace(/^# .*\n+/, '').replace(/^[A-Za-z가-힣 ]+: .*\n/gm, '').trim() : '';
};

// Notion API database query (connector): property types decide the columns.
SOURCES.notion_json = {
  label: 'Notion',
  detect: (f) => f.kind === 'json' && f.data?.object === 'list' && Array.isArray(f.data.results) && f.data.results.some((r) => r?.object === 'page'),
  items(f) {
    return f.data.results.filter((p) => !p.archived && !p.in_trash).map((p) => {
      const props = Object.entries(p.properties || {});
      const of = (type) => props.find(([, v]) => v.type === type);
      const named = (names, types) => props.find(([k, v]) => types.includes(v.type) && (COLUMNS[names] || []).includes(lower(k)));
      const val = (e) => {
        if (!e) return '';
        const v = e[1];
        if (v.type === 'title' || v.type === 'rich_text') return plain(v[v.type]);
        if (v.type === 'select' || v.type === 'status') return v[v.type]?.name || '';
        if (v.type === 'multi_select') return (v.multi_select || []).map((x) => x.name);
        if (v.type === 'people') return (v.people || []).map((x) => ({ name: x.name, email: x.person?.email }));
        if (v.type === 'date') return v.date?.end || v.date?.start || '';
        if (v.type === 'checkbox') return v.checkbox;
        if (v.type === 'url') return v.url || '';
        return '';
      };
      const status = named('status', ['status', 'select']) || of('status');
      const date = named('due', ['date']) || of('date');
      const done = props.find(([k, v]) => v.type === 'checkbox' && /done|complete|완료/i.test(k));
      return item({
        key: `notion:${p.id}`, type: classifyType(val(named('type', ['select']))), title: val(of('title')), status: val(status), done: done ? val(done) === true || undefined : undefined,
        assignees: val(named('assignee', ['people']) || of('people')) || [], group: val(named('group', ['select', 'multi_select']))?.[0] ?? val(named('group', ['select', 'multi_select'])),
        labels: val(named('labels', ['multi_select'])) || [], priority: val(named('priority', ['select', 'status'])), due: val(date),
        start: p.properties && named('start', ['date']) ? val(named('start', ['date'])) : '', created: p.created_time, url: p.url,
        milestone: val(named('milestone', ['select', 'rich_text'])), note: plain(val(named('description', ['rich_text'])))
      });
    });
  }
};

// Monday.com: board → Export to Excel. Groups are title rows above a repeated header.
SOURCES.monday = {
  label: 'monday.com',
  detect: (f) => f.kind === 'table' && f.sections === true,
  items(f, opts) { return SOURCES.table.items(f, opts); }
};

// Any spreadsheet / CSV / JSON list: columns guessed from their names (or chosen by AI / by hand).
SOURCES.table = {
  label: 'Spreadsheet',
  detect: (f) => f.kind === 'table',
  items(f, opts = {}) {
    const t = table(f);
    const cols = { ...guessColumns(t.header), ...(opts.columns || {}) };
    const col = (field) => (cols[field] ? [cols[field]] : []);
    const at = (r, field) => (cols[field] ? t.get(r, col(field)) : '');
    // File name without extension / Notion hash / "(1)" copies, so a newer export of the same sheet matches.
    const stem = lower(String(f.name || '').split('/').pop().replace(/\.[a-z0-9]+$/i, '').replace(/_all$/, '').replace(/\s+[0-9a-f]{32}$/i, '').replace(/\s*\(\d+\)$/, '')).slice(0, 60);
    const prefix = `${opts.source || 'table'}:${stem}`;
    const seen = new Map(); // rows without an ID: the title is the key ("title#2" for repeats), so a newer export re-imports only new rows
    return t.rows.map((r) => {
      const title = at(r, 'title') || (!cols.title ? r.find((c) => String(c ?? '').trim()) : '');
      const id = at(r, 'id');
      const extra = t.header.map((h, i) => [h, r[i]]).filter(([h, v]) => h && v != null && String(v).trim() !== '' && !Object.values(cols).includes(h)).slice(0, 12);
      return item({
        key: `${prefix}:${id || (() => { const k = lower(title).slice(0, 120); const n = (seen.get(k) || 0) + 1; seen.set(k, n); return n > 1 ? `${k}#${n}` : k; })()}`,
        type: classifyType(at(r, 'type')), title, status: at(r, 'status'), priority: at(r, 'priority'),
        note: [at(r, 'description') || notionPage(f.pages, title), extra.length ? extra.map(([h, v]) => `${h}: ${String(v).slice(0, 300)}`).join('\n') : ''].filter(Boolean).join('\n\n'),
        assignees: at(r, 'assignee') ? String(at(r, 'assignee')).split(/[,;]/).map((name, i) => ({ name: name.trim(), email: i === 0 ? String(at(r, 'email') || '') : '' })) : [],
        group: r.__section || at(r, 'group'), labels: at(r, 'labels'), due: at(r, 'due'), start: at(r, 'start'), created: at(r, 'created'),
        completed: at(r, 'completed'), done: /^(true|yes|y|1|✓|✔|o|완료)$/i.test(String(at(r, 'completed'))) || undefined,
        milestone: at(r, 'milestone'), url: at(r, 'url'), parent: at(r, 'parent')
      });
    });
  }
};

const ORDER = ['trello', 'jira_json', 'asana_json', 'linear_json', 'notion_json', 'github', 'jira', 'asana', 'linear', 'clickup', 'monday', 'table'];
export const SOURCE_LABELS = Object.fromEntries(Object.entries(SOURCES).map(([k, v]) => [k.replace(/_json$/, ''), v.label]));

// Monday-style sheets: "Group" title row, header row, items, blank, next group title, same header…
export function splitSections(file) {
  const rows = file.rows || [];
  const filled = (r) => (r || []).filter((c) => String(c ?? '').trim() !== '').length;
  const key = (r) => (r || []).map((c) => lower(c)).join('\u0001');
  const counts = new Map();
  for (const r of rows) if (filled(r) >= 2) counts.set(key(r), (counts.get(key(r)) || 0) + 1);
  const [headerKey, times] = [...counts].sort((a, b) => b[1] - a[1])[0] || [];
  if (!headerKey || times < 2 || !COLUMNS.title.some((n) => headerKey.split('\u0001').includes(n))) {
    // Plain sheet: the first row with two or more cells is the header.
    const h = rows.findIndex((r) => filled(r) >= 2);
    return h < 0 ? { ...file, header: [], rows: [] } : { ...file, header: (rows[h] || []).map((c) => String(c ?? '')), rows: rows.slice(h + 1) };
  }
  let header = null;
  let section = '';
  const out = [];
  rows.forEach((r, i) => {
    if (key(r) === headerKey) { header = r.map((c) => String(c ?? '')); const prev = rows.slice(0, i).reverse().find((x) => filled(x) > 0); section = prev && filled(prev) === 1 ? String(prev.find((c) => String(c ?? '').trim())).trim() : section; return; }
    if (!header || filled(r) === 0) return;
    if (filled(r) === 1 && key(rows[i + 1] || []) === headerKey) return; // next group's title
    const row = [...r];
    row.__section = section;
    out.push(row);
  });
  return { ...file, header, rows: out, sections: true };
}

// files: [{ name, kind: 'table', header?, rows } | { name, kind: 'json', data } | { name, kind: 'text', text }]
// → { source, label, items, columns, header, warnings }
export function analyzeFiles(files, opts = {}) {
  const warnings = [];
  const pages = Object.fromEntries(files.filter((f) => f.kind === 'text' && /\.md$/i.test(f.name || '')).map((f) => [f.name.split('/').pop(), String(f.text || '')]));
  let data = files.filter((f) => f.kind === 'table' || f.kind === 'json');
  if (!data.length) {
    // Markdown only (meeting notes, docs): one task per checklist line, decisions from "Decision:" lines.
    const md = files.filter((f) => f.kind === 'text');
    if (!md.length) return { source: 'none', label: '', items: [], warnings: ['empty'] };
    return { source: 'markdown', label: md.map((f) => f.name).join(', ').slice(0, 120), items: md.flatMap(markdownItems), warnings };
  }
  // Notion zips have "X.csv" and "X_all.csv" (all properties): keep the full one.
  if (data.some((f) => /_all\.csv$/i.test(f.name || ''))) data = data.filter((f) => !(/\.csv$/i.test(f.name || '') && !/_all\.csv$/i.test(f.name) && data.some((g) => g.name === f.name.replace(/\.csv$/i, '_all.csv'))));
  let source = '';
  const items = [];
  const columns = {};
  let header = [];
  for (let f of data) {
    if (f.kind === 'table' && !f.header) f = splitSections(f);
    if (f.kind === 'table' && Object.keys(pages).length) f = { ...f, pages };
    const id = ORDER.find((k) => SOURCES[k].detect(f)) || '';
    if (!id) { warnings.push(`unknown:${f.name || ''}`); continue; }
    const kind = id === 'table' && Object.keys(pages).length ? 'notion' : id.replace(/_json$/, '');
    source = source && source !== kind ? 'mixed' : kind;
    if (f.kind === 'table') { header = f.header; Object.assign(columns, guessColumns(f.header), opts.columns || {}); }
    items.push(...SOURCES[id].items(f, { ...opts, source: kind }));
  }
  const kept = [];
  const seen = new Set();
  for (const x of items) {
    if (!x.title) continue;
    if (seen.has(x.key)) continue;
    seen.add(x.key);
    kept.push(x);
  }
  if (items.length - kept.length) warnings.push(`skipped:${items.length - kept.length}`);
  if (kept.length > MAX_ITEMS) warnings.push(`truncated:${kept.length}`);
  const label = (data.map((f) => SOURCES.trello.detect(f) ? SOURCES.trello.name(f) || f.name : f.name).filter(Boolean).join(', ') || '').slice(0, 120);
  return { source: source || 'table', label, items: kept.slice(0, MAX_ITEMS), columns, header, warnings };
}

// Meeting notes / docs in Markdown: "- [ ] task @name" lines become tasks, "결정:" / "Decision:" lines decisions.
function markdownItems(f) {
  const out = [];
  const lines = String(f.text || '').split('\n');
  const title = (lines.find((l) => /^#\s/.test(l)) || f.name || '').replace(/^#\s*/, '').trim();
  lines.forEach((line) => {
    const task = /^\s*[-*]\s*\[( |x|X)\]\s+(.+)$/.exec(line);
    const decision = /^\s*[-*]?\s*(?:결정|decision|decided)\s*[:：]\s*(.+)$/i.exec(line);
    if (task) {
      const mention = /@([^\s@]+)/.exec(task[2]);
      out.push(item({ key: `markdown:${lower(task[2].replace(/@[^\s@]+/g, '')).slice(0, 120)}`, title: task[2].replace(/@[^\s@]+/g, '').trim(), done: task[1].toLowerCase() === 'x' || undefined, assignees: mention ? [mention[1]] : [], group: '', note: title ? `From: ${title}` : '' }));
    } else if (decision) {
      out.push(item({ key: `markdown:decision:${lower(decision[1]).slice(0, 120)}`, type: 'decision', title: decision[1].trim(), note: title ? `From: ${title}` : '' }));
    }
  });
  return out;
}

// ── Mapping proposal ──
// existing: { parts: [{id, name}], people: [{id, name, email}], milestones: [{id, title, due_on}] }
export function proposeMapping(items, existing) {
  const statuses = {};
  const groups = {};
  const persons = {};
  const milestones = {};
  const types = {};
  const byName = (list2, name, field = 'name') => list2.find((x) => lower(x[field]) === lower(name));
  for (const x of items) {
    const s = x.status || (x.done ? 'done' : '');
    if (!(s in statuses)) statuses[s] = { to: classifyStatus(s, x.done && !x.status), count: 0, known: !s || KNOWN_STATUS(s) || x.done };
    statuses[s].count++;
    if (x.group) {
      groups[x.group] ||= { count: 0 };
      groups[x.group].count++;
    }
    for (const p of x.assignees) {
      const key = lower(p.email || p.name);
      persons[key] ||= { name: p.name, email: p.email, count: 0 };
      persons[key].count++;
      if (p.email && !persons[key].email) persons[key].email = p.email;
    }
    if (x.milestone) {
      milestones[x.milestone] ||= { count: 0, due: '' };
      const m = milestones[x.milestone];
      m.count++;
      const d = x.milestoneDue || x.due;
      if (d && (!m.due || (x.milestoneDue ? true : d > m.due))) m.due = x.milestoneDue || (d > m.due ? d : m.due);
    }
    types[x.type] = (types[x.type] || 0) + 1;
  }
  // Epics as milestones: their due date, or the latest due date among their children.
  for (const x of items.filter((i) => i.type === 'milestone')) {
    const kids = items.filter((i) => i.parent && (lower(i.parent) === lower(x.title) || i.parent === x.key.split(':')[1]));
    const due = x.due || kids.map((k) => k.due).filter(Boolean).sort().at(-1) || '';
    milestones[x.title] ||= { count: 0, due };
    milestones[x.title].count += kids.length;
    milestones[x.title].due ||= due;
    milestones[x.title].epic = true;
  }
  const groupCount = Object.keys(groups).length;
  for (const [name, g] of Object.entries(groups)) {
    const hit = byName(existing.parts, name);
    Object.assign(g, hit ? { action: 'existing', part: hit.id } : { action: groupCount <= 15 ? 'create' : 'none' });
  }
  for (const p of Object.values(persons)) {
    const hit = (p.email && existing.people.find((m) => m.email && lower(m.email) === lower(p.email)))
      || byName(existing.people, p.name)
      || existing.people.find((m) => lower(m.name).split(/\s+/)[0] === lower(p.name).split(/\s+/)[0] && lower(p.name).split(/\s+/)[0].length > 1);
    Object.assign(p, hit ? { action: 'match', member: hit.id } : { action: 'none' });
  }
  for (const [name, m] of Object.entries(milestones)) {
    const hit = byName(existing.milestones, name, 'title');
    Object.assign(m, hit ? { action: 'existing', milestone: hit.id } : { action: m.due ? 'create' : 'none' });
  }
  return {
    statuses,
    groups,
    people: persons,
    milestones,
    types: Object.fromEntries(Object.entries(types).map(([t, count]) => [t, { count, to: t === 'milestone' ? 'milestone' : t }])),
    options: { done: true, canceled: false, comments: true }
  };
}
