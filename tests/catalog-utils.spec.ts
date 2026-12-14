import { describe, expect, it } from 'vitest'
import {
  applyFilters,
  DEFAULT_FILTERS,
  getPageItems,
  hasActiveFilters,
  paginate,
  parseQuery,
  sortProducts,
  toQuery,
} from '@/utils/catalog'
import { finalPrice, pluralize } from '@/utils/format'
import type { CatalogFilters } from '@/types/product'
import { products } from './fixtures'

const filters = (patch: Partial<CatalogFilters> = {}): CatalogFilters => ({ ...DEFAULT_FILTERS, ...patch })
const ids = (list: { id: number }[]) => list.map((p) => p.id)

describe('applyFilters', () => {
  it('без фільтрів повертає всі товари', () => {
    expect(applyFilters(products, filters())).toHaveLength(4)
  })

  it('фільтрує за категорією, ціною, рейтингом і наявністю', () => {
    expect(ids(applyFilters(products, filters({ category: 'groceries' })))).toEqual([2, 3])
    expect(ids(applyFilters(products, filters({ minPrice: 10, maxPrice: 1000 })))).toEqual([1])
    expect(ids(applyFilters(products, filters({ minRating: 4.5 })))).toEqual([1, 4])
    expect(ids(applyFilters(products, filters({ inStock: true })))).toEqual([1, 3, 4])
  })

  it('ціна враховує знижку', () => {
    // Laptop: 1500 − 10% = 1350
    expect(ids(applyFilters(products, filters({ maxPrice: 1350 })))).toContain(4)
    expect(ids(applyFilters(products, filters({ maxPrice: 1349 })))).not.toContain(4)
  })
})

describe('sortProducts', () => {
  it('сортує і не змінює вихідний масив', () => {
    const original = [...products]
    expect(ids(sortProducts(products, 'price-asc'))).toEqual([3, 2, 1, 4])
    expect(ids(sortProducts(products, 'price-desc'))).toEqual([4, 1, 2, 3])
    expect(ids(sortProducts(products, 'rating-desc'))).toEqual([1, 4, 3, 2])
    expect(ids(sortProducts(products, 'title-asc'))).toEqual([2, 3, 1, 4])
    expect(products).toEqual(original)
  })
})

describe('paginate', () => {
  const items = Array.from({ length: 25 }, (_, i) => i + 1)

  it('ріже на сторінки', () => {
    expect(paginate(items, 1, 10)).toEqual({ items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], page: 1, totalPages: 3 })
    expect(paginate(items, 3, 10).items).toEqual([21, 22, 23, 24, 25])
  })

  it('обмежує номер сторінки допустимим діапазоном', () => {
    expect(paginate(items, 99, 10).page).toBe(3)
    expect(paginate(items, -5, 10).page).toBe(1)
    expect(paginate([], 2, 10)).toEqual({ items: [], page: 1, totalPages: 1 })
  })
})

describe('getPageItems', () => {
  it('показує всі сторінки, якщо їх мало', () => {
    expect(getPageItems(1, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('додає «…» з обох боків', () => {
    expect(getPageItems(10, 20)).toEqual([1, '…', 9, 10, 11, '…', 20])
    expect(getPageItems(1, 20)).toEqual([1, 2, '…', 20])
    expect(getPageItems(20, 20)).toEqual([1, '…', 19, 20])
  })
})

describe('parseQuery / toQuery', () => {
  it('прямий і зворотний перетворювачі узгоджені', () => {
    const f = filters({ q: 'phone', category: 'smartphones', minPrice: 10, maxPrice: 500, minRating: 4, inStock: true, sort: 'price-asc', page: 3 })
    expect(parseQuery(toQuery(f) as Record<string, string>)).toEqual(f)
  })

  it('значення за замовчуванням не потрапляють в URL', () => {
    expect(toQuery(filters())).toEqual({})
  })

  it('ігнорує некоректні параметри', () => {
    expect(parseQuery({ sort: 'hack', page: 'abc', min: '-5', rating: '99' })).toEqual(filters({ minRating: 5 }))
  })
})

describe('helpers', () => {
  it('hasActiveFilters не враховує сортування і сторінку', () => {
    expect(hasActiveFilters(filters({ sort: 'price-desc', page: 4 }))).toBe(false)
    expect(hasActiveFilters(filters({ inStock: true }))).toBe(true)
  })

  it('finalPrice округлює до центів', () => {
    expect(finalPrice({ price: 9.99, discountPercentage: 12.5 })).toBe(8.74)
  })

  it('pluralize підбирає форму слова', () => {
    const forms: [string, string, string] = ['товар', 'товари', 'товарів']
    expect([1, 2, 5, 11, 21, 22, 112].map((n) => pluralize(n, forms))).toEqual([
      'товар',
      'товари',
      'товарів',
      'товарів',
      'товар',
      'товари',
      'товарів',
    ])
  })
})
