<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ rating: number }>()

const percent = computed(() => `${Math.min(Math.max(props.rating / 5, 0), 1) * 100}%`)
</script>

<template>
  <span class="rating" :aria-label="`Рейтинг ${rating.toFixed(1)} з 5`" role="img">
    <span class="rating__stars" :style="{ '--fill': percent }" aria-hidden="true">★★★★★</span>
    <span class="rating__value" aria-hidden="true">{{ rating.toFixed(1) }}</span>
  </span>
</template>

<style scoped lang="scss">
.rating {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.875rem;

  &__stars {
    background: linear-gradient(90deg, var(--color-star) var(--fill), #d5dae1 var(--fill));
    background-clip: text;
    color: transparent;
    letter-spacing: 1px;
  }

  &__value {
    color: var(--color-muted);
  }
}
</style>
