<script setup lang="ts">
/**
 * 主按钮 / 次按钮 / 危险按钮的统一实现。
 *
 * - 高度固定为 --control-height（44px），满足触摸目标要求。
 * - busy 或 disabled 任一为真即不可点击；busy 时文案为「处理中」。
 * - 业务层面的字段错误（invalid）不由本组件决定是否禁用，
 *   错误时应允许用户继续点击以触发校验或修正，因此这里不接受 invalid。
 */
withDefaults(
  defineProps<{
    label?: string;
    variant?: 'primary' | 'secondary' | 'danger';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    busy?: boolean;
    block?: boolean;
  }>(),
  {
    label: '保存',
    variant: 'primary',
    type: 'button',
    disabled: false,
    busy: false,
    block: false,
  },
);

const emit = defineEmits<{ click: [event: MouseEvent] }>();
</script>

<template>
  <button
    :type="type"
    class="btn"
    :class="[`btn--${variant}`, { 'btn--block': block }]"
    :disabled="disabled || busy"
    :aria-busy="busy ? 'true' : 'false'"
    @click="emit('click', $event)"
  >
    {{ busy ? '处理中' : label }}
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--control-height);
  padding: 0 var(--space-4);
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  font-family: inherit;
  font-size: var(--font-body);
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease;
}

.btn--block {
  width: 100%;
}

.btn:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
}

.btn--primary {
  background: var(--color-primary);
  color: var(--color-surface);
}

.btn--primary:hover:not(:disabled) {
  background: color-mix(in srgb, var(--color-primary) 88%, #000);
}

.btn--secondary {
  background: var(--color-surface);
  border-color: var(--color-border);
  color: var(--color-text);
}

.btn--secondary:hover:not(:disabled) {
  background: var(--color-background);
}

.btn--danger {
  background: var(--color-surface);
  border-color: var(--color-danger);
  color: var(--color-danger);
}

.btn--danger:hover:not(:disabled) {
  background: color-mix(in srgb, var(--color-danger) 8%, var(--color-surface));
}

.btn:disabled {
  cursor: not-allowed;
  background: var(--color-background);
  border-color: var(--color-border);
  color: var(--color-muted);
}
</style>
