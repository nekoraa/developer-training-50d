<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    id: string;
    label: string;
    modelValue: string;
    type?: 'text' | 'email' | 'search';
    hint?: string;
    error?: string;
    maxlength?: number;
    multiline?: boolean;
    rows?: number;
  }>(),
  {
    type: 'text',
    multiline: false,
    rows: 3,
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const describedBy = computed(() => {
  const ids = [];
  if (props.hint) ids.push(`${props.id}-hint`);
  if (props.error) ids.push(`${props.id}-error`);
  return ids.length ? ids.join(' ') : undefined;
});

function updateValue(event: Event) {
  const field = event.target;
  if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)
    emit('update:modelValue', field.value);
}
</script>

<template>
  <div class="form-field">
    <label class="field-label" :for="id">{{ label }}</label>
    <textarea
      v-if="multiline"
      :id="id"
      class="control"
      :value="modelValue"
      :rows="rows"
      :maxlength="maxlength"
      :aria-invalid="error ? 'true' : 'false'"
      :aria-describedby="describedBy"
      @input="updateValue"
    />
    <input
      v-else
      :id="id"
      class="control"
      :type="type"
      :value="modelValue"
      :maxlength="maxlength"
      :aria-invalid="error ? 'true' : 'false'"
      :aria-describedby="describedBy"
      @input="updateValue"
    />
    <p v-if="hint" :id="`${id}-hint`" class="field-hint">{{ hint }}</p>
    <p v-if="error" :id="`${id}-error`" class="field-error">{{ error }}</p>
  </div>
</template>
