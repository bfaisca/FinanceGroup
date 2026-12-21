<script setup lang="ts">
import { computed } from 'vue'
import Skeleton from 'primevue/skeleton'
import { formatCurrency } from '@/utils/format'

/**
 * Card de indicador financeiro. Não exibe valor quando `value` é nulo (sem dados reais),
 * e indica explicitamente quando o valor é projetado (CLAUDE.md §7).
 */
const props = withDefaults(
  defineProps<{
    label: string
    value?: number | null
    currency?: string
    icon?: string
    tone?: 'neutral' | 'positive' | 'negative'
    projected?: boolean
    loading?: boolean
    caption?: string
  }>(),
  {
    value: null,
    currency: 'BRL',
    icon: undefined,
    tone: 'neutral',
    projected: false,
    loading: false,
    caption: undefined,
  },
)

const formatted = computed(() => formatCurrency(props.value, props.currency))
</script>

<template>
  <article class="financial-card" :class="`financial-card--${tone}`" :aria-busy="loading">
    <header class="financial-card__header">
      <i v-if="icon" :class="icon" class="financial-card__icon" aria-hidden="true" />
      <span class="financial-card__label">{{ label }}</span>
      <span v-if="projected" class="gf-projected-tag financial-card__badge">Projetado</span>
    </header>
    <Skeleton v-if="loading" height="1.75rem" width="60%" />
    <p v-else class="financial-card__value">{{ formatted }}</p>
    <footer v-if="caption || $slots.default" class="financial-card__footer">
      <span v-if="caption">{{ caption }}</span>
      <slot />
    </footer>
  </article>
</template>

<style scoped>
/*
 * Indicador financeiro. Sozinho, é um painel; dentro de `.gf-metric-strip` (MetricStrip) perde a
 * moldura e vira uma célula de uma faixa única — vários números lado a lado sem uma pilha de cards.
 */
.financial-card {
  display: flex;
  flex-direction: column;
  gap: var(--gf-space-1);
  min-width: 0;
  padding: var(--gf-space-5);
  border-radius: var(--gf-radius-lg);
  border: 1px solid var(--gf-border);
  background: var(--gf-surface);
}

.financial-card__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--gf-space-2);
  color: var(--gf-text-muted);
  font-size: var(--gf-text-sm);
  font-weight: var(--gf-weight-semibold);
}

.financial-card__icon {
  font-size: 0.8125rem;
}

.financial-card__value {
  margin: 0;
  font-size: var(--gf-text-lg);
  font-weight: var(--gf-weight-bold);
  letter-spacing: var(--gf-tracking-tight);
  font-variant-numeric: tabular-nums;
  line-height: 1.25;
}

.financial-card--positive .financial-card__value {
  color: var(--gf-income);
}

.financial-card--negative .financial-card__value {
  color: var(--gf-danger);
}

.financial-card__footer {
  display: flex;
  flex-wrap: wrap;
  gap: var(--gf-space-2);
  align-items: center;
  font-size: var(--gf-text-sm);
  color: var(--gf-text-muted);
}
</style>
