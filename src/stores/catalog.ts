import { computed, reactive, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchCategories, fetchProducts } from '@/api/products'
import { isAbortError } from '@/api/http'
import type { CatalogFilters, Category, Product } from '@/types/product'
import { applyFilters, DEFAULT_FILTERS, paginate, PER_PAGE, sortProducts } from '@/utils/catalog'
import { finalPrice } from '@/utils/format'

export const useCatalogStore = defineStore('catalog', () => {
  const filters = reactive<CatalogFilters>({ ...DEFAULT_FILTERS })
  const products = ref<Product[]>([])
  const categories = ref<Category[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  /** Кеш відповідей API: повернення до вже переглянутої категорії не робить новий запит. */
  const cache = new Map<string, Product[]>()
  let controller: AbortController | null = null

  const filtered = computed(() => sortProducts(applyFilters(products.value, filters), filters.sort))
  const pageData = computed(() => paginate(filtered.value, filters.page, PER_PAGE))
  const totalFound = computed(() => filtered.value.length)

  const priceRange = computed(() => {
    if (!products.value.length) return { min: 0, max: 0 }
    const prices = products.value.map(finalPrice)
    return { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) }
  })

  const categoryName = (slug: string) => categories.value.find((c) => c.slug === slug)?.name ?? slug

  function sourceKey() {
    const q = filters.q.trim().toLowerCase()
    return q ? `search:${q}` : `category:${filters.category}`
  }

  /** Завантажує товари для поточного пошуку/категорії. Попередній незавершений запит скасовується. */
  async function loadProducts(force = false) {
    const key = sourceKey()
    controller?.abort()

    const cached = cache.get(key)
    if (cached && !force) {
      products.value = cached
      loading.value = false
      error.value = null
      return
    }

    const current = new AbortController()
    controller = current
    loading.value = true
    error.value = null

    try {
      const data = await fetchProducts({ q: filters.q.trim(), category: filters.category }, current.signal)
      cache.set(key, data.products)
      products.value = data.products
    } catch (e) {
      if (isAbortError(e)) return
      products.value = []
      error.value = e instanceof Error ? e.message : 'Невідома помилка'
    } finally {
      if (controller === current) loading.value = false
    }
  }

  async function loadCategories() {
    if (categories.value.length) return
    try {
      categories.value = await fetchCategories()
    } catch {
      // Без списку категорій каталог працює, тож помилку тут не показуємо
    }
  }

  /** Оновлює фільтри. Будь-яка зміна, крім сторінки, повертає на першу сторінку. */
  function setFilters(patch: Partial<CatalogFilters>) {
    Object.assign(filters, patch)
    if (!('page' in patch)) filters.page = 1
  }

  function resetFilters() {
    Object.assign(filters, { ...DEFAULT_FILTERS, sort: filters.sort })
  }

  return {
    filters,
    products,
    categories,
    loading,
    error,
    filtered,
    pageData,
    totalFound,
    priceRange,
    categoryName,
    loadProducts,
    loadCategories,
    setFilters,
    resetFilters,
  }
})
