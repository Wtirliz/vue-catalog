<script setup lang="ts">
import { computed } from 'vue'
import { finalPrice, formatPrice } from '@/utils/format'

const props = withDefaults(defineProps<{ price: number; discount?: number; size?: 'md' | 'lg' }>(), {
  discount: 0,
  size: 'md',
})

const current = computed(() => finalPrice({ price: props.price, discountPercentage: props.discount }))
const hasDiscount = computed(() => props.discount >= 1)
</script>

<template>
  <div class="price" :class="`price--${size}`">
    <span class="price__current" :class="{ 'price__current--sale': hasDiscount }">{{ formatPrice(current) }}</span>
    <template v-if="hasDiscount">
      <s class="price__old" aria-label="Стара ціна">{{ formatPrice(price) }}</s>
      <span class="price__badge">−{{ Math.round(discount) }}%</span>
    </template>
  </div>
</template>

<style scoped lang="scss">
.price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 8px;

  &__current {
    font-size: 1.125rem;
    font-weight: 700;

    &--sale {
      color: var(--color-danger);
    }
  }

  &__old {
    color: var(--color-muted);
    font-size: 0.875rem;
  }

  &__badge {
    padding: 1px 6px;
    border-radius: 6px;
    background: #fff1e8;
    color: var(--color-danger);
    font-size: 0.75rem;
    font-weight: 700;
  }

  &--lg &__current {
    font-size: 1.75rem;
  }
}
</style>
