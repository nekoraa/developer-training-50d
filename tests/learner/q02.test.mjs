import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBranch } from '../../exercises/Q02.ts';

test ('反例：kind 不在白名单(chore)必须判非法', () =>{

    assert.equal(parseBranch('chore/q01-xxx'),null);

});

test ('反例：slug以短横线结尾必须判非法', () =>{

    assert.equal(parseBranch('feat/q01-abc-'),null);

});

test ('反例：slug出现大写字母必须判非法，不做大小写容错', () =>{

    assert.equal(parseBranch('feat/q01-Abc'),null);

});

test('反例：合法分支名必须拆出正确的三段', () => {
  assert.deepEqual(parseBranch('feat/q02-github-delivery'), {
    kind: 'feat',
    task: 'Q02',
    slug: 'github-delivery',
  });
});

