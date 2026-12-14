import { beforeEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { CART_STORAGE_KEY, useCartStore } from '@/stores/cart'
import { makeProduct } from './fixtures'

describe('cart store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('додає товар і збільшує кількість при повторному додаванні', () => {
    const cart = useCartStore()
    const product = makeProduct()
    cart.add(product)
    cart.add(product, 2)
    expect(cart.items).toHaveLength(1)
    expect(cart.count).toBe(3)
  })

  it('не дає додати більше, ніж є на складі', () => {
    const cart = useCartStore()
    const product = makeProduct({ stock: 2 })
    cart.add(product, 5)
    expect(cart.quantityOf(product.id)).toBe(2)
    expect(cart.canAdd(product)).toBe(false)
  })

  it('не додає товар, якого немає в наявності', () => {
    const cart = useCartStore()
    cart.add(makeProduct({ stock: 0 }))
    expect(cart.items).toHaveLength(0)
  })

  it('рахує суму зі знижкою та економію', () => {
    const cart = useCartStore()
    cart.add(makeProduct({ id: 1, price: 100, discountPercentage: 20 }), 2)
    cart.add(makeProduct({ id: 2, price: 50 }))
    expect(cart.subtotal).toBe(250)
    expect(cart.total).toBe(210)
    expect(cart.savings).toBe(40)
  })

  it('кількість 0 видаляє товар', () => {
    const cart = useCartStore()
    cart.add(makeProduct())
    cart.setQuantity(1, 0)
    expect(cart.items).toHaveLength(0)
  })

  it('зберігає кошик у localStorage і відновлює його', async () => {
    const cart = useCartStore()
    cart.add(makeProduct({ id: 7 }), 3)
    await nextTick()
    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '[]')).toHaveLength(1)

    setActivePinia(createPinia())
    expect(useCartStore().quantityOf(7)).toBe(3)
  })
})
