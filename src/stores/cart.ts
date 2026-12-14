import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { Product } from '@/types/product'
import { finalPrice } from '@/utils/format'

export type CartProduct = Pick<Product, 'id' | 'title' | 'price' | 'discountPercentage' | 'thumbnail' | 'stock'>

export interface CartItem {
  product: CartProduct
  quantity: number
}

export const CART_STORAGE_KEY = 'vue-catalog:cart'

function readStorage(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as CartItem[]) : []
  } catch {
    return []
  }
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>(readStorage())

  const count = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
  const subtotal = computed(() => items.value.reduce((sum, i) => sum + i.product.price * i.quantity, 0))
  const total = computed(() => items.value.reduce((sum, i) => sum + finalPrice(i.product) * i.quantity, 0))
  const savings = computed(() => subtotal.value - total.value)

  const find = (id: number) => items.value.find((item) => item.product.id === id)
  const quantityOf = (id: number) => find(id)?.quantity ?? 0
  const canAdd = (product: CartProduct) => product.stock > quantityOf(product.id)

  function add(product: Product | CartProduct, quantity = 1) {
    const { id, title, price, discountPercentage, thumbnail, stock } = product
    const existing = find(id)
    if (existing) {
      setQuantity(id, existing.quantity + quantity)
    } else if (stock > 0) {
      items.value.push({
        product: { id, title, price, discountPercentage, thumbnail, stock },
        quantity: Math.min(Math.max(1, quantity), stock),
      })
    }
  }

  /** Кількість обмежена залишком на складі; 0 видаляє товар. */
  function setQuantity(id: number, quantity: number) {
    const item = find(id)
    if (!item) return
    if (quantity <= 0) return remove(id)
    item.quantity = Math.min(Math.trunc(quantity), item.product.stock)
  }

  function remove(id: number) {
    items.value = items.value.filter((item) => item.product.id !== id)
  }

  function clear() {
    items.value = []
  }

  watch(
    items,
    (value) => {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(value))
      } catch {
        // Наприклад, приватний режим браузера: кошик просто не збережеться
      }
    },
    { deep: true },
  )

  return { items, count, subtotal, total, savings, quantityOf, canAdd, add, setQuantity, remove, clear }
})
