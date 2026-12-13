<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';
import BaseButton from './BaseButton.vue';

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    text: string;
    confirmLabel?: string;
    cancelLabel?: string;
  }>(),
  {
    confirmLabel: '确认',
    cancelLabel: '取消',
  },
);

const emit = defineEmits<{ confirm: []; cancel: [] }>();
const dialog = ref<HTMLDialogElement | null>(null);
let trigger: HTMLElement | null = null;

watch(
  () => props.open,
  async (open) => {
    if (open) {
      trigger =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      await nextTick();
      if (dialog.value && !dialog.value.open) dialog.value.showModal();
      return;
    }

    if (dialog.value?.open) dialog.value.close();
    trigger?.focus();
  },
);

function cancel() {
  emit('cancel');
}

function onCancel(event: Event) {
  event.preventDefault();
  cancel();
}
</script>

<template>
  <dialog
    ref="dialog"
    class="ui-dialog"
    aria-labelledby="confirm-dialog-title"
    @cancel="onCancel"
    @close="trigger?.focus()"
  >
    <div class="ui-dialog__body">
      <h2 id="confirm-dialog-title" class="ui-dialog__title">{{ title }}</h2>
      <p class="ui-dialog__text">{{ text }}</p>
      <div class="ui-actions">
        <BaseButton @click="cancel">{{ cancelLabel }}</BaseButton>
        <BaseButton variant="primary" @click="emit('confirm')">
          {{ confirmLabel }}
        </BaseButton>
      </div>
    </div>
  </dialog>
</template>
