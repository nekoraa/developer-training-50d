<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ status: string }>();

const labels: Record<string, string> = {
  open: '待处理',
  in_progress: '处理中',
  resolved: '已解决',
};

const tones: Record<string, string> = {
  open: 'open',
  in_progress: 'progress',
  resolved: 'resolved',
};

const label = computed(() => labels[props.status] ?? '未知状态');
const tone = computed(() => tones[props.status] ?? 'unknown');
</script>

<template>
  <span class="ui-tag" :class="`ui-tag--${tone}`">{{ label }}</span>
</template>
