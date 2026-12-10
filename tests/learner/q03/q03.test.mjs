import { test } from 'node:test';
import assert from 'node:assert/strict';
import { controlState } from '../../../exercises/Q03.ts';

test('边界', () => {
    const input = 
        {
            "disabled": true,
            "busy": false,
            "invalid": false,

        }
        
    assert.deepEqual(controlState(input),{
        "disabled": true,
        "ariaInvalid": "false",
        "label": "保存"
    })
})


test('边界2', () => {
    const input = 
        {
            "disabled": false,
            "busy": true,
            "invalid": true,

        }
        
    assert.deepEqual(controlState(input),{
        "disabled": true,
        "ariaInvalid": "true",
        "label": "处理中"
    })
})

test('边界3', () => {
    const input = 
        {
            "disabled": false,
            "busy": false,
            "invalid": true,

        }
        
    assert.deepEqual(controlState(input),{
        "disabled": false,
        "ariaInvalid": "true",
        "label": "保存"
    })
})