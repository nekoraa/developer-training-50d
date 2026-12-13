<script setup lang="ts">
withDefaults(
  defineProps<{
    id: string;
    type?: string;
    placeholder?: string;
    invalid?: boolean;
    disabled?: boolean;
    describedby?: string;
    autocomplete?: string;
  }>(),
  {
    type: 'text',
    placeholder: '',
    invalid: false,
    disabled: false,
    describedby: undefined,
    autocomplete: 'off',
  },
);

const model = defineModel<string>({ default: '' });
</script>

<template>
  <input
    :id="id"
    v-model="model"
    class="ui-input"
    :type="type"
    :placeholder="placeholder"
    :disabled="disabled"
    :autocomplete="autocomplete"
    :aria-invalid="invalid ? 'true' : 'false'"
    :aria-describedby="describedby"
  />
</template>
