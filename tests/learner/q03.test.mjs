import assert from 'node:assert/strict';
import test from 'node:test';
import { controlState } from '../../exercises/Q03.ts';

test('非法输入不能作为禁用理由，仍允许修正', () => {
  assert.deepEqual(
    controlState({ disabled: false, busy: false, invalid: true }),
    { disabled: false, ariaInvalid: 'true', label: '保存' },
  );
});

test('busy 与 disabled 任一为真都禁用控件', () => {
  assert.deepEqual(
    controlState({ disabled: true, busy: false, invalid: false }),
    { disabled: true, ariaInvalid: 'false', label: '保存' },
  );
  assert.deepEqual(
    controlState({ disabled: false, busy: true, invalid: false }),
    { disabled: true, ariaInvalid: 'false', label: '处理中' },
  );
  assert.deepEqual(
    controlState({ disabled: true, busy: true, invalid: true }),
    { disabled: true, ariaInvalid: 'true', label: '处理中' },
  );
});

test('ariaInvalid 始终是字符串而不是布尔值', () => {
  for (const invalid of [true, false]) {
    const result = controlState({ disabled: false, busy: false, invalid });
    assert.equal(typeof result.ariaInvalid, 'string');
    assert.ok(result.ariaInvalid === 'true' || result.ariaInvalid === 'false');
  }
});

test('返回对象不带上限之外的字段', () => {
  const result = controlState({ disabled: false, busy: false, invalid: false });
  assert.deepEqual(Object.keys(result).sort(), [
    'ariaInvalid',
    'disabled',
    'label',
  ]);
});
