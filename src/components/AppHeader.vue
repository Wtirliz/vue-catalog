<script setup lang="ts">
import { useCartStore } from '@/stores/cart'

const cart = useCartStore()
</script>

<template>
  <header class="header">
    <div class="container header__inner">
      <RouterLink :to="{ name: 'catalog' }" class="logo">
        <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#0f766e" />
          <path d="M9 11h14l-1.5 11a2 2 0 0 1-2 1.7h-7a2 2 0 0 1-2-1.7z" fill="#fff" />
          <path d="M12.5 11V9.5a3.5 3.5 0 0 1 7 0V11" fill="none" stroke="#fff" stroke-width="2" />
        </svg>
        <span>Vue Catalog</span>
      </RouterLink>

      <nav class="nav" aria-label="Основна навігація">
        <RouterLink :to="{ name: 'catalog' }" class="nav__link">Каталог</RouterLink>
        <RouterLink :to="{ name: 'cart' }" class="nav__link nav__cart">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M6 7h12l-1.2 10.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8zM9 7V6a3 3 0 0 1 6 0v1"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
          Кошик
          <span v-if="cart.count" class="badge" :aria-label="`${cart.count} товарів у кошику`">
            {{ cart.count }}
          </span>
        </RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped lang="scss">
.header {
  position: sticky;
  top: 0;
  z-index: 20;
  height: var(--header-h);
  background: rgb(255 255 255 / 92%);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--color-border);

  &__inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 100%;
  }
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 1.125rem;
  text-decoration: none;
}

.nav {
  display: flex;
  gap: 8px;

  &__link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    border-radius: var(--radius-sm);
    font-weight: 500;
    text-decoration: none;

    &:hover,
    &.router-link-exact-active {
      background: var(--color-accent-soft);
      color: var(--color-accent);
    }
  }
}

.badge {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 10px;
  background: var(--color-accent);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 20px;
  text-align: center;
}
</style>
