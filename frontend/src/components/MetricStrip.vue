<script setup lang="ts">
/**
 * Faixa de indicadores: agrupa FinancialCards numa única superfície com divisórias, em vez de um
 * card para cada número. Quebra em colunas conforme a largura disponível.
 */
withDefaults(defineProps<{ label?: string; busy?: boolean }>(), { label: undefined, busy: false })
</script>

<template>
  <section class="gf-metric-strip" :aria-label="label" :aria-busy="busy || undefined">
    <slot />
  </section>
</template>

<style scoped>
.gf-metric-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  border: 1px solid var(--gf-border);
  border-radius: var(--gf-radius-lg);
  background: var(--gf-surface);
  overflow: hidden;
}

/* Divisórias desenhadas por cada célula (direita e baixo); as que caem na borda ficam ocultas pelo overflow. */
.gf-metric-strip > :deep(*) {
  border: 0;
  border-radius: 0;
  margin: 0 -1px -1px 0;
  border-right: 1px solid var(--gf-border);
  border-bottom: 1px solid var(--gf-border);
}
</style>
