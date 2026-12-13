<script setup lang="ts">
withDefaults(
  defineProps<{
    id: string;
    rows?: number;
    placeholder?: string;
    invalid?: boolean;
    disabled?: boolean;
    describedby?: string;
  }>(),
  {
    rows: 6,
    placeholder: '',
    invalid: false,
    disabled: false,
    describedby: undefined,
  },
);

const model = defineModel<string>({ default: '' });
</script>

<template>
  <textarea
    :id="id"
    v-model="model"
    class="ui-textarea"
    :rows="rows"
    :placeholder="placeholder"
    :disabled="disabled"
    :aria-invalid="invalid ? 'true' : 'false'"
    :aria-describedby="describedby"
  ></textarea>
</template>
