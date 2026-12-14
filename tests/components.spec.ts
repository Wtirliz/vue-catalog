import { beforeEach, describe, expect, it } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import AppPagination from '@/components/AppPagination.vue'
import ProductCard from '@/components/ProductCard.vue'
import { useCartStore } from '@/stores/cart'
import { makeProduct } from './fixtures'

describe('AppPagination', () => {
  it('не рендериться для однієї сторінки', () => {
    const wrapper = mount(AppPagination, { props: { page: 1, totalPages: 1 } })
    expect(wrapper.find('nav').exists()).toBe(false)
  })

  it('емітить номер сторінки й позначає поточну', async () => {
    const wrapper = mount(AppPagination, { props: { page: 2, totalPages: 5 } })
    expect(wrapper.get('[aria-current="page"]').text()).toBe('2')

    await wrapper.get('[aria-label="Наступна сторінка"]').trigger('click')
    expect(wrapper.emitted('update:page')).toEqual([[3]])
  })
})

describe('ProductCard', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  const mountCard = (product = makeProduct()) =>
    mount(ProductCard, { props: { product }, global: { stubs: { RouterLink: RouterLinkStub } } })

  it('показує назву і ціну зі знижкою', () => {
    const wrapper = mountCard(makeProduct({ title: 'Phone', price: 200, discountPercentage: 25 }))
    expect(wrapper.text()).toContain('Phone')
    expect(wrapper.text()).toContain('150,00')
    expect(wrapper.text()).toContain('−25%')
  })

  it('додає товар у кошик', async () => {
    const wrapper = mountCard()
    await wrapper.get('button').trigger('click')
    expect(useCartStore().count).toBe(1)
    expect(wrapper.get('button').text()).toBe('У кошику: 1')
  })

  it('блокує кнопку, якщо товару немає', () => {
    const wrapper = mountCard(makeProduct({ stock: 0 }))
    expect(wrapper.get('button').attributes('disabled')).toBeDefined()
    expect(wrapper.text()).toContain('Немає в наявності')
  })
})
