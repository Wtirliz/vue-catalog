<script setup lang="ts">
import { computed } from 'vue'
import { getPageItems } from '@/utils/catalog'

const props = defineProps<{ page: number; totalPages: number }>()
const emit = defineEmits<{ 'update:page': [page: number] }>()

const items = computed(() => getPageItems(props.page, props.totalPages))

function go(page: number) {
  if (page >= 1 && page <= props.totalPages && page !== props.page) emit('update:page', page)
}
</script>

<template>
  <nav v-if="totalPages > 1" class="pagination" aria-label="Сторінки каталогу">
    <button type="button" class="pagination__btn" :disabled="page === 1" aria-label="Попередня сторінка" @click="go(page - 1)">
      ‹
    </button>

    <template v-for="(item, index) in items" :key="`${item}-${index}`">
      <span v-if="item === '…'" class="pagination__dots">…</span>
      <button
        v-else
        type="button"
        class="pagination__btn"
        :class="{ 'pagination__btn--active': item === page }"
        :aria-current="item === page ? 'page' : undefined"
        @click="go(item)"
      >
        {{ item }}
      </button>
    </template>

    <button
      type="button"
      class="pagination__btn"
      :disabled="page === totalPages"
      aria-label="Наступна сторінка"
      @click="go(page + 1)"
    >
      ›
    </button>
  </nav>
</template>

<style scoped lang="scss">
.pagination {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  margin-top: 32px;

  &__btn {
    min-width: 40px;
    height: 40px;
    padding: 0 10px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    cursor: pointer;

    &:hover:not(:disabled, &--active) {
      border-color: var(--color-accent);
      color: var(--color-accent);
    }

    &:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    &--active {
      border-color: var(--color-accent);
      background: var(--color-accent);
      color: #fff;
      font-weight: 600;
    }
  }

  &__dots {
    display: inline-flex;
    align-items: center;
    padding: 0 4px;
    color: var(--color-muted);
  }
}
</style>
