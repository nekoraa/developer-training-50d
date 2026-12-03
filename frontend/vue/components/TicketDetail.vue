<script setup lang="ts">
/**
 * 详情：按工单 id 展示完整内容。
 *
 * 这里只接收「已经按 id 找到的工单对象」，找不到时由父组件传 null，
 * 组件自身不保存选中对象 —— 避免列表重排后详情跟着漂移。
 */
import AppButton from './AppButton.vue';
import StatusTag from './StatusTag.vue';
import type { TicketView } from '../state/types';

defineProps<{
  ticket: TicketView | null;
  statusLabel: string;
}>();

const emit = defineEmits<{ close: [] }>();
</script>

<template>
  <section class="panel" aria-labelledby="detail-heading">
    <div class="panel__head">
      <h2 id="detail-heading" class="panel__title">工单详情</h2>
      <AppButton label="返回列表" variant="secondary" @click="emit('close')" />
    </div>

    <p v-if="!ticket" class="hint" role="status">
      没有找到这张工单，可能已被移除。请返回列表重新选择。
    </p>

    <template v-else>
      <p class="detail__id">{{ ticket.id }}</p>
      <!-- 完整标题：列表里截断的全文在这里读到 -->
      <h3 class="detail__title">{{ ticket.title }}</h3>

      <div class="detail__tags">
        <StatusTag :status="ticket.status" />
        <span class="detail__tag-text">{{ statusLabel }}</span>
      </div>

      <!-- 完整描述：保留换行 -->
      <p class="detail__description">{{ ticket.description }}</p>

      <dl class="detail__meta">
        <div><dt>分类</dt><dd>{{ ticket.category }}</dd></div>
        <div><dt>创建人</dt><dd>{{ ticket.ownerName }}</dd></div>
        <div><dt>处理人</dt><dd>{{ ticket.assigneeName }}</dd></div>
        <div><dt>创建时间</dt><dd>{{ ticket.createdAt.slice(0, 10) }}</dd></div>
        <div><dt>版本</dt><dd>v{{ ticket.version }}</dd></div>
      </dl>
    </template>
  </section>
</template>

<style scoped>
.panel__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
}

.panel__title {
  margin: 0;
  font-size: var(--font-body);
  font-weight: 700;
}

.hint {
  margin: 0;
  padding: var(--space-6) var(--space-4);
  text-align: center;
  background: var(--color-background);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-control);
  color: var(--color-muted);
}

.detail__id {
  margin: 0 0 var(--space-1);
  font-family: "Cascadia Mono", Consolas, monospace;
  color: var(--color-muted);
}

.detail__title {
  margin: 0 0 var(--space-3);
  font-size: var(--font-title);
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: anywhere; /* 连续长字符串不撑破 */
}

.detail__tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
}

.detail__tag-text {
  color: var(--color-muted);
}

.detail__description {
  margin: 0 0 var(--space-6);
  padding: var(--space-4);
  background: var(--color-background);
  border-radius: var(--radius-control);
  white-space: pre-wrap; /* 保留用户输入的换行 */
  overflow-wrap: anywhere;
}

.detail__meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
  margin: 0;
}

.detail__meta > div {
  min-width: 0;
}

.detail__meta dt {
  font-size: var(--font-body);
  color: var(--color-muted);
}

.detail__meta dd {
  margin: 0;
  font-weight: 600;
  overflow-wrap: anywhere;
}

@media (max-width: 767px) {
  .detail__title {
    font-size: var(--font-body);
  }

  .detail__meta {
    grid-template-columns: 1fr;
  }
}
</style>
