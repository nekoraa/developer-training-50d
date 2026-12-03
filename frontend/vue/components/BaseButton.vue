<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'danger' | 'quiet';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    busy?: boolean;
    busyLabel?: string;
  }>(),
  {
    variant: 'secondary',
    type: 'button',
    disabled: false,
    busy: false,
    busyLabel: '处理中',
  },
);

defineEmits<{ click: [event: MouseEvent] }>();

const isDisabled = computed(() => props.disabled || props.busy);
</script>

<template>
  <button
    :type="type"
    class="ui-button"
    :class="`ui-button--${variant}`"
    :disabled="isDisabled"
    :aria-busy="busy ? 'true' : undefined"
    @click="$emit('click', $event)"
  >
    <span v-if="busy" class="ui-button__spinner" aria-hidden="true"></span>
    <template v-if="busy">{{ busyLabel }}</template>
    <slot v-else />
  </button>
</template>
