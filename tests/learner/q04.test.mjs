import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toCard } from '../../exercises/Q04.ts';

const baseTicket = {
    id: 'TCK-0001',
    title: '示例',
    status: 'open',
    version: 1,
    createdAt: '2026-01-01T00:00:00Z',
    ownerId: 'user-01',
    assigneeId: 'staff-01',
    archived: false,
};

test('反例：22码点但UTF-16长度为24，标题不应被裁断', () => {
    const title = '字'.repeat(20) + '😀😀';
    const result = toCard({ ...baseTicket,title });

    assert.equal(result.title, title);
    assert.equal(result.fullTitle, title);
});


test('反例：in_progress状态映射为处理中', () => {
    const result = toCard({ ...baseTicket, status: 'in_progress' });
    assert.equal(result.statusLabel, '处理中');
});


test('反例：调用后原工单对象未被修改', () => {
    const original = { ...baseTicket, title: '原样标题', status: 'resolved' };
    const snapshot = { ...original };

    toCard(original);

    assert.deepEqual(original, snapshot);
});
