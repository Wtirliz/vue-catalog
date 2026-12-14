import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useCatalogStore } from '@/stores/catalog'
import { products } from './fixtures'

function mockFetch(response: () => Promise<Response>) {
  const fetchMock = vi.fn((_input: RequestInfo | URL, _init?: RequestInit) => response())
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const ok = (body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status: 200 }))

describe('catalog store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('завантажує товари та кешує відповідь', async () => {
    const fetchMock = mockFetch(() => ok({ products, total: 4, skip: 0, limit: 0 }))
    const store = useCatalogStore()

    await store.loadProducts()
    expect(store.products).toHaveLength(4)
    expect(store.loading).toBe(false)

    await store.loadProducts()
    expect(fetchMock).toHaveBeenCalledTimes(1)

    const url = new URL(String(fetchMock.mock.calls[0]?.[0]))
    expect(url.pathname).toBe('/products')
    expect(url.searchParams.get('limit')).toBe('0')
  })

  it('використовує endpoint пошуку, коли задано запит', async () => {
    const fetchMock = mockFetch(() => ok({ products: [], total: 0, skip: 0, limit: 0 }))
    const store = useCatalogStore()
    store.setFilters({ q: 'phone' })
    await store.loadProducts()

    const url = new URL(String(fetchMock.mock.calls[0]?.[0]))
    expect(url.pathname).toBe('/products/search')
    expect(url.searchParams.get('q')).toBe('phone')
  })

  it('показує помилку сервера', async () => {
    mockFetch(() => Promise.resolve(new Response('', { status: 500 })))
    const store = useCatalogStore()
    await store.loadProducts()

    expect(store.error).toBe('Помилка сервера (500)')
    expect(store.products).toEqual([])
    expect(store.loading).toBe(false)
  })

  it('зміна фільтра повертає на першу сторінку', () => {
    const store = useCatalogStore()
    store.setFilters({ page: 3 })
    store.setFilters({ inStock: true })
    expect(store.filters.page).toBe(1)
  })

  it('resetFilters зберігає вибране сортування', () => {
    const store = useCatalogStore()
    store.setFilters({ q: 'x', minRating: 4, sort: 'price-desc' })
    store.resetFilters()
    expect(store.filters).toMatchObject({ q: '', minRating: 0, sort: 'price-desc' })
  })
})
