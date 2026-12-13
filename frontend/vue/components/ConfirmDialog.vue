<script setup lang="ts">
/**
 * 确认弹窗：使用原生 <dialog> + showModal()。
 *
 * 原生实现直接满足三项验收要求：
 * - Escape 关闭（浏览器内建，触发 cancel 事件）；
 * - 焦点陷阱（打开时焦点限制在弹窗内）；
 * - 关闭后焦点返回触发元素（浏览器内建行为）。
 */
import { ref, watch } from 'vue';
import AppButton from './AppButton.vue';

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    message?: string;
    confirmLabel?: string;
    busy?: boolean;
  }>(),
  { message: '', confirmLabel: '确认', busy: false },
);

const emit = defineEmits<{ confirm: []; cancel: [] }>();

const el = ref<HTMLDialogElement | null>(null);

watch(
  () => props.open,
  (open) => {
    const dialog = el.value;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  },
  { flush: 'post' },
);
</script>

<template>
  <dialog ref="el" class="dialog" @cancel="emit('cancel')">
    <h2 class="dialog__title">{{ title }}</h2>
    <p v-if="message" class="dialog__message">{{ message }}</p>

    <div class="dialog__actions">
      <AppButton
        label="取消"
        variant="secondary"
        :disabled="busy"
        @click="emit('cancel')"
      />
      <AppButton
        :label="confirmLabel"
        variant="danger"
        :busy="busy"
        @click="emit('confirm')"
      />
    </div>
  </dialog>
</template>

<style scoped>
.dialog {
  width: min(480px, calc(100vw - var(--space-8)));
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 12px 32px rgba(23, 33, 43, 0.18);
}

.dialog::backdrop {
  background: rgba(23, 33, 43, 0.45);
}

.dialog__title {
  margin: 0 0 var(--space-3);
  font-size: var(--font-title);
  font-weight: 700;
}

.dialog__message {
  margin: 0 0 var(--space-6);
  color: var(--color-muted);
  overflow-wrap: anywhere;
}

.dialog__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-3);
}

@media (max-width: 767px) {
  .dialog {
    padding: var(--space-4);
  }

  /* 手机底部操作可触达：主次按钮纵向铺满 */
  .dialog__actions {
    flex-direction: column-reverse;
  }

  .dialog__actions > * {
    width: 100%;
  }
}
</style>
