<script setup lang="ts">
const title = '协作工单工作台';
</script>
<template>
  <main data-testid="app-main">
    <h1>{{ title }}</h1>
    <p>当前入口用于确认 Vue 工程已启动。工单页面交互将在后续任务中逐步实现。</p>
    <nav aria-label="练习入口">
      <a href="/" data-testid="static-entry-link">静态练习入口</a>
      <a href="/vue.html" aria-current="page" data-testid="vue-entry-link">Vue 工单入口</a>
      <a href="/api/training/health" data-testid="api-health-link">本地 API 健康检查</a>
    </nav>
  </main>
</template>

<style scoped>
main {
  max-width: 48rem;
  margin: 0 auto;
  padding: 2rem 1rem;
  font-family: system-ui, sans-serif;
}

nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

a {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  padding: 0 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  color: #1d4ed8;
}

a:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: 3px;
}
</style>
