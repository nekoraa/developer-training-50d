<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ status: string }>();

const statusLabels: Record<string, string> = {
  open: '待处理',
  in_progress: '处理中',
  resolved: '已解决',
};

const label = computed(() => statusLabels[props.status] ?? '未知状态');
</script>

<template>
  <span class="status-tag" :class="`status-${status}`">{{ label }}</span>
</template>
