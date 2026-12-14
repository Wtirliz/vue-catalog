<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { fetchProduct } from '@/api/products'
import { isAbortError } from '@/api/http'
import type { Product } from '@/types/product'
import { useCartStore } from '@/stores/cart'
import { useCatalogStore } from '@/stores/catalog'
import { toQuery } from '@/utils/catalog'
import PriceTag from '@/components/PriceTag.vue'
import RatingStars from '@/components/RatingStars.vue'
import StatusMessage from '@/components/StatusMessage.vue'

const props = defineProps<{ id: number }>()

const cart = useCartStore()
const catalog = useCatalogStore()

const product = ref<Product | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const activeImage = ref('')
const quantity = ref(1)

let controller: AbortController | null = null

async function load(id: number) {
  controller?.abort()
  const current = new AbortController()
  controller = current
  loading.value = true
  error.value = null

  try {
    product.value = await fetchProduct(id, current.signal)
    activeImage.value = product.value.images?.[0] ?? product.value.thumbnail
    quantity.value = 1
    document.title = `${product.value.title} · Vue Catalog`
  } catch (e) {
    if (isAbortError(e)) return
    product.value = null
    error.value = e instanceof Error ? e.message : 'Невідома помилка'
  } finally {
    if (controller === current) loading.value = false
  }
}

watch(() => props.id, load, { immediate: true })
void catalog.loadCategories()
onBeforeUnmount(() => controller?.abort())

// Повернення в каталог з тими самими фільтрами
const backLink = computed(() => ({ name: 'catalog', query: toQuery(catalog.filters) }))

const inCart = computed(() => (product.value ? cart.quantityOf(product.value.id) : 0))
const maxQuantity = computed(() => (product.value ? product.value.stock - inCart.value : 0))

function addToCart() {
  if (!product.value || maxQuantity.value <= 0) return
  cart.add(product.value, Math.min(quantity.value, maxQuantity.value))
  quantity.value = 1
}

const details = computed(() =>
  product.value
    ? [
        ['Бренд', product.value.brand],
        ['Категорія', catalog.categoryName(product.value.category)],
        ['Гарантія', product.value.warrantyInformation],
        ['Доставка', product.value.shippingInformation],
        ['Повернення', product.value.returnPolicy],
      ].filter((row): row is [string, string] => Boolean(row[1]))
    : [],
)
</script>

<template>
  <div class="product-page">
    <RouterLink :to="backLink" class="btn btn--link back">← До каталогу</RouterLink>

    <div v-if="loading" class="product-page__loading" role="status">Завантаження товару…</div>

    <StatusMessage v-else-if="error || !product" tone="error" title="Товар недоступний" :text="error ?? undefined">
      <button type="button" class="btn btn--primary" @click="load(id)">Спробувати ще раз</button>
      <RouterLink :to="{ name: 'catalog' }" class="btn btn--ghost">До каталогу</RouterLink>
    </StatusMessage>

    <article v-else class="product-page__grid">
      <section class="gallery" aria-label="Фото товару">
        <div class="gallery__main card">
          <img :src="activeImage" :alt="product.title" width="600" height="600" />
        </div>
        <div v-if="product.images && product.images.length > 1" class="gallery__thumbs">
          <button
            v-for="(image, index) in product.images"
            :key="image"
            type="button"
            class="gallery__thumb"
            :class="{ 'gallery__thumb--active': image === activeImage }"
            :aria-label="`Фото ${index + 1}`"
            :aria-pressed="image === activeImage"
            @click="activeImage = image"
          >
            <img :src="image" alt="" loading="lazy" width="80" height="80" />
          </button>
        </div>
      </section>

      <section class="info">
        <h1 class="page-title info__title">{{ product.title }}</h1>
        <RatingStars :rating="product.rating" />

        <PriceTag :price="product.price" :discount="product.discountPercentage" size="lg" />

        <p class="info__stock" :class="{ 'info__stock--out': product.stock <= 0 }">
          {{ product.stock > 0 ? `В наявності: ${product.stock} шт.` : 'Немає в наявності' }}
        </p>

        <div v-if="maxQuantity > 0" class="buy">
          <label class="visually-hidden" for="qty">Кількість</label>
          <input id="qty" v-model.number="quantity" class="field buy__qty" type="number" min="1" :max="maxQuantity" />
          <button type="button" class="btn btn--primary" @click="addToCart">Додати в кошик</button>
        </div>
        <p v-if="inCart" class="info__in-cart">
          У кошику: {{ inCart }} шт. · <RouterLink :to="{ name: 'cart' }">Перейти до кошика</RouterLink>
        </p>

        <p v-if="product.description" class="info__description">{{ product.description }}</p>

        <dl v-if="details.length" class="specs">
          <template v-for="[label, value] in details" :key="label">
            <dt>{{ label }}</dt>
            <dd>{{ value }}</dd>
          </template>
        </dl>
      </section>
    </article>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/tokens' as *;

.back {
  margin-top: 20px;
}

.product-page {
  &__loading {
    padding: 64px 0;
    color: var(--color-muted);
    text-align: center;
  }

  &__grid {
    display: grid;
    gap: 32px;
    margin-top: 16px;

    @include up(md) {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }
  }
}

.gallery {
  &__main {
    aspect-ratio: 1;
    overflow: hidden;

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  }

  &__thumbs {
    display: flex;
    gap: 8px;
    margin-top: 12px;
    overflow-x: auto;
  }

  &__thumb {
    flex: 0 0 72px;
    height: 72px;
    padding: 4px;
    border: 2px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    cursor: pointer;

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    &--active {
      border-color: var(--color-accent);
    }
  }
}

.info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;

  &__title {
    margin: 0;
  }

  &__stock {
    margin: 0;
    color: var(--color-accent);
    font-weight: 500;

    &--out {
      color: var(--color-muted);
    }
  }

  &__in-cart {
    margin: 0;
    color: var(--color-muted);

    a {
      color: var(--color-accent);
    }
  }

  &__description {
    margin: 8px 0 0;
    line-height: 1.7;
  }
}

.buy {
  display: flex;
  gap: 8px;

  &__qty {
    width: 88px;
  }
}

.specs {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 8px 24px;
  width: 100%;
  margin: 8px 0 0;
  padding-top: 16px;
  border-top: 1px solid var(--color-border);

  dt {
    color: var(--color-muted);
  }

  dd {
    margin: 0;
  }
}
</style>
