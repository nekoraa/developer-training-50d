<script setup lang="ts">
defineProps<{
  id: string;
  label: string;
  required?: boolean;
  help?: string;
  error?: string;
}>();
</script>

<template>
  <div class="ui-field">
    <label class="ui-field__label" :for="id">
      {{ label }}
      <span v-if="required" class="ui-field__required" aria-hidden="true">*</span>
    </label>
    <slot />
    <p v-if="error" :id="`${id}-error`" class="ui-error" role="alert">
      {{ error }}
    </p>
    <p v-else-if="help" :id="`${id}-help`" class="ui-help">{{ help }}</p>
  </div>
</template>
