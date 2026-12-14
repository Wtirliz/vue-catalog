<script setup lang="ts">
import { computed } from 'vue'
import type { Product } from '@/types/product'
import { useCartStore } from '@/stores/cart'
import PriceTag from './PriceTag.vue'
import RatingStars from './RatingStars.vue'

const props = defineProps<{ product: Product; categoryName?: string }>()

const cart = useCartStore()
const inCart = computed(() => cart.quantityOf(props.product.id))
const outOfStock = computed(() => props.product.stock <= 0)
</script>

<template>
  <article class="product card">
    <RouterLink :to="{ name: 'product', params: { id: product.id } }" class="product__link">
      <div class="product__image">
        <img :src="product.thumbnail" :alt="product.title" loading="lazy" width="300" height="300" />
      </div>
      <p class="product__category">{{ categoryName ?? product.category }}</p>
      <h3 class="product__title">{{ product.title }}</h3>
    </RouterLink>

    <RatingStars :rating="product.rating" />
    <PriceTag :price="product.price" :discount="product.discountPercentage" />

    <div class="product__footer">
      <span v-if="outOfStock" class="product__stock product__stock--out">Немає в наявності</span>
      <span v-else-if="product.stock < 10" class="product__stock">Залишилось {{ product.stock }} шт.</span>

      <button
        type="button"
        class="btn btn--primary product__buy"
        :disabled="!cart.canAdd(product)"
        @click="cart.add(product)"
      >
        {{ outOfStock ? 'Закінчився' : inCart ? `У кошику: ${inCart}` : 'У кошик' }}
      </button>
    </div>
  </article>
</template>

<style scoped lang="scss">
.product {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  transition:
    box-shadow 0.2s,
    transform 0.2s;

  &:hover {
    box-shadow: var(--shadow-hover);
    transform: translateY(-2px);
  }

  &__link {
    display: flex;
    flex-direction: column;
    gap: 6px;
    text-decoration: none;

    &:hover .product__title {
      color: var(--color-accent);
    }
  }

  &__image {
    aspect-ratio: 1;
    overflow: hidden;
    border-radius: var(--radius-sm);
    background: #f1f3f6;

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  }

  &__category {
    margin: 4px 0 0;
    color: var(--color-muted);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  &__title {
    display: -webkit-box;
    margin: 0;
    overflow: hidden;
    font-size: 1rem;
    line-height: 1.35;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    min-height: 2.7em;
    transition: color 0.15s;
  }

  &__footer {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: auto;
  }

  &__stock {
    color: var(--color-danger);
    font-size: 0.8125rem;

    &--out {
      color: var(--color-muted);
    }
  }

  &__buy {
    width: 100%;
  }
}
</style>
