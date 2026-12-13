import assert from 'node:assert/strict';
import test from 'node:test';
import { parseBranch } from '../../exercises/Q02.ts';

test('尾随短横线或空 slug 都视为非法', () => {
  assert.deepEqual(parseBranch('fix/q20-api-'), null);
  assert.deepEqual(parseBranch('feat/q01-'), null);
  assert.deepEqual(parseBranch('refactor/q10-'), null);
});

test('slug 只允许小写字母、数字和单个短横线', () => {
  assert.deepEqual(parseBranch('feat/q01-api_v2'), null);
  assert.deepEqual(parseBranch('feat/q01-apiV2'), null);
  assert.deepEqual(parseBranch('feat/q01-api v2'), null);
  assert.deepEqual(parseBranch('feat/q01-api-v2'), {
    kind: 'feat',
    task: 'Q01',
    slug: 'api-v2',
  });
});

test('kind 大小写与 qNN 位数必须严格匹配', () => {
  assert.deepEqual(parseBranch('Feat/q01-requirements'), null);
  assert.deepEqual(parseBranch('feat/Q01-requirements'), null);
  assert.deepEqual(parseBranch('feat/q1-requirements'), null);
  assert.deepEqual(parseBranch('feat/q001-requirements'), null);
  assert.deepEqual(parseBranch('chore/q01-requirements'), null);
});

test('不 trim 输入，首尾空白都导致非法', () => {
  assert.deepEqual(parseBranch(' feat/q01-requirements'), null);
  assert.deepEqual(parseBranch('feat/q01-requirements '), null);
  assert.deepEqual(parseBranch('\tfeat/q01-requirements\n'), null);
});

test('合法分支返回大写任务号和原 slug', () => {
  assert.deepEqual(parseBranch('refactor/q10-api-state'), {
    kind: 'refactor',
    task: 'Q10',
    slug: 'api-state',
  });
  assert.deepEqual(parseBranch('fix/q20-api-v2'), {
    kind: 'fix',
    task: 'Q20',
    slug: 'api-v2',
  });
});
