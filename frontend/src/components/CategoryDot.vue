<script setup lang="ts">
import { computed } from 'vue'

/**
 * Ícone da categoria sobre um disco na cor dela. Decorativo: o nome da categoria sempre aparece
 * em texto ao lado (a cor nunca é o único indicador).
 */
const props = withDefaults(defineProps<{ color?: string | null; icon?: string | null; size?: 'sm' | 'md' }>(), {
  color: null,
  icon: null,
  size: 'md',
})

const iconClass = computed(() => {
  if (!props.icon) return 'pi pi-tag'
  return props.icon.startsWith('pi ') ? props.icon : `pi ${props.icon}`
})
const style = computed(() => (props.color ? { '--dot-color': props.color } : undefined))
</script>

<template>
  <span class="category-dot" :class="`category-dot--${size}`" :style="style" aria-hidden="true">
    <i :class="iconClass" />
  </span>
</template>

<style scoped>
.category-dot {
  --dot-color: var(--gf-neutral);
  display: grid;
  place-items: center;
  flex: none;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: var(--gf-radius-md);
  background: color-mix(in srgb, var(--dot-color) 16%, transparent);
  color: color-mix(in srgb, var(--dot-color) 80%, var(--gf-text));
  font-size: 0.875rem;
}

.category-dot--sm {
  width: 1.75rem;
  height: 1.75rem;
  font-size: 0.75rem;
}
</style>
