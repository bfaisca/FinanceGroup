<script setup lang="ts">
/** Marca: monograma "gf" em ouro + nome. `inverse` para fundos escuros (trilho de navegação). */
withDefaults(defineProps<{ compact?: boolean; inverse?: boolean }>(), { compact: false, inverse: false })
</script>

<template>
  <span class="brand" :class="{ 'brand--inverse': inverse }">
    <span class="brand__mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" width="32" height="32" focusable="false">
        <rect width="32" height="32" rx="9" class="brand__tile" />
        <circle cx="12.5" cy="16" r="6" class="brand__coin" />
        <circle cx="19.5" cy="16" r="6" class="brand__coin brand__coin--back" />
      </svg>
    </span>
    <span class="brand__name" :class="{ 'sr-only': compact }">GroupFinance</span>
  </span>
</template>

<style scoped>
.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  font-weight: var(--gf-weight-bold);
  font-size: 1.0625rem;
  letter-spacing: var(--gf-tracking-tight);
  color: var(--gf-text);
}

.brand--inverse {
  color: var(--gf-nav-text);
}

.brand__mark {
  display: inline-flex;
  flex-shrink: 0;
}

.brand__tile {
  fill: var(--p-primary-color);
}

.brand--inverse .brand__tile {
  fill: rgb(255 255 255 / 0.1);
}

/* Duas moedas sobrepostas: o individual e o compartilhado. */
.brand__coin {
  fill: none;
  stroke: var(--gf-nav-accent);
  stroke-width: 2.25;
}

.brand__coin--back {
  stroke: #fff;
  opacity: 0.85;
}
</style>
