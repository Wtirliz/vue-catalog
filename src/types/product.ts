/** Товар у форматі DummyJSON API. У списку приходить лише частина полів (див. LIST_FIELDS). */
export interface Product {
  id: number
  title: string
  description?: string
  category: string
  price: number
  discountPercentage: number
  rating: number
  stock: number
  brand?: string
  thumbnail: string
  images?: string[]
  warrantyInformation?: string
  shippingInformation?: string
  returnPolicy?: string
}

export interface ProductsResponse {
  products: Product[]
  total: number
  skip: number
  limit: number
}

export interface Category {
  slug: string
  name: string
  url: string
}

export const SORT_OPTIONS = {
  default: 'За замовчуванням',
  'price-asc': 'Спочатку дешевші',
  'price-desc': 'Спочатку дорожчі',
  'rating-desc': 'За рейтингом',
  'title-asc': 'За назвою (А–Я)',
} as const

export type SortOption = keyof typeof SORT_OPTIONS

export interface CatalogFilters {
  q: string
  category: string
  minPrice: number | null
  maxPrice: number | null
  minRating: number
  inStock: boolean
  sort: SortOption
  page: number
}
