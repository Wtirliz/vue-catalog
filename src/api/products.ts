import { http } from './http'
import type { Category, Product, ProductsResponse } from '@/types/product'

/** Поля, потрібні для картки товару: зменшує розмір відповіді. */
const LIST_FIELDS = 'title,price,discountPercentage,rating,stock,brand,category,thumbnail'

export interface ProductSource {
  q?: string
  category?: string
}

/**
 * Завантажує набір товарів: пошук або категорія або весь каталог.
 * limit=0 повертає всі записи; решта фільтрів, сортування й пагінація робляться на клієнті.
 */
export function fetchProducts({ q, category }: ProductSource, signal?: AbortSignal) {
  const params = { limit: 0, select: LIST_FIELDS }

  if (q) return http<ProductsResponse>('/products/search', { ...params, q }, signal)
  if (category) {
    return http<ProductsResponse>(`/products/category/${encodeURIComponent(category)}`, params, signal)
  }
  return http<ProductsResponse>('/products', params, signal)
}

export function fetchCategories(signal?: AbortSignal) {
  return http<Category[]>('/products/categories', {}, signal)
}

export function fetchProduct(id: number, signal?: AbortSignal) {
  return http<Product>(`/products/${id}`, {}, signal)
}
