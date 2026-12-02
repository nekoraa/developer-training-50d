<script setup lang="ts">
/**
 * Q03 阶段：Vue 入口挂载控件示例页，用于在 320 / 390 / 768 / 1440 四个宽度下
 * 检查共用控件的尺寸、间距、焦点、错误与长文本表现。
 *
 * 本文件只做挂载，不承载业务逻辑。Q01 的入口导航已由本页取代：
 * Q04 会在这一层替换成正式的工单列表、新建与详情。
 */
import ComponentGallery from './components/ComponentGallery.vue';
</script>

<template>
  <ComponentGallery />
</template>
