import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCatalogStore } from '@/stores/catalog'
import { parseQuery, toQuery } from '@/utils/catalog'

const sameQuery = (a: object, b: object) => JSON.stringify(a) === JSON.stringify(b)

/**
 * Двостороння синхронізація фільтрів з адресою сторінки:
 * посиланням на відфільтрований каталог можна поділитися, а кнопка «Назад» працює.
 */
export function useCatalogQuery() {
  const route = useRoute()
  const router = useRouter()
  const store = useCatalogStore()

  // URL → стор (перше відкриття, «Назад/Вперед»)
  watch(
    () => route.query,
    (query) => {
      const fromUrl = parseQuery(query)
      if (!sameQuery(toQuery(fromUrl), toQuery(store.filters))) {
        Object.assign(store.filters, fromUrl)
      }
    },
    { immediate: true },
  )

  // стор → URL. Зміна сторінки створює запис в історії, інші фільтри — ні.
  watch(
    () => toQuery(store.filters),
    (query, oldQuery) => {
      if (sameQuery(query, toQuery(parseQuery(route.query)))) return
      const onlyPageChanged = sameQuery({ ...query, page: undefined }, { ...oldQuery, page: undefined })
      void (onlyPageChanged ? router.push({ query }) : router.replace({ query }))
    },
  )

  // Новий запит до API лише коли змінюється джерело даних (пошук або категорія)
  watch(
    () => [store.filters.q, store.filters.category],
    ([q], previous) => {
      // Під час пошуку категорія фільтрується на клієнті — повторний запит не потрібен
      if (q && q === previous?.[0]) return
      void store.loadProducts()
    },
    { immediate: true },
  )
}
