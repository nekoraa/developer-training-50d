<script setup lang="ts">
/**
 * 下拉选择控件：与输入控件共用同一套外观（label、边框、圆角、焦点环、错误态），
 * 保证「同一种操作在不同页面样式一致」。
 */
import { computed, useId } from 'vue';

const props = withDefaults(
  defineProps<{
    label: string;
    options: { value: string; label: string }[];
    hint?: string;
    error?: string;
    invalid?: boolean;
    disabled?: boolean;
  }>(),
  { hint: '', error: '', invalid: false, disabled: false },
);

const model = defineModel<string>({ default: '' });

const uid = useId();
const inputId = `${uid}-select`;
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
    <label class="field__label" :for="inputId">{{ label }}</label>

    <select
      :id="inputId"
      v-model="model"
      class="field__control field__control--select"
      :disabled="disabled"
      :aria-invalid="showError ? 'true' : 'false'"
      :aria-describedby="describedBy"
    >
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>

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
  font-size: var(--font-body);
  line-height: 1.5;
}

.field__control--select {
  appearance: none;
  background-image: linear-gradient(45deg, transparent 50%, var(--color-muted) 50%),
    linear-gradient(135deg, var(--color-muted) 50%, transparent 50%);
  background-position: calc(100% - 18px) 50%, calc(100% - 13px) 50%;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
  padding-right: var(--space-8);
}

.field__control:focus-visible {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: var(--focus-ring);
}

.field__control:disabled {
  background-color: var(--color-background);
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
