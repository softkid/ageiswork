// v4 smoke test (docs/PRD-v4.md F1, F4–F6) against a running Worker and a local mock AI
// (OpenAI-compatible, used through the Raon provider). The Worker needs in .dev.vars:
//   RAON_API_KEY=test  RAON_BASE_URL=http://127.0.0.1:8798/v1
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
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ choices: [{ finish_reason: 'stop', message: { content } }] }));
  });
});
await new Promise((r) => mock.listen(8798, '127.0.0.1', r));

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
  console.log('\nAll product checks passed.');
} finally {
  mock.close();
}
