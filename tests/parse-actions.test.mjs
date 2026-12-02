// Unit test for the meeting action-line parser (no server needed): node tests/parse-actions.test.mjs
import assert from 'node:assert/strict';
import { parseActionLines } from '../src/rpc/ai.js';

const people = [{ id: '1', name: '이개발' }, { id: '2', name: '김PM' }];
const rows = parseActionLines([
  '- 이개발: 결제 오류 로그 분석 후 원인 공유',
  '- [ ] 온보딩 첫 화면 문구 시안 작성 @김PM',
  '* @이개발 배포 스크립트 정리',
  '- [x] 이미 끝난 일',
  '그냥 문장은 태스크가 아님',
  '1. 일정 공유',
  '- 모르는사람: 이름이 없으면 그대로 제목'
].join('\r\n'), people);

assert.deepEqual(rows.map((r) => [r.title, r.assignee]), [
  ['결제 오류 로그 분석 후 원인 공유', '이개발'],
  ['온보딩 첫 화면 문구 시안 작성', '김PM'],
  ['배포 스크립트 정리', '이개발'],
  ['일정 공유', ''],
  ['모르는사람: 이름이 없으면 그대로 제목', '']
]);
assert.equal(parseActionLines('', people).length, 0);
assert.equal(parseActionLines(Array.from({ length: 12 }, (_, i) => `- 할 일 ${i}`).join('\n'), people).length, 8);
console.log('✓ parseActionLines');
