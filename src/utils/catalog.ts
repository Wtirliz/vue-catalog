import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import { SORT_OPTIONS, type CatalogFilters, type Product, type SortOption } from '@/types/product'
import { finalPrice } from './format'

export const PER_PAGE = 12

export const DEFAULT_FILTERS: Readonly<CatalogFilters> = Object.freeze({
  q: '',
  category: '',
  minPrice: null,
  maxPrice: null,
  minRating: 0,
  inStock: false,
  sort: 'default',
  page: 1,
})

/** Фільтри, які застосовуються на клієнті до вже завантаженого набору товарів. */
export function applyFilters(products: readonly Product[], filters: CatalogFilters): Product[] {
  const { category, minPrice, maxPrice, minRating, inStock } = filters

  return products.filter((product) => {
    const price = finalPrice(product)
    if (category && product.category !== category) return false
    if (minPrice !== null && price < minPrice) return false
    if (maxPrice !== null && price > maxPrice) return false
    if (minRating > 0 && product.rating < minRating) return false
    if (inStock && product.stock <= 0) return false
    return true
  })
}

const comparators: Record<Exclude<SortOption, 'default'>, (a: Product, b: Product) => number> = {
  'price-asc': (a, b) => finalPrice(a) - finalPrice(b),
  'price-desc': (a, b) => finalPrice(b) - finalPrice(a),
  'rating-desc': (a, b) => b.rating - a.rating,
  'title-asc': (a, b) => a.title.localeCompare(b.title, 'uk'),
}

export function sortProducts(products: readonly Product[], sort: SortOption): Product[] {
  if (sort === 'default') return [...products]
  return [...products].sort(comparators[sort])
}

export interface Page<T> {
  items: T[]
  page: number
  totalPages: number
}

export function paginate<T>(items: readonly T[], page: number, perPage = PER_PAGE): Page<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage))
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), totalPages)
  const start = (current - 1) * perPage
  return { items: items.slice(start, start + perPage), page: current, totalPages }
}

/** Номери сторінок для пагінації з «…»: 1 … 4 5 6 … 20 */
export function getPageItems(page: number, totalPages: number, siblings = 1): Array<number | '…'> {
  const totalShown = siblings * 2 + 5
  if (totalPages <= totalShown) return Array.from({ length: totalPages }, (_, i) => i + 1)

  const left = Math.max(page - siblings, 2)
  const right = Math.min(page + siblings, totalPages - 1)
  const items: Array<number | '…'> = [1]

  if (left > 2) items.push('…')
  for (let i = left; i <= right; i++) items.push(i)
  if (right < totalPages - 1) items.push('…')
  items.push(totalPages)
  return items
}

function first(value: LocationQuery[string]): string {
  const raw = Array.isArray(value) ? value[0] : value
  return typeof raw === 'string' ? raw : ''
}

function toNumber(value: string): number | null {
  if (value.trim() === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
}

/** URL → фільтри. Некоректні значення замінюються значеннями за замовчуванням. */
export function parseQuery(query: LocationQuery): CatalogFilters {
  const sort = first(query.sort)
  const rating = toNumber(first(query.rating)) ?? 0
  const page = toNumber(first(query.page)) ?? 1

  return {
    q: first(query.q).trim(),
    category: first(query.category),
    minPrice: toNumber(first(query.min)),
    maxPrice: toNumber(first(query.max)),
    minRating: Math.min(rating, 5),
    inStock: first(query.stock) === '1',
    sort: sort in SORT_OPTIONS ? (sort as SortOption) : 'default',
    page: Math.max(1, Math.trunc(page)),
  }
}

/** Фільтри → URL. Значення за замовчуванням не потрапляють в адресу. */
export function toQuery(filters: CatalogFilters): LocationQueryRaw {
  const query: Record<string, string> = {}
  if (filters.q) query.q = filters.q
  if (filters.category) query.category = filters.category
  if (filters.minPrice !== null) query.min = String(filters.minPrice)
  if (filters.maxPrice !== null) query.max = String(filters.maxPrice)
  if (filters.minRating > 0) query.rating = String(filters.minRating)
  if (filters.inStock) query.stock = '1'
  if (filters.sort !== 'default') query.sort = filters.sort
  if (filters.page > 1) query.page = String(filters.page)
  return query
}

export function hasActiveFilters(filters: CatalogFilters): boolean {
  return Boolean(
    filters.q ||
      filters.category ||
      filters.minPrice !== null ||
      filters.maxPrice !== null ||
      filters.minRating > 0 ||
      filters.inStock,
  )
}
