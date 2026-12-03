// v4 smoke test (docs/PRD-v4.md F1, F4–F6) against a running Worker and a local mock AI
// (OpenAI-compatible, used through the Raon provider). The Worker needs in .dev.vars:
//   RAON_API_KEY=test  RAON_BASE_URL=http://127.0.0.1:8798/v1  DEVPOST_API_URL=http://127.0.0.1:8797/api/hackathons
import { createClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import http from 'node:http';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8787';
const step = (name) => console.log('✓', name);
const tag = Date.now().toString(36);

// ── Mock AI ──
const prompts = [];
let feedbackAnswer = null;
const mock = http.createServer((req, res) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const body = JSON.parse(Buffer.concat(chunks).toString() || '{}');
    const system = body.messages?.[0]?.content || '';
    prompts.push({ system, user: body.messages?.[1]?.content || '' });
    let content = '{}';
    if (system.includes('프로젝트 코치')) content = JSON.stringify({ preset: 'startup', preset_reason: '앱 서비스', titles: ['북스왑', '북스왑', '캠퍼스 북스'], team_names: ['북스왑 팀'],
      parts: ['기획', '개발', '그로스'], milestones: [{ title: '베타', weeks: 10 }, { title: 'MVP', weeks: 3 }], first_tasks: [{ title: '학생 5명 인터뷰', part: '기획' }, { title: '랜딩 페이지', part: '없는 파트' }], tips: ['한 학교부터'] });
    if (system.includes('사업 전략 자문가')) content = JSON.stringify(feedbackAnswer);
    if (system.includes('help a startup team apply')) content = 'Tagline: Trusted textbook swaps on campus.\nProblem: Students overpay for textbooks.\nSolution: BookSwap verifies students by school e-mail.\nWhy this program: focus on education.';
    if (system.includes('진행 상황을 발표')) content = JSON.stringify({ report: '이번 기간 성과\n- 인터뷰 완료\n리스크\n- 학기 초 수요 집중, 방학 이벤트로 대응합니다.', slides: [{ title: '표지', bullets: ['북스왑'] }, { title: '결론', bullets: ['MVP 검증 중'], notes: '결론부터 말합니다.' }, { title: '요청 사항', bullets: ['예산 승인'] }] });
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ choices: [{ finish_reason: 'stop', message: { content } }] }));
  });
});
await new Promise((r) => mock.listen(8798, '127.0.0.1', r));

// ── Mock Devpost listing ──
const iso = (days) => new Date(Date.now() + days * 864e5);
const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC' });
let devpostCalls = 0;
let devpostDown = false;
const devpost = http.createServer((req, res) => {
  devpostCalls++;
  if (devpostDown) { res.statusCode = 503; return res.end('{}'); }
  const page = Number(new URL(req.url, 'http://x').searchParams.get('page'));
  const items = page === 1 ? [
    { id: 101, title: 'Global AI Hack', url: 'https://global-ai-hack.devpost.com/', displayed_location: { location: 'Online' }, submission_period_dates: `${fmt(iso(-5))} - ${fmt(iso(20))}`, themes: [{ id: 1, name: 'Machine Learning/AI' }, { id: 2, name: 'Education' }], prize_amount: '$<span data-currency-value>25,000</span>', registrations_count: 2100, organization_name: 'Acme', open_state: 'open' },
    { id: 102, title: 'Berlin Climate Jam', url: 'https://climate-jam.devpost.com/', displayed_location: { location: 'Berlin, Germany' }, submission_period_dates: `${fmt(iso(3))} - ${fmt(iso(40))}`, themes: [{ id: 3, name: 'Social Good' }], prize_amount: '$5,000', registrations_count: 300, organization_name: 'GreenCo', open_state: 'upcoming' },
    { id: 103, title: 'Ended Hack', url: 'https://ended.devpost.com/', displayed_location: { location: 'Online' }, submission_period_dates: `${fmt(iso(-40))} - ${fmt(iso(-2))}`, themes: [], open_state: 'open' },
    { id: 104, title: 'bad url', url: 'javascript:alert(1)' }
  ] : [];
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({ hackathons: items, meta: { total_count: 4, per_page: 9 } }));
});
await new Promise((r) => devpost.listen(8797, '127.0.0.1', r));

const client = () => createClient(BASE, 'ageiswork-public', { auth: { persistSession: false, autoRefreshToken: false } });
const rpc = async (c, name, args = {}) => {
  const { data, error } = await c.rpc(name, args);
  if (error) { const e = new Error(`${name}: ${error.message}`); e.code = error.code; throw e; }
  return data;
};
const rejects = async (p, code) => { try { await p; } catch (e) { if (code) assert.equal(e.code, code, e.message); return e; } throw new Error('expected failure'); };

try {
  const owner = client();
  let r = await owner.auth.signUp({ email: `owner-${tag}@example.com`, password: 'product-password-1' });
  if (!r.data.session) r = await owner.auth.signInWithPassword({ email: `owner-${tag}@example.com`, password: 'product-password-1' });
  assert.ifError(r.error);

  // F1 setup coach (before setup): dates from week offsets, fitted to the target date
  const deadline = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
  const plan = await rpc(owner, 'gs_ai_assist', { input: { action: 'setup_plan', idea: '대학생 중고 교재 거래 앱', deadline } });
  assert.equal(plan.preset, 'startup');
  assert.deepEqual(plan.titles, ['북스왑', '캠퍼스 북스']);
  assert.deepEqual(plan.milestones.map((m) => m.title), ['MVP', '베타']);
  assert.equal(plan.milestones[1].due_on, deadline);
  assert.ok(plan.milestones[0].due_on < deadline);
  assert.deepEqual(plan.first_tasks.map((t) => t.part), ['기획', '']);
  assert.ok(prompts.at(-1).user.includes(`목표 마감일: ${deadline}`));
  await rejects(rpc(owner, 'gs_ai_assist', { input: { action: 'setup_plan', idea: '앱' } }), '22023');
  step('setup coach: suggestions shaped and dated (nothing saved)');

  await rpc(owner, 'gs_workspace_setup', { input: { title: '북스왑', brand: '북스왑 팀', owner_name: 'Owner', parts: ['기획', '개발'], preset: 'startup', members: [{ name: 'Mina', email: `member-${tag}@example.com` }] } });

  // F4 product
  let board = await rpc(owner, 'gs_product', { input: { action: 'board' } });
  assert.equal(board.products.length, 0);
  assert.equal(board.can_manage, true);
  await rejects(rpc(owner, 'gs_product', { input: { action: 'save', title: 'x', stage: 'alpha' } }), '22023');
  const p = await rpc(owner, 'gs_product', { input: { action: 'save', title: 'BookSwap', stage: 'mvp', summary: '전공 교재 중고 거래 앱, 학교 인증', target: '국내 대학생', market_notes: '경쟁: 당근, 에브리타임 장터', direction: '학교 인증 기반 신뢰 거래' } });
  assert.equal(p.stage, 'mvp');

  // F5 feedback
  feedbackAnswer = { verdict: 'adjust', summary: '학교 인증은 좋은 차별점이지만 거래 빈도가 낮아요.', market: ['중고 거래 앱 시장은 대형 플랫폼 중심'], strengths: ['학교 인증'], risks: ['학기 초에만 수요 집중'],
    recommendations: [{ topic: '전국 확장', detail: '여러 학교로 동시에 넓히세요', priority: 'high' }, { topic: '에스크로 결제', detail: '안전 결제를 넣으세요', priority: 'medium' }], next_stage: ['한 학교 주간 거래 50건'] };
  const fb = await rpc(owner, 'gs_product', { input: { action: 'feedback', id: p.id } });
  assert.equal(fb.verdict, 'adjust');
  assert.equal(fb.recommendations.length, 2);
  assert.ok(prompts.at(-1).user.includes('경쟁: 당근'));
  step('product saved with stage; AI feedback stored for the team');

  // F6 decisions: accept one, close the other ("keep our direction")
  await rpc(owner, 'gs_product', { input: { action: 'decide', feedback_id: fb.id, index: 1, state: 'accepted' } });
  await rpc(owner, 'gs_product', { input: { action: 'decide', feedback_id: fb.id, index: 0, state: 'closed', reason: '한 학교에서 먼저 검증하기로 결정' } });
  board = await rpc(owner, 'gs_product', { input: { action: 'board' } });
  assert.deepEqual(board.closed.map((t) => t.topic), ['전국 확장']);
  assert.equal(board.products[0].feedback[0].decisions[0].state, 'closed');
  // Next feedback: the closed topic is sent as settled, and filtered even if the model repeats it
  feedbackAnswer = { ...feedbackAnswer, recommendations: [{ topic: '전국 확장 검토', detail: '전국 대학으로 넓히세요', priority: 'high' }, { topic: '학기 외 수요', detail: '방학 수요를 만드세요' }], risks: ['전국 확장이 늦음', '방학 수요 공백'] };
  const fb2 = await rpc(owner, 'gs_product', { input: { action: 'feedback', id: p.id } });
  assert.ok(prompts.at(-1).user.includes('다시 언급 금지): 전국 확장 — 한 학교에서 먼저 검증하기로 결정'));
  assert.ok(prompts.at(-1).user.includes('수용한 것: 에스크로 결제'));
  assert.deepEqual(fb2.recommendations.map((x) => x.topic), ['학기 외 수요']);
  assert.deepEqual(fb2.risks, ['방학 수요 공백']);
  step('closed topics are never raised again; accepted ones are remembered');

  // Members read, cannot manage
  const member = client();
  const email = `member-${tag}@example.com`;
  let m = await member.auth.signUp({ email, password: 'product-password-2' });
  if (!m.data.session) m = await member.auth.signInWithPassword({ email, password: 'product-password-2' });
  assert.ifError(m.error);
  const mb = await rpc(member, 'gs_product', { input: { action: 'board' } });
  assert.equal(mb.can_manage, false);
  assert.equal(mb.products[0].feedback.length, 2);
  await rejects(rpc(member, 'gs_product', { input: { action: 'feedback', id: p.id } }), '42501');
  await rejects(rpc(member, 'gs_product', { input: { action: 'decide', feedback_id: fb2.id, index: 0, state: 'closed' } }), '42501');
  step('teammates see the product and feedback; only managers ask or decide');

  await rpc(owner, 'gs_product', { input: { action: 'reopen_topic', id: board.closed[0].id } });
  board = await rpc(owner, 'gs_product', { input: { action: 'board' } });
  assert.equal(board.closed.length, 0);
  step('a closed topic can be reopened');
  // F7 presentation day
  const week = (() => { const d = new Date(); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); })();
  const base = { kind: '태스크', week, status: '완료', priority: '보통', category: '개발', workType: '개발', version: 0, coowners: [], collabPeople: [], collabParts: [], relatedTasks: [] };
  await rpc(owner, 'gs_save_record', { input: { ...base, title: '학생 인터뷰 5명 완료' } });
  await rpc(owner, 'gs_save_record', { input: { ...base, title: '결제 연동', status: '진행 중', priority: '높음' } });
  const on = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  let deck = await rpc(owner, 'gs_presentation', { input: { action: 'create', title: '12월 경영진 보고', audience: '경영진', present_on: on } });
  assert.equal(deck.source, 'facts');
  const titles = deck.slides.map((x) => x.title);
  assert.deepEqual([titles[0], titles[1], titles.at(-1)], ['12월 경영진 보고', '한눈에 보기', '요청 사항']);
  assert.ok(deck.slides.find((x) => x.title === '이번 기간 성과').bullets.some((b) => b.includes('학생 인터뷰 5명 완료')));
  assert.ok(deck.slides.find((x) => x.title === '다음 계획').bullets.includes('결제 연동'));
  assert.ok(deck.slides.find((x) => x.title === '제품·시장').bullets[0].startsWith('BookSwap · MVP'));
  assert.ok(deck.report.includes('■ 이번 기간 성과'));
  await rejects(rpc(member, 'gs_presentation', { input: { action: 'create', title: 'x', present_on: on } }), '42501');
  const seen = await rpc(member, 'gs_presentation', { input: { action: 'list' } });
  assert.equal(seen.presentations.length, 1);
  assert.equal(seen.can_manage, false);
  deck = await rpc(owner, 'gs_presentation', { input: { action: 'regenerate', id: deck.id, version: deck.version, ai: true } });
  assert.equal(deck.source, 'ai');
  assert.deepEqual(deck.slides.map((x) => x.title), ['표지', '결론', '요청 사항']);
  assert.ok(prompts.at(-1).user.includes('학생 인터뷰 5명 완료'));
  deck = await rpc(owner, 'gs_presentation', { input: { action: 'save', id: deck.id, version: deck.version, slides: [...deck.slides, { title: '부록', bullets: '지표 A\n지표 B' }], report: '수정한 보고서' } });
  assert.equal(deck.source, 'edited');
  assert.deepEqual(deck.slides.at(-1).bullets, ['지표 A', '지표 B']);
  await rejects(rpc(owner, 'gs_presentation', { input: { action: 'save', id: deck.id, version: 1, report: 'x' } }), '40001');
  deck = await rpc(owner, 'gs_presentation', { input: { action: 'share', id: deck.id } });
  assert.ok(deck.shared_at);
  // A second presentation counts from the day after the first one
  const next = await rpc(owner, 'gs_presentation', { input: { action: 'create', title: '1월 보고', present_on: new Date(Date.now() + 37 * 864e5).toISOString().slice(0, 10) } });
  const after = new Date(Date.parse(on) + 864e5).toISOString().slice(0, 10);
  assert.equal(next.period_from, after);
  // English UI (x-pulse-lang: en): the facts draft is written in English and the AI is told to answer in English
  const token = (await owner.auth.getSession()).data.session.access_token;
  const english = async (input) => {
    const r = await fetch(`${BASE}/rest/v1/rpc/gs_presentation`, { method: 'POST', headers: { authorization: `Bearer ${token}`, apikey: 'ageiswork-public', 'content-type': 'application/json', 'x-pulse-lang': 'en' }, body: JSON.stringify({ input }) });
    assert.equal(r.status, 200, await r.clone().text());
    return r.json();
  };
  let en = await english({ action: 'regenerate', id: next.id, version: next.version });
  assert.deepEqual([en.slides[1].title, en.slides.at(-1).title], ['At a glance', 'Asks']);
  assert.ok(en.report.includes('■ Wins this period'));
  en = await english({ action: 'regenerate', id: next.id, version: en.version, ai: true });
  assert.ok(prompts.at(-1).system.includes('natural English'));
  step('presentation: facts draft, AI polish, edit, share; members read');

  // F8 global opportunity board
  let ob = await rpc(owner, 'gs_opportunity', { input: { action: 'board' } });
  assert.ok(ob.catalog.length >= 20);
  assert.equal(ob.catalog[0].region, 'global');
  ob = await rpc(owner, 'gs_opportunity', { input: { action: 'refresh' } });
  assert.equal(ob.sync.devpost.ok, true);
  assert.equal(ob.sync.devpost.count, 3);
  assert.deepEqual(ob.live.map((o) => o.title).sort(), ['Berlin Climate Jam', 'Global AI Hack']);   // ended one hidden
  const ai = ob.live.find((o) => o.title === 'Global AI Hack');
  assert.deepEqual([ai.online, ai.prize, ai.registrations, ai.themes[0]], [true, '$25,000', 2100, 'Machine Learning/AI']);
  const calls = devpostCalls;
  await rpc(owner, 'gs_opportunity', { input: { action: 'refresh' } });
  assert.equal(devpostCalls, calls, 'refresh within an hour reuses the cache');
  await rpc(member, 'gs_opportunity', { input: { action: 'board' } });
  await rejects(rpc(member, 'gs_opportunity', { input: { action: 'track', ref: ai.id } }), '42501');
  const prefs = await rpc(owner, 'gs_opportunity', { input: { action: 'prefs', themes: ['Education'], online_only: true } });
  assert.deepEqual(prefs, { themes: ['Education'], online_only: true });
  let tr = await rpc(owner, 'gs_opportunity', { input: { action: 'track', ref: ai.id } });
  assert.deepEqual([tr.title, tr.deadline, tr.status, tr.lang], ['Global AI Hack', ai.ends_on, 'interested', 'en']);
  assert.equal((await rpc(owner, 'gs_opportunity', { input: { action: 'track', ref: ai.id } })).id, tr.id, 'tracking twice is idempotent');
  const yc = await rpc(owner, 'gs_opportunity', { input: { action: 'track', ref: 'catalog:yc' } });
  assert.equal(yc.url, 'https://www.ycombinator.com/apply');
  tr = await rpc(owner, 'gs_opportunity', { input: { action: 'draft', id: tr.id, version: tr.version } });
  assert.equal(tr.status, 'preparing');
  assert.ok(tr.application.startsWith('Project: BookSwap'));
  assert.ok(tr.application.includes('Why Global AI Hack'));
  const ko = await rpc(owner, 'gs_opportunity', { input: { action: 'draft', id: yc.id, version: yc.version, lang: 'ko' } });
  assert.ok(ko.application.includes('Y Combinator에 지원하는 이유'));
  tr = await rpc(owner, 'gs_opportunity', { input: { action: 'draft', id: tr.id, version: tr.version, ai: true } });
  assert.ok(tr.application.startsWith('Tagline'));
  assert.ok(prompts.at(-1).user.includes('themes: Machine Learning/AI, Education'));
  assert.ok(prompts.at(-1).system.includes('English'));
  tr = await rpc(owner, 'gs_opportunity', { input: { action: 'update', id: tr.id, version: tr.version, status: 'submitted', notes: 'Team of 3' } });
  assert.equal(tr.status, 'submitted');
  await rejects(rpc(owner, 'gs_opportunity', { input: { action: 'update', id: tr.id, version: 1, status: 'won' } }), '40001');
  const custom = await rpc(owner, 'gs_opportunity', { input: { action: 'track', title: 'Seoul AI Hackathon', url: 'https://example.com/hack', kind: 'hackathon', deadline: '2027-03-01' } });
  assert.ok(custom.ref.startsWith('custom:'));
  await rpc(owner, 'gs_opportunity', { input: { action: 'remove', id: custom.id } });
  ob = await rpc(member, 'gs_opportunity', { input: { action: 'board' } });
  assert.equal(ob.tracks.length, 2);
  // Daily cron keeps the feed fresh; a failing source keeps the last list and records the error
  devpostDown = true;
  const cron = await fetch(`${BASE}/cdn-cgi/handler/scheduled?cron=17+18+*+*+*`);
  assert.ok(cron.ok);
  ob = await rpc(owner, 'gs_opportunity', { input: { action: 'board' } });
  assert.equal(ob.sync.devpost.ok, false);
  assert.equal(ob.live.length, 2);
  step('global hackathons: Devpost sync, catalog, tracking, EN/KO application drafts, cron');

  console.log('\nAll product checks passed.');
} finally {
  mock.close();
  devpost.close();
}
