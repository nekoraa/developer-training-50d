import { test } from 'node:test';
import assert from 'node:assert/strict';
import { controlState } from '../../exercises/Q03.ts';

test('反例：disabled=true时即使busy=false也必须禁用', () => {
    const result = controlState({ disabled: true, busy: false, invalid: false });
    assert.deepEqual(result,{
        disabled: true,
        ariaInvalid: 'false',
        label: '保存',
    });
});

test('反例：ariaInvalid必须是字符串而不是布尔', () => {
    const result = controlState({ disabled: false, busy: false, invalid: true });
    assert.equal(typeof result.ariaInvalid, 'string');
    assert.equal(result.ariaInvalid, 'true');
});

test('调用后输入对象不能被修改', () => {
    const original = { disabled: false, busy: true, invalid: true };
    const snapshot = { ...original };

    controlState(original);

    assert.deepEqual(original,snapshot);
});