<script setup lang="ts">
import { useCartStore } from '@/stores/cart'
import { finalPrice, formatPrice, pluralize } from '@/utils/format'
import StatusMessage from '@/components/StatusMessage.vue'

const cart = useCartStore()

function onQuantityInput(id: number, event: Event) {
  const value = Number((event.target as HTMLInputElement).value)
  if (Number.isFinite(value) && value > 0) cart.setQuantity(id, value)
}
</script>

<template>
  <div class="cart">
    <h1 class="page-title">Кошик</h1>

    <StatusMessage v-if="!cart.items.length" title="Кошик порожній" text="Додайте товари з каталогу — вони збережуться навіть після перезавантаження сторінки.">
      <RouterLink :to="{ name: 'catalog' }" class="btn btn--primary">До каталогу</RouterLink>
    </StatusMessage>

    <div v-else class="cart__layout">
      <ul class="cart__list card">
        <li v-for="{ product, quantity } in cart.items" :key="product.id" class="item">
          <RouterLink :to="{ name: 'product', params: { id: product.id } }" class="item__image">
            <img :src="product.thumbnail" :alt="product.title" width="80" height="80" loading="lazy" />
          </RouterLink>

          <div class="item__info">
            <RouterLink :to="{ name: 'product', params: { id: product.id } }" class="item__title">
              {{ product.title }}
            </RouterLink>
            <span class="item__unit">{{ formatPrice(finalPrice(product)) }} / шт.</span>
          </div>

          <div class="stepper" role="group" :aria-label="`Кількість: ${product.title}`">
            <button type="button" aria-label="Менше" @click="cart.setQuantity(product.id, quantity - 1)">−</button>
            <input
              type="number"
              min="1"
              :max="product.stock"
              :value="quantity"
              aria-label="Кількість"
              @change="onQuantityInput(product.id, $event)"
            />
            <button
              type="button"
              aria-label="Більше"
              :disabled="quantity >= product.stock"
              @click="cart.setQuantity(product.id, quantity + 1)"
            >
              +
            </button>
          </div>

          <strong class="item__sum">{{ formatPrice(finalPrice(product) * quantity) }}</strong>

          <button type="button" class="item__remove" :aria-label="`Видалити ${product.title}`" @click="cart.remove(product.id)">
            ✕
          </button>
        </li>
      </ul>

      <aside class="summary card">
        <h2 class="summary__title">Разом</h2>
        <dl class="summary__rows">
          <dt>{{ cart.count }} {{ pluralize(cart.count, ['товар', 'товари', 'товарів']) }}</dt>
          <dd>{{ formatPrice(cart.subtotal) }}</dd>
          <template v-if="cart.savings > 0.009">
            <dt>Знижка</dt>
            <dd class="summary__savings">−{{ formatPrice(cart.savings) }}</dd>
          </template>
          <dt class="summary__total">До сплати</dt>
          <dd class="summary__total">{{ formatPrice(cart.total) }}</dd>
        </dl>
        <button type="button" class="btn btn--primary summary__checkout" disabled title="Демо-проєкт: оформлення замовлення не реалізоване">
          Оформити замовлення
        </button>
        <button type="button" class="btn btn--link" @click="cart.clear()">Очистити кошик</button>
      </aside>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/tokens' as *;

.cart__layout {
  display: grid;
  gap: 24px;

  @include up(md) {
    grid-template-columns: 1fr 320px;
    align-items: start;
  }
}

.cart__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.item {
  display: grid;
  grid-template-columns: 80px 1fr auto;
  grid-template-areas:
    'image info remove'
    'image stepper sum';
  align-items: center;
  gap: 8px 16px;
  padding: 16px;

  & + & {
    border-top: 1px solid var(--color-border);
  }

  @include up(sm) {
    grid-template-columns: 80px 1fr auto auto auto;
    grid-template-areas: 'image info stepper sum remove';
  }

  &__image {
    grid-area: image;
    overflow: hidden;
    border-radius: var(--radius-sm);
    background: #f1f3f6;

    img {
      width: 80px;
      height: 80px;
      object-fit: contain;
    }
  }

  &__info {
    display: flex;
    flex-direction: column;
    grid-area: info;
    min-width: 0;
  }

  &__title {
    font-weight: 600;
    text-decoration: none;

    &:hover {
      color: var(--color-accent);
    }
  }

  &__unit {
    color: var(--color-muted);
    font-size: 0.875rem;
  }

  &__sum {
    grid-area: sum;
    min-width: 90px;
    text-align: right;
  }

  &__remove {
    grid-area: remove;
    justify-self: end;
    width: 32px;
    height: 32px;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--color-muted);
    cursor: pointer;

    &:hover {
      background: #fff1e8;
      color: var(--color-danger);
    }
  }
}

.stepper {
  display: inline-flex;
  grid-area: stepper;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);

  button {
    width: 34px;
    border: 0;
    background: var(--color-bg);
    cursor: pointer;

    &:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
  }

  input {
    width: 48px;
    height: 34px;
    border: 0;
    text-align: center;
    appearance: textfield;

    &::-webkit-inner-spin-button {
      appearance: none;
    }
  }
}

.summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;

  @include up(md) {
    position: sticky;
    top: calc(var(--header-h) + 16px);
  }

  &__title {
    margin: 0;
    font-size: 1.25rem;
  }

  &__rows {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 8px 0;
    margin: 0;

    dd {
      margin: 0;
      padding-left: 16px;
      text-align: right;
    }
  }

  &__savings {
    color: var(--color-danger);
  }

  &__total {
    padding-top: 8px;
    border-top: 1px solid var(--color-border);
    font-size: 1.125rem;
    font-weight: 700;
  }

  &__checkout {
    width: 100%;
  }
}
</style>
