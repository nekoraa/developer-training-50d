import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBranch } from '../../../exercises/Q02.ts';

test('不符合分支类型', () => {
    assert.equal(parseBranch('foodmeat/q01-requirements'), null);
});
test('开头', () => {
    assert.equal(parseBranch('feat/h21-something'), null);
  
});
test('非法命名符号', () => {
    assert.equal(parseBranch('feat/q01-#$%^^ements'), null);
 
});
test('非法命名', () => {
    assert.equal(parseBranch('feat/q01-REQUIREMENTS'), null);
});
