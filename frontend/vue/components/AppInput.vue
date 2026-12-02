<script setup lang="ts">
/**
 * 输入控件：支持单行 input 与多行 textarea。
 *
 * - 始终渲染可见 label（不允许只用 placeholder 代替标签）。
 * - 错误时：边框转为危险色、下方给出文字说明、aria-invalid 使用字符串。
 * - textarea 禁止手工 resize。
 */
import { computed, useId } from 'vue';

const props = withDefaults(
  defineProps<{
    label: string;
    hint?: string;
    error?: string;
    invalid?: boolean;
    disabled?: boolean;
    multiline?: boolean;
    rows?: number;
    maxlength?: number;
    placeholder?: string;
    type?: string;
    autocomplete?: string;
  }>(),
  {
    hint: '',
    error: '',
    invalid: false,
    disabled: false,
    multiline: false,
    rows: 4,
    maxlength: undefined,
    placeholder: '',
    type: 'text',
    autocomplete: 'off',
  },
);

const model = defineModel<string>({ default: '' });

const uid = useId();
const inputId = `${uid}-input`;
const errorId = `${uid}-error`;
const hintId = `${uid}-hint`;

const showError = computed(() => props.invalid || Boolean(props.error));
const describedBy = computed(() => {
  const ids = [];
  if (props.hint) ids.push(hintId);
  if (showError.value && props.error) ids.push(errorId);
  return ids.length ? ids.join(' ') : undefined;
});
</script>

<template>
  <div class="field" :class="{ 'field--invalid': showError }">
    <label class="field__label" :for="inputId">
      {{ label }}
    </label>

    <textarea
      v-if="multiline"
      :id="inputId"
      v-model="model"
      class="field__control field__control--area"
      :rows="rows"
      :maxlength="maxlength"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-invalid="showError ? 'true' : 'false'"
      :aria-describedby="describedBy"
    />
    <input
      v-else
      :id="inputId"
      v-model="model"
      class="field__control"
      :type="type"
      :maxlength="maxlength"
      :placeholder="placeholder"
      :disabled="disabled"
      :autocomplete="autocomplete"
      :aria-invalid="showError ? 'true' : 'false'"
      :aria-describedby="describedBy"
    />

    <p v-if="hint" :id="hintId" class="field__hint">{{ hint }}</p>
    <p v-if="showError && error" :id="errorId" class="field__error">{{ error }}</p>
  </div>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.field__label {
  font-size: var(--font-body);
  font-weight: 600;
  color: var(--color-text);
}

.field__control {
  width: 100%;
  min-height: var(--control-height);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-text);
  font-family: inherit;
  font-size: var(--font-body); /* 不小于 16px，避免移动端自动缩放 */
  line-height: 1.5;
}

.field__control--area {
  resize: none; /* 禁止手工 resize */
  min-height: calc(var(--control-height) * 2);
}

.field__control:focus-visible {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: var(--focus-ring);
}

.field__control:disabled {
  background: var(--color-background);
  color: var(--color-muted);
  cursor: not-allowed;
}

.field--invalid .field__control {
  border-color: var(--color-danger);
}

.field__hint {
  margin: 0;
  font-size: var(--font-body);
  color: var(--color-muted);
}

.field__error {
  margin: 0;
  font-size: var(--font-body);
  color: var(--color-danger);
}
</style>
