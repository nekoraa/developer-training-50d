<script setup lang="ts">
withDefaults(
  defineProps<{
    id: string;
    options: { value: string; label: string }[];
    disabled?: boolean;
    invalid?: boolean;
    describedby?: string;
  }>(),
  {
    disabled: false,
    invalid: false,
    describedby: undefined,
  },
);

const model = defineModel<string>({ default: '' });
</script>

<template>
  <select
    :id="id"
    v-model="model"
    class="ui-select"
    :disabled="disabled"
    :aria-invalid="invalid ? 'true' : 'false'"
    :aria-describedby="describedby"
  >
    <option v-for="option in options" :key="option.value" :value="option.value">
      {{ option.label }}
    </option>
  </select>
</template>
