import type { Product } from '@/types/product'

export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 1,
    title: 'Test product',
    category: 'smartphones',
    price: 100,
    discountPercentage: 0,
    rating: 4,
    stock: 10,
    thumbnail: 'https://example.com/1.jpg',
    ...overrides,
  }
}

export const products: Product[] = [
  makeProduct({ id: 1, title: 'iPhone', category: 'smartphones', price: 900, rating: 4.8, stock: 5 }),
  makeProduct({ id: 2, title: 'Apple', category: 'groceries', price: 2, rating: 3.2, stock: 0 }),
  makeProduct({ id: 3, title: 'Banana', category: 'groceries', price: 1, rating: 4.1, stock: 40 }),
  makeProduct({ id: 4, title: 'Laptop', category: 'laptops', price: 1500, discountPercentage: 10, rating: 4.5, stock: 3 }),
]
