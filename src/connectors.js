// v4 F9 · read-only connectors to other tools (docs/PRD-v4.md F9).
// Each one only reads (GET, or a read-only query for Linear's GraphQL / Notion's database query),
// with the token the user typed for this one request: it is never stored or logged.
// Output is the same "file" shape the browser sends, so src/importers.js handles both.
import { fail } from './lib.js';

const MAX_PAGES = 30;
const UA = 'SysnalPulse-Import/1.0';

// Tests point every connector at a local mock (IMPORT_API_BASE, localhost only).
function base(env, real) {
  const mock = env.IMPORT_API_BASE;
  if (mock && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(mock)) return mock.replace(/\/$/, '') + '/' + real.replace(/^https:\/\//, '');
  return real;
}

async function getJson(env, url, headers, what) {
  let response;
  try {
    response = await fetch(base(env, url), { headers: { accept: 'application/json', 'user-agent': UA, ...headers } });
  } catch {
    fail(`${what}에 연결하지 못했어요. 주소를 확인해 주세요.`, 'IM502', 502);
  }
  if (response.status === 401 || response.status === 403) fail(`${what}가 접근을 거부했어요. 토큰과 읽기 권한을 확인해 주세요.`, 'IM401', 400);
  if (response.status === 404) fail(`${what}에서 찾을 수 없어요. 주소나 ID를 확인해 주세요.`, 'IM404', 400);
  if (response.status === 429) fail(`${what} 요청 한도에 걸렸어요. 잠시 후 다시 시도해 주세요.`, 'IM429', 429);
  if (!response.ok) fail(`${what} 응답 오류 (${response.status})예요.`, 'IM502', 502);
  return response.json();
}
async function postJson(env, url, headers, body, what) {
  let response;
  try {
    response = await fetch(base(env, url), { method: 'POST', headers: { accept: 'application/json', 'content-type': 'application/json', 'user-agent': UA, ...headers }, body: JSON.stringify(body) });
  } catch {
    fail(`${what}에 연결하지 못했어요.`, 'IM502', 502);
  }
  if (response.status === 401 || response.status === 403) fail(`${what}가 접근을 거부했어요. 토큰과 읽기 권한을 확인해 주세요.`, 'IM401', 400);
  if (response.status === 404) fail(`${what}에서 찾을 수 없어요. 주소나 ID를 확인해 주세요.`, 'IM404', 400);
  if (!response.ok) fail(`${what} 응답 오류 (${response.status})예요.`, 'IM502', 502);
  return response.json();
}
const need = (v, label) => String(v || '').trim() || fail(`${label}을(를) 입력해 주세요.`, '22023');
const basic = (user, token) => `Basic ${btoa(`${user}:${token}`)}`;

export const CONNECTORS = {
  // GitHub issues of one repository (public repos work without a token).
  async github(env, c) {
    const repo = need(c.repo, '저장소').replace(/^https:\/\/github\.com\//, '').replace(/\.git$|\/$/g, '');
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) fail('저장소는 owner/name 형식으로 입력해 주세요.', '22023');
    const headers = { 'x-github-api-version': '2022-11-28', ...(c.token ? { authorization: `Bearer ${String(c.token).trim()}` } : {}) };
    const issues = [];
    for (let page = 1; page <= MAX_PAGES; page++) {
      const batch = await getJson(env, `https://api.github.com/repos/${repo}/issues?state=all&per_page=100&page=${page}`, headers, 'GitHub');
      issues.push(...batch);
      if (batch.length < 100) break;
    }
    return { files: [{ name: repo, kind: 'json', data: issues }], opts: { repo }, label: repo };
  },
  // Trello board: same JSON as the board export.
  async trello(env, c) {
    const key = need(c.key, 'API 키');
    const token = need(c.token, '토큰');
    const board = need(c.board, '보드').replace(/^https:\/\/trello\.com\/b\//, '').split('/')[0];
    if (!/^[\w-]{6,40}$/.test(board)) fail('보드 주소나 ID를 확인해 주세요.', '22023');
    const q = new URLSearchParams({ key, token, cards: 'all', lists: 'all', members: 'all', labels: 'all', checklists: 'all', actions: 'commentCard', actions_limit: '1000', card_fields: 'all' });
    const data = await getJson(env, `https://api.trello.com/1/boards/${board}?${q}`, {}, 'Trello');
    return { files: [{ name: data.name || board, kind: 'json', data }], label: data.name || board };
  },
  // Jira Cloud: issues matching a JQL (default: one project), read with an API token.
  async jira(env, c) {
    const site = need(c.site, '사이트').replace(/^https?:\/\//, '').replace(/\/.*$/, '').toLowerCase();
    if (!/^[a-z0-9-]+\.atlassian\.net$/.test(site)) fail('Jira 사이트는 회사이름.atlassian.net 형식이에요.', '22023');
    const auth = { authorization: basic(need(c.email, '이메일'), need(c.token, 'API 토큰')) };
    const jql = String(c.jql || '').trim() || `project = "${need(c.project, '프로젝트 키').replace(/"/g, '')}" ORDER BY created ASC`;
    const fields = 'summary,status,assignee,priority,duedate,created,resolutiondate,labels,components,issuetype,parent,description,fixVersions,comment';
    const issues = [];
    let next = '';
    for (let page = 0; page < MAX_PAGES; page++) {
      const q = new URLSearchParams({ jql, fields, maxResults: '100', ...(next ? { nextPageToken: next } : {}) });
      const data = await getJson(env, `https://${site}/rest/api/3/search/jql?${q}`, auth, 'Jira');
      issues.push(...(data.issues || []));
      next = data.nextPageToken || '';
      if (!next || data.isLast) break;
    }
    return { files: [{ name: site, kind: 'json', data: { issues } }], opts: { site }, label: `${site} · ${jql}`.slice(0, 120) };
  },
  // Asana: tasks of one project (personal access token).
  async asana(env, c) {
    const project = need(c.project, '프로젝트').replace(/^https:\/\/app\.asana\.com\/0\/(?:\d+\/)?/, '').match(/\d{6,}/)?.[0] || fail('Asana 프로젝트 주소나 ID를 확인해 주세요.', '22023');
    const auth = { authorization: `Bearer ${need(c.token, '토큰')}` };
    const fields = 'name,notes,completed,completed_at,assignee.name,assignee.email,due_on,start_on,memberships.section.name,memberships.project.name,tags.name,permalink_url,created_at,parent.name';
    const tasks = [];
    let offset = '';
    for (let page = 0; page < MAX_PAGES; page++) {
      const q = new URLSearchParams({ project, opt_fields: fields, limit: '100', ...(offset ? { offset } : {}) });
      const data = await getJson(env, `https://app.asana.com/api/1.0/tasks?${q}`, auth, 'Asana');
      tasks.push(...(data.data || []));
      offset = data.next_page?.offset || '';
      if (!offset) break;
    }
    return { files: [{ name: project, kind: 'json', data: { data: tasks } }], label: `Asana ${project}` };
  },
  // Linear: issues (optionally of one team key) through the GraphQL API — a read-only query.
  async linear(env, c) {
    const auth = { authorization: need(c.token, 'API 키') };
    const team = String(c.team || '').trim();
    const query = `query($after: String, $filter: IssueFilter) { issues(first: 100, after: $after, filter: $filter, includeArchived: false) {
      nodes { identifier title description url priority priorityLabel dueDate createdAt completedAt
        state { name type } assignee { name email } project { name } team { name key } cycle { number name endsAt }
        labels { nodes { name } } parent { title } }
      pageInfo { hasNextPage endCursor } } }`;
    const issues = [];
    let after = null;
    for (let page = 0; page < MAX_PAGES; page++) {
      const data = await postJson(env, 'https://api.linear.app/graphql', auth, { query, variables: { after, filter: team ? { team: { key: { eq: team } } } : null } }, 'Linear');
      if (data.errors?.length) fail(`Linear: ${String(data.errors[0].message || '').slice(0, 200)}`, 'IM400', 400);
      const conn = data.data?.issues;
      issues.push(...(conn?.nodes || []));
      if (!conn?.pageInfo?.hasNextPage) break;
      after = conn.pageInfo.endCursor;
    }
    return { files: [{ name: 'linear', kind: 'json', data: { linearIssues: issues } }], label: team ? `Linear ${team}` : 'Linear' };
  },
  // Notion: one database the integration was shared with (query = read).
  async notion(env, c) {
    const id = (need(c.database, '데이터베이스').match(/[0-9a-f]{32}|[0-9a-f-]{36}/i) || [])[0] || fail('Notion 데이터베이스 주소나 ID를 확인해 주세요.', '22023');
    const headers = { authorization: `Bearer ${need(c.token, '토큰')}`, 'notion-version': '2022-06-28' };
    const results = [];
    let cursor;
    for (let page = 0; page < MAX_PAGES; page++) {
      const data = await postJson(env, `https://api.notion.com/v1/databases/${id}/query`, headers, { page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) }, 'Notion');
      results.push(...(data.results || []));
      if (!data.has_more) break;
      cursor = data.next_cursor;
    }
    return { files: [{ name: 'notion', kind: 'json', data: { object: 'list', results } }], label: `Notion ${id.slice(0, 8)}` };
  }
};
