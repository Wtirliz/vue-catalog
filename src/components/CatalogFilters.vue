<script setup lang="ts">
import { ref, watch } from 'vue'
import { useCatalogStore } from '@/stores/catalog'
import { useDebounceFn } from '@/composables/useDebounceFn'
import { hasActiveFilters } from '@/utils/catalog'
import { formatPrice } from '@/utils/format'

const store = useCatalogStore()

// Пошук: локальне значення поля + відкладене оновлення стору, щоб не робити запит на кожну літеру
const search = ref(store.filters.q)
const applySearch = useDebounceFn((value: string) => store.setFilters({ q: value.trim() }), 400)

watch(search, (value) => applySearch(value))
watch(
  () => store.filters.q,
  (value) => {
    if (value !== search.value.trim()) search.value = value
  },
)

function submitSearch() {
  applySearch.cancel()
  store.setFilters({ q: search.value.trim() })
}

// Ціна застосовується після виходу з поля або Enter
function parsePrice(event: Event): number | null {
  const value = (event.target as HTMLInputElement).value
  return value === '' ? null : Math.max(0, Number(value))
}

const ratingOptions = [4.5, 4, 3]
</script>

<template>
  <form class="filters" role="search" @submit.prevent="submitSearch">
    <div class="filters__group">
      <label class="filters__label" for="search">Пошук</label>
      <input id="search" v-model="search" type="search" class="field" placeholder="Наприклад, phone" autocomplete="off" />
    </div>

    <div class="filters__group">
      <label class="filters__label" for="category">Категорія</label>
      <select
        id="category"
        class="field"
        :value="store.filters.category"
        @change="store.setFilters({ category: ($event.target as HTMLSelectElement).value })"
      >
        <option value="">Усі категорії</option>
        <option v-for="category in store.categories" :key="category.slug" :value="category.slug">
          {{ category.name }}
        </option>
      </select>
    </div>

    <fieldset class="filters__group">
      <legend class="filters__label">Ціна, $</legend>
      <div class="filters__range">
        <input
          type="number"
          class="field"
          min="0"
          inputmode="decimal"
          aria-label="Ціна від"
          placeholder="від"
          :value="store.filters.minPrice ?? ''"
          @change="store.setFilters({ minPrice: parsePrice($event) })"
        />
        <span aria-hidden="true">—</span>
        <input
          type="number"
          class="field"
          min="0"
          inputmode="decimal"
          aria-label="Ціна до"
          placeholder="до"
          :value="store.filters.maxPrice ?? ''"
          @change="store.setFilters({ maxPrice: parsePrice($event) })"
        />
      </div>
      <p v-if="store.products.length" class="filters__hint">
        У вибірці: {{ formatPrice(store.priceRange.min) }} – {{ formatPrice(store.priceRange.max) }}
      </p>
    </fieldset>

    <fieldset class="filters__group">
      <legend class="filters__label">Рейтинг</legend>
      <label class="filters__option">
        <input type="radio" name="rating" :checked="store.filters.minRating === 0" @change="store.setFilters({ minRating: 0 })" />
        Будь-який
      </label>
      <label v-for="rating in ratingOptions" :key="rating" class="filters__option">
        <input
          type="radio"
          name="rating"
          :checked="store.filters.minRating === rating"
          @change="store.setFilters({ minRating: rating })"
        />
        від {{ rating }} ★
      </label>
    </fieldset>

    <label class="filters__option filters__group">
      <input
        type="checkbox"
        :checked="store.filters.inStock"
        @change="store.setFilters({ inStock: ($event.target as HTMLInputElement).checked })"
      />
      Тільки в наявності
    </label>

    <button
      v-if="hasActiveFilters(store.filters)"
      type="button"
      class="btn btn--ghost filters__reset"
      @click="store.resetFilters()"
    >
      Скинути фільтри
    </button>
  </form>
</template>

<style scoped lang="scss">
.filters {
  display: flex;
  flex-direction: column;
  gap: 20px;

  &__group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  &__label {
    padding: 0;
    font-size: 0.875rem;
    font-weight: 600;
  }

  &__range {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--color-muted);
  }

  &__hint {
    margin: 0;
    color: var(--color-muted);
    font-size: 0.75rem;
  }

  &__option {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 8px;
    cursor: pointer;

    input {
      width: 18px;
      height: 18px;
      margin: 0;
      accent-color: var(--color-accent);
    }
  }
}
</style>
