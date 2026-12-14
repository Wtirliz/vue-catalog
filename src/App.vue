<script setup lang="ts">
import AppHeader from '@/components/AppHeader.vue'
</script>

<template>
  <AppHeader />
  <main class="container main">
    <RouterView />
  </main>
  <footer class="footer">
    <div class="container">
      Pet-проєкт на Vue 3 · Pinia · TypeScript. Дані:
      <a href="https://dummyjson.com/docs/products" target="_blank" rel="noopener">DummyJSON API</a>
    </div>
  </footer>
</template>

<style scoped lang="scss">
.main {
  min-height: calc(100vh - var(--header-h) - 64px);
  padding-bottom: 48px;
}

.footer {
  padding: 20px 0;
  border-top: 1px solid var(--color-border);
  color: var(--color-muted);
  font-size: 0.875rem;
}
</style>
