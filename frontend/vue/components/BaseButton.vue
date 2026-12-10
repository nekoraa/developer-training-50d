<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'danger';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    busy?: boolean;
    ariaExpanded?: boolean;
    ariaControls?: string;
    ariaLabel?: string;
  }>(),
  {
    variant: 'primary',
    type: 'button',
    disabled: false,
    busy: false,
  },
);
</script>

<template>
  <button
    class="button"
    :class="`button-${variant}`"
    :type="type"
    :disabled="disabled || busy"
    :aria-busy="busy ? 'true' : undefined"
    :aria-expanded="ariaExpanded"
    :aria-controls="ariaControls"
    :aria-label="ariaLabel"
  >
    <slot />
  </button>
</template>
