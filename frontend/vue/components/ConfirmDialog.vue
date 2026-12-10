<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';
import BaseButton from './BaseButton.vue';

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
  }>(),
  { confirmLabel: '确认' },
);

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();

const dialog = ref<HTMLDialogElement | null>(null);

watch(
  () => props.open,
  async (open) => {
    await nextTick();
    const element = dialog.value;
    if (!element) return;
    if (open && !element.open) element.showModal();
    else if (!open && element.open) element.close();
  },
);

function cancel(event: Event) {
  event.preventDefault();
  emit('cancel');
}
</script>

<template>
  <dialog
    ref="dialog"
    class="confirm-dialog"
    aria-labelledby="confirm-title"
    aria-describedby="confirm-description"
    @cancel="cancel"
    @keydown.esc="cancel"
  >
    <div class="dialog-content">
      <h2 id="confirm-title">{{ title }}</h2>
      <p id="confirm-description">{{ description }}</p>
      <div class="button-row dialog-actions">
        <BaseButton variant="secondary" @click="emit('cancel')">
          取消
        </BaseButton>
        <BaseButton variant="danger" @click="emit('confirm')">
          {{ confirmLabel }}
        </BaseButton>
      </div>
    </div>
  </dialog>
</template>
