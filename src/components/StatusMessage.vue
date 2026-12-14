<script setup lang="ts">
defineProps<{ title: string; text?: string; tone?: 'info' | 'error' }>()
</script>

<template>
  <div class="status card" :class="`status--${tone ?? 'info'}`" :role="tone === 'error' ? 'alert' : 'status'">
    <p class="status__icon" aria-hidden="true">{{ tone === 'error' ? '⚠️' : '🔍' }}</p>
    <h2 class="status__title">{{ title }}</h2>
    <p v-if="text" class="status__text">{{ text }}</p>
    <div class="status__actions"><slot /></div>
  </div>
</template>

<style scoped lang="scss">
.status {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 48px 24px;
  text-align: center;

  &__icon {
    margin: 0;
    font-size: 2.5rem;
  }

  &__title {
    margin: 0;
    font-size: 1.25rem;
  }

  &__text {
    max-width: 420px;
    margin: 0;
    color: var(--color-muted);
  }

  &__actions {
    display: flex;
    gap: 8px;
    margin-top: 8px;
  }

  &--error &__title {
    color: var(--color-danger);
  }
}
</style>
