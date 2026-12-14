import { createRouter, createWebHistory } from 'vue-router'
import CatalogPage from '@/pages/CatalogPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'catalog', component: CatalogPage, meta: { title: 'Каталог' } },
    {
      path: '/product/:id(\\d+)',
      name: 'product',
      component: () => import('@/pages/ProductPage.vue'),
      props: (route) => ({ id: Number(route.params.id) }),
      meta: { title: 'Товар' },
    },
    { path: '/cart', name: 'cart', component: () => import('@/pages/CartPage.vue'), meta: { title: 'Кошик' } },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/pages/NotFoundPage.vue'),
      meta: { title: 'Сторінку не знайдено' },
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    // Фільтри без зміни сторінки не повинні прокручувати вгору
    if (to.name === from.name && to.query.page === from.query.page) return false
    return { top: 0 }
  },
})

router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : ''
  document.title = title ? `${title} · Vue Catalog` : 'Vue Catalog'
})

export default router
