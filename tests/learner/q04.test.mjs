import assert from 'node:assert/strict';
import test from 'node:test';
import { toCard } from '../../exercises/Q04.ts';

function ticket(overrides = {}) {
  return {
    id: 'TCK-0001',
    title: '示例',
    status: 'open',
    version: 1,
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

test('22 码点原样保留，23 码点才截断', () => {
  const exact = '字'.repeat(22);
  assert.deepEqual(toCard(ticket({ title: exact })), {
    id: 'TCK-0001',
    title: exact,
    fullTitle: exact,
    statusLabel: '待处理',
  });

  const longer = '字'.repeat(23);
  const card = toCard(ticket({ title: longer }));
  assert.equal(Array.from(card.title).length, 22);
  assert.equal(card.title, '字'.repeat(21) + '…');
  assert.equal(card.fullTitle, longer);
});

test('按 Unicode 码点计数，不把代理对拆成两半', () => {
  const title = '😀'.repeat(22) + '尾';
  const card = toCard(ticket({ title }));
  assert.equal(card.title, '😀'.repeat(21) + '…');
  assert.equal(Array.from(card.title).length, 22);
  assert.ok(!card.title.includes(String.fromCodePoint(0xfffd)));
  assert.equal(card.fullTitle, title);
});

test('空标题和未知状态保留 id，状态回退为未知状态', () => {
  const card = toCard(
    ticket({ id: ' TCK-0099 ', title: '', status: 'pending_review' }),
  );
  assert.deepEqual(card, {
    id: ' TCK-0099 ',
    title: '',
    fullTitle: '',
    statusLabel: '未知状态',
  });
});

test('三种已知状态映射正确且不修改输入对象', () => {
  const input = ticket({ status: 'in_progress' });
  const before = structuredClone(input);
  assert.equal(toCard(input).statusLabel, '处理中');
  assert.equal(toCard(ticket({ status: 'resolved' })).statusLabel, '已解决');
  assert.deepEqual(input, before);
  assert.deepEqual(Object.keys(toCard(input)).sort(), [
    'fullTitle',
    'id',
    'statusLabel',
    'title',
  ]);
});
