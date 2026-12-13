import assert from 'node:assert/strict';
import test from 'node:test';
import { toggleSelection } from '../../exercises/Q05.ts';

test('已满时点击已选项仍可取消，不返回上限提示', () => {
  assert.deepEqual(toggleSelection(['a', 'b'], 'b', 2), {
    ids: ['a'],
    reason: null,
  });
});

test('取消中间项后其余顺序保持不变', () => {
  assert.deepEqual(toggleSelection(['a', 'b', 'c'], 'b', 3), {
    ids: ['a', 'c'],
    reason: null,
  });
});

test('已满时点击新项返回原选择副本和 LIMIT', () => {
  const input = ['a', 'b'];
  const result = toggleSelection(input, 'c', 2);
  assert.deepEqual(result, { ids: ['a', 'b'], reason: 'LIMIT' });
  assert.notEqual(result.ids, input);
  assert.deepEqual(input, ['a', 'b']);
});

test('上限为 1 时追加与取消都按同一规则处理', () => {
  assert.deepEqual(toggleSelection([], 'a', 1), {
    ids: ['a'],
    reason: null,
  });
  assert.deepEqual(toggleSelection(['a'], 'b', 1), {
    ids: ['a'],
    reason: 'LIMIT',
  });
  const input = ['a'];
  const removed = toggleSelection(input, 'a', 1);
  assert.deepEqual(removed, { ids: [], reason: null });
  assert.notEqual(removed.ids, input);
  assert.deepEqual(input, ['a']);
});
