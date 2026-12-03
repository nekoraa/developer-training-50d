<script setup lang="ts">
/**
 * 列表：只负责渲染与交互，所有状态由父组件传入。
 *
 * 四种非就绪状态各自有独立呈现：加载中、无结果、加载失败、就绪。
 * 行内展示的标题是截断后的 title，完整标题通过 title 属性与详情页提供。
 */
import AppButton from './AppButton.vue';
import StatusTag from './StatusTag.vue';
import type { ListPhase } from '../state/types';

export type ListRow = {
  id: string;
  title: string;
  fullTitle: string;
  statusLabel: string;
  status: string;
  ownerName: string;
  createdAt: string;
};

defineProps<{
  phase: ListPhase;
  rows: ListRow[];
  errorMessage: string;
  totalLabel: string;
}>();

const emit = defineEmits<{ open: [id: string]; retry: [] }>();
</script>

<template>
  <section class="panel" aria-labelledby="list-heading">
    <div class="panel__head">
      <h2 id="list-heading" class="panel__title">工单列表</h2>
      <span class="panel__meta muted">{{ totalLabel }}</span>
    </div>

    <p v-if="phase === 'loading'" class="hint" role="status">正在加载样例工单…</p>

    <div v-else-if="phase === 'error'" class="hint hint--error" role="alert">
      <p>{{ errorMessage || '加载失败。' }}</p>
      <AppButton label="重试" variant="secondary" @click="emit('retry')" />
    </div>

    <p v-else-if="phase === 'empty'" class="hint" role="status">
      没有匹配的工单。可以清空搜索词或把状态切回「全部状态」。
    </p>

    <ul v-else class="list">
      <li v-for="row in rows" :key="row.id" class="list__item">
        <div class="list__body">
          <p class="list__head">
            <span class="list__id">{{ row.id }}</span>
            <StatusTag :status="row.status" />
          </p>
          <h3 class="list__title" :title="row.fullTitle">{{ row.title }}</h3>
          <p class="list__meta muted">{{ row.ownerName }} · {{ row.createdAt.slice(0, 10) }}</p>
        </div>
        <div class="list__side">
          <AppButton
            label="进入详情"
            variant="secondary"
            @click="emit('open', row.id)"
          />
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.panel__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
}

.panel__title {
  margin: 0;
  font-size: var(--font-body);
  font-weight: 700;
}

.panel__meta {
  font-size: var(--font-body);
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

.hint--error {
  color: var(--color-danger);
  border-color: var(--color-danger);
  background: var(--color-surface);
}

.hint--error p {
  margin: 0 0 var(--space-3);
}

.list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.list__item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
}

.list__body {
  flex: 1 1 auto;
  min-width: 0; /* 关键：长标题不撑破行，操作区不被动位移 */
}

.list__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin: 0 0 var(--space-1);
}

.list__id {
  font-family: "Cascadia Mono", Consolas, monospace;
  font-size: var(--font-body);
  color: var(--color-muted);
}

.list__title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
  font-size: var(--font-body);
  font-weight: 600;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.list__meta {
  margin: var(--space-1) 0 0;
  font-size: var(--font-body);
}

.list__side {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
}

@media (max-width: 767px) {
  .list__item {
    flex-direction: column;
  }

  .list__side {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
