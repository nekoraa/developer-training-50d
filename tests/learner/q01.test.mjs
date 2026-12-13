import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeDraft } from '../../exercises/Q01.ts';

test('标题边界按 Unicode 码点计算', () => {
  const validTitle = '😀'.repeat(60);
  assert.deepEqual(
    normalizeDraft({
      title: validTitle,
      description: '内容',
      category: 'support',
    }),
    {
      value: {
        title: validTitle,
        description: '内容',
        category: 'support',
      },
      errors: [],
    },
  );

  assert.deepEqual(
    normalizeDraft({
      title: '😀'.repeat(61),
      description: '内容',
      category: 'support',
    }),
    { value: null, errors: [{ field: 'title', code: 'INVALID' }] },
  );
});

test('描述去除首尾空白后仍超过上限时拒绝', () => {
  assert.deepEqual(
    normalizeDraft({
      title: '网络问题',
      description: ` ${'a'.repeat(1001)} `,
      category: 'other',
    }),
    { value: null, errors: [{ field: 'description', code: 'INVALID' }] },
  );
});

test('分类必须严格匹配枚举值', () => {
  assert.deepEqual(
    normalizeDraft({
      title: '网络问题',
      description: '无法连接服务',
      category: ' support ',
    }),
    { value: null, errors: [{ field: 'category', code: 'INVALID' }] },
  );
});

test('规范化不修改输入且不返回额外字段', () => {
  const draft = Object.freeze({
    title: '  支付问题  ',
    description: '  无法确认付款状态  ',
    category: 'billing',
    internalNote: '忽略此字段',
  });
  const before = structuredClone(draft);

  assert.deepEqual(normalizeDraft(draft), {
    value: {
      title: '支付问题',
      description: '无法确认付款状态',
      category: 'billing',
    },
    errors: [],
  });
  assert.deepEqual(draft, before);
});
