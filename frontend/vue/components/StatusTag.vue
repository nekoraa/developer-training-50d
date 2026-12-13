<script setup lang="ts">
/**
 * 状态标签：三态固定文案，颜色只是辅助手段，文字本身已能区分。
 */
import { computed } from 'vue';

const props = defineProps<{ status: string }>();

const MAP: Record<string, { label: string; tone: string }> = {
  open: { label: '待处理', tone: 'open' },
  in_progress: { label: '处理中', tone: 'progress' },
  resolved: { label: '已解决', tone: 'resolved' },
};

const view = computed(
  () => MAP[props.status] ?? { label: '未知状态', tone: 'unknown' },
);
</script>

<template>
  <span class="tag" :class="`tag--${view.tone}`">{{ view.label }}</span>
</template>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 0 var(--space-2);
  min-height: 28px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  font-size: var(--font-body);
  line-height: 1.2;
  white-space: nowrap;
}

/* 用形状 + 文字区分，不只依赖颜色 */
.tag::before {
  content: "";
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  flex: 0 0 auto;
}

.tag--open {
  color: var(--color-muted);
  background: var(--color-background);
}

.tag--progress {
  color: var(--color-primary);
  background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface));
  border-color: color-mix(in srgb, var(--color-primary) 35%, var(--color-surface));
}

.tag--resolved {
  color: var(--color-text);
  background: var(--color-surface);
}

.tag--resolved::before {
  border-radius: 2px; /* 已解决用方块，与圆形区分 */
}

.tag--unknown {
  color: var(--color-danger);
  background: var(--color-surface);
  border-color: var(--color-danger);
}
</style>
