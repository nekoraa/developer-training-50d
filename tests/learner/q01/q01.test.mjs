import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeDraft } from '../../../exercises/Q01.ts';


test('标题超过字符限制', () => {
    const input = {
        title: '12345806805392786983786488jiehjjnjsnjgnejkrjoi2uo90vub sou891hvi 3u1oo9',
        description: '测试标题',
        category: 'support',
    };
    assert.deepEqual(normalizeDraft(input), {
        value: null,
        errors: [{ field: 'title', code: 'INVALID' }],
    });
});


test('description非法长度', () => {
    const input = {
        title: '测试详情',
        description: '   ',
        category: 'support',
    };
    assert.deepEqual(normalizeDraft(input), {
        value: null,
        errors: [{ field: 'description', code: 'INVALID' }],
    });
});


test('非法分类', () => {
    const input = {
        title: '测试3',
        description: '测试3',
        category: '秘鲁',
    };
    assert.deepEqual(normalizeDraft(input), {
        value: null,
        errors: [{ field: 'category', code: 'INVALID' }],
    });
});