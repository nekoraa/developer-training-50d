import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toggleSelection } from '../../exercises/Q05.ts';

test('反例：不修改输入原数组，返回值为新数组引用', () => {
    const original = ['a','b', 'c'];
    const snapshot = [...original];

    const result = toggleSelection(original, 'a', 10);

    assert.deepEqual(original, snapshot);
    assert.notStrictEqual(result.ids, original);

    const full = ['a', 'b'];
    const blocked = toggleSelection(full, 'c', 2);
    assert.deepEqual(full, ['a', 'b']);
    assert.notStrictEqual(blocked.ids, full); 

});

test('反例：limit=1 边界场景，满员后触发LIMIT', () => {
    
    const res1 = toggleSelection([], 'a', 1);
    assert.deepEqual(res1.ids, ['a']);
    assert.equal(res1.reason, null);

    const res2 = toggleSelection(['a'], 'b', 1);
    assert.deepEqual(res2.ids, ['a']);
    assert.equal(res2.reason, 'LIMIT');

});


test('反例：追加元素保留顺序，不做排序/去重打乱', () => {
    const input = ['b', 'a'];
    const result = toggleSelection(input, 'c', 3);

    assert.deepEqual(result.ids, ['b', 'a', 'c']);
    assert.equal(result.reason, null);

});