<script setup lang="ts">
import StatusTag from './StatusTag.vue';

defineProps<{
  id: string;
  title: string;
  fullTitle?: string;
  status: string;
  assignee: string;
  updatedAt: string;
}>();

defineEmits<{ open: [] }>();
</script>

<template>
  <article class="ticket-row">
    <div class="ticket-row__text">
      <small class="ticket-row__id">{{ id }}</small>
      <button
        type="button"
        class="ticket-row__title"
        :title="fullTitle ?? title"
        :aria-label="`查看工单 ${fullTitle ?? title}`"
        @click="$emit('open')"
      >
        {{ title }}
      </button>
    </div>
    <StatusTag :status="status" />
    <span class="ticket-row__assignee">{{ assignee }}</span>
    <span class="ticket-row__time">{{ updatedAt }}</span>
    <button
      type="button"
      class="ui-button ui-button--quiet ticket-row__open"
      tabindex="-1"
      aria-hidden="true"
      :aria-label="`查看 ${id} 详情`"
      @click="$emit('open')"
    >
      查看<span aria-hidden="true">›</span>
    </button>
  </article>
</template>
