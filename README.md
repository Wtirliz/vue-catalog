# Vue Catalog

Каталог товарів інтернет-магазину на **Vue 3 + Pinia + TypeScript**. Дані приходять із REST API [DummyJSON](https://dummyjson.com/docs/products).

Pet-проєкт, щоб показати роботу з Composition API, типізованим API-шаром, станом у Pinia та синхронізацією фільтрів з URL.

## Можливості

- **Каталог** із пошуком, категоріями, ціною «від–до», мінімальним рейтингом і фільтром «тільки в наявності»
- **Сортування** за ціною, рейтингом і назвою; **пагінація** з «…»
- **Фільтри в URL** (`?q=phone&category=smartphones&sort=price-asc&page=2`): посиланням можна поділитися, кнопка «Назад» працює
- **Сторінка товару**: галерея, знижка, характеристики, вибір кількості
- **Кошик** у Pinia: ліміт за залишком на складі, сума зі знижкою, збереження в `localStorage`
- Стани **завантаження (skeleton)**, **помилки з повтором** і **порожнього результату**
- Адаптивна верстка (SCSS, CSS Grid), базова доступність: `aria-*`, фокус, `prefers-reduced-motion`

## Технічні рішення

| Що | Як |
|---|---|
| Стан | Pinia setup stores: `catalog` (товари, фільтри, похідні дані) і `cart` |
| API | Тонка обгортка над `fetch` з типами відповідей, `ApiError` і `AbortController`: застарілий запит скасовується, коли користувач швидко змінює фільтри |
| Кеш | Відповіді API кешуються за ключем «пошук/категорія»: повернення до категорії не робить новий запит |
| Пошук | Debounce 400 мс; Enter застосовує одразу |
| Фільтрація | Пошук і категорія йдуть на сервер, решта фільтрів, сортування та пагінація — на клієнті через `computed`. DummyJSON не вміє фільтрувати за ціною й рейтингом, тому такий гібрид |
| Роутинг | Vue Router, lazy-loading сторінок товару, кошика й 404 |
| Тести | Vitest + Vue Test Utils: утиліти, обидва стори (з мокнутим `fetch`), компоненти |
| CI | GitHub Actions: type-check → тести → збірка → деплой на GitHub Pages |

## Структура

```
src/
├── api/            # http-клієнт і запити до /products
├── components/     # ProductCard, CatalogFilters, AppPagination, PriceTag…
├── composables/    # useCatalogQuery (URL ↔ стор), useDebounceFn
├── pages/          # CatalogPage, ProductPage, CartPage, NotFoundPage
├── router/
├── stores/         # catalog.ts, cart.ts
├── styles/         # глобальні стилі та SCSS-міксини
├── types/
└── utils/          # чисті функції: фільтрація, сортування, пагінація, форматування
tests/              # Vitest
```

## Запуск

Потрібен Node.js 20.19+ або 22.12+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run test       # тести в режимі watch
npm run build      # type-check + production-збірка в dist/
```

Адресу API можна змінити у `.env` (див. `.env.example`).

## Деплой на GitHub Pages

1. Перенесіть воркфлоу на місце: `deploy/github-pages.yml` → `.github/workflows/deploy.yml`.
2. Створіть репозиторій `vue-catalog` на GitHub і запуште гілку `main`.
3. **Settings → Pages → Source: GitHub Actions**.
4. Після push воркфлоу зібере сайт: `https://<username>.github.io/vue-catalog/`.
