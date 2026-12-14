<template>
  <div class="skeleton card" aria-hidden="true">
    <div class="skeleton__block skeleton__image" />
    <div class="skeleton__block" style="width: 40%" />
    <div class="skeleton__block" />
    <div class="skeleton__block" style="width: 60%" />
    <div class="skeleton__block skeleton__button" />
  </div>
</template>

<style scoped lang="scss">
.skeleton {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;

  &__block {
    height: 14px;
    border-radius: 6px;
    background: linear-gradient(90deg, #eef0f3 25%, #e2e6eb 50%, #eef0f3 75%);
    background-size: 200% 100%;
    animation: shimmer 1.2s infinite linear;
  }

  &__image {
    height: auto;
    aspect-ratio: 1;
  }

  &__button {
    height: 40px;
    margin-top: 6px;
  }
}

@keyframes shimmer {
  to {
    background-position: -200% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .skeleton__block {
    animation: none;
  }
}
</style>
