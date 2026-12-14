<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useCatalogStore } from '@/stores/catalog'
import { useCatalogQuery } from '@/composables/useCatalogQuery'
import { SORT_OPTIONS, type SortOption } from '@/types/product'
import { pluralize } from '@/utils/format'
import CatalogFilters from '@/components/CatalogFilters.vue'
import ProductCard from '@/components/ProductCard.vue'
import ProductCardSkeleton from '@/components/ProductCardSkeleton.vue'
import AppPagination from '@/components/AppPagination.vue'
import StatusMessage from '@/components/StatusMessage.vue'

const store = useCatalogStore()
useCatalogQuery()
onMounted(() => store.loadCategories())

const filtersOpen = ref(false)

const heading = computed(() => {
  if (store.filters.q) return `Результати пошуку «${store.filters.q}»`
  if (store.filters.category) return store.categoryName(store.filters.category)
  return 'Усі товари'
})

const foundText = computed(() => {
  const n = store.totalFound
  return `${n} ${pluralize(n, ['товар', 'товари', 'товарів'])}`
})
</script>

<template>
  <div class="catalog">
    <div class="catalog__head">
      <h1 class="page-title">{{ heading }}</h1>
      <p class="catalog__found" aria-live="polite">{{ store.loading ? 'Завантаження…' : `Знайдено ${foundText}` }}</p>
    </div>

    <button
      type="button"
      class="btn btn--ghost catalog__toggle"
      aria-controls="catalog-filters"
      :aria-expanded="filtersOpen"
      @click="filtersOpen = !filtersOpen"
    >
      {{ filtersOpen ? 'Сховати фільтри' : 'Показати фільтри' }}
    </button>

    <div class="catalog__layout">
      <aside id="catalog-filters" class="catalog__sidebar card" :class="{ 'catalog__sidebar--open': filtersOpen }">
        <CatalogFilters />
      </aside>

      <section class="catalog__content" :aria-busy="store.loading">
        <div class="toolbar">
          <label class="toolbar__sort">
            <span>Сортування:</span>
            <select
              class="field"
              :value="store.filters.sort"
              @change="store.setFilters({ sort: ($event.target as HTMLSelectElement).value as SortOption })"
            >
              <option v-for="(label, value) in SORT_OPTIONS" :key="value" :value="value">{{ label }}</option>
            </select>
          </label>
        </div>

        <div v-if="store.loading" class="grid">
          <ProductCardSkeleton v-for="n in 8" :key="n" />
        </div>

        <StatusMessage v-else-if="store.error" tone="error" title="Не вдалося завантажити товари" :text="store.error">
          <button type="button" class="btn btn--primary" @click="store.loadProducts(true)">Спробувати ще раз</button>
        </StatusMessage>

        <StatusMessage
          v-else-if="!store.totalFound"
          title="Нічого не знайдено"
          text="Спробуйте змінити пошуковий запит або послабити фільтри."
        >
          <button type="button" class="btn btn--ghost" @click="store.resetFilters()">Скинути фільтри</button>
        </StatusMessage>

        <template v-else>
          <div class="grid">
            <ProductCard
              v-for="product in store.pageData.items"
              :key="product.id"
              :product="product"
              :category-name="store.categoryName(product.category)"
            />
          </div>
          <AppPagination
            :page="store.pageData.page"
            :total-pages="store.pageData.totalPages"
            @update:page="store.setFilters({ page: $event })"
          />
        </template>
      </section>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/tokens' as *;

.catalog {
  &__head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0 16px;
  }

  &__found {
    margin: 0 0 16px;
    color: var(--color-muted);
  }

  &__layout {
    display: grid;
    gap: 24px;

    @include up(md) {
      grid-template-columns: 260px 1fr;
      align-items: start;
    }
  }

  &__sidebar {
    padding: 20px;

    @include up(md) {
      position: sticky;
      top: calc(var(--header-h) + 16px);
    }

    @include down(md) {
      display: none;

      &--open {
        display: block;
      }
    }
  }

  &__toggle {
    width: 100%;
    margin-bottom: 16px;

    @include up(md) {
      display: none;
    }
  }

  &__content {
    min-width: 0;
  }
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;

  &__sort {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
    color: var(--color-muted);
    font-size: 0.875rem;

    .field {
      width: auto;
      color: var(--color-text);
    }
  }
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;

  @include down(sm) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
}
</style>
