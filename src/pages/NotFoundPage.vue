<script setup lang="ts">
import StatusMessage from '@/components/StatusMessage.vue'
</script>

<template>
  <div class="not-found">
    <StatusMessage title="Сторінку не знайдено" text="Можливо, посилання застаріло або в адресі помилка.">
      <RouterLink :to="{ name: 'catalog' }" class="btn btn--primary">До каталогу</RouterLink>
    </StatusMessage>
  </div>
</template>

<style scoped>
.not-found {
  margin-top: 48px;
}
</style>
