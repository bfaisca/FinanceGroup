<script setup lang="ts">
import { computed } from 'vue'
import type { DashboardDto } from '@/types/api'
import { formatCurrency } from '@/utils/format'

/**
 * Entradas e saídas do período, cada uma com o quanto já foi liquidado: uma barra mostra a parte
 * recebida/paga e o texto dá os dois valores (a barra nunca é a única informação).
 */
const props = defineProps<{ totals: DashboardDto['totals']; busy?: boolean }>()

function share(done: number, total: number): string {
  if (total <= 0) return '0%'
  return `${Math.min(100, Math.max(0, (done / total) * 100))}%`
}

const flows = computed(() => [
  {
    key: 'income',
    title: 'Receitas',
    caption: 'Previstas e recebidas no período',
    total: props.totals.income,
    done: { label: 'Recebido', value: props.totals.receivedIncome },
    open: { label: 'A receber', value: props.totals.pendingIncome },
    width: share(props.totals.receivedIncome, props.totals.income),
  },
  {
    key: 'expense',
    title: 'Despesas',
    caption: 'Previstas e pagas no período',
    total: props.totals.expense,
    done: { label: 'Pago', value: props.totals.paidExpense },
    open: { label: 'A pagar', value: props.totals.pendingExpense },
    width: share(props.totals.paidExpense, props.totals.expense),
  },
])
</script>

<template>
  <section class="flow" aria-label="Resumo do período" :aria-busy="busy || undefined">
    <article v-for="flow in flows" :key="flow.key" class="flow__item" :class="`flow__item--${flow.key}`">
      <header class="flow__head">
        <h2 class="flow__title">{{ flow.title }}</h2>
        <p class="flow__total money">{{ formatCurrency(flow.total) }}</p>
      </header>
      <p class="sr-only">{{ flow.caption }}</p>
      <div class="flow__track" aria-hidden="true">
        <span class="flow__fill" :style="{ width: flow.width }" />
      </div>
      <dl class="flow__parts">
        <div>
          <dt><span class="flow__key flow__key--done" aria-hidden="true" />{{ flow.done.label }}</dt>
          <dd class="money">{{ formatCurrency(flow.done.value) }}</dd>
        </div>
        <div>
          <dt><span class="flow__key" aria-hidden="true" />{{ flow.open.label }}</dt>
          <dd class="money">{{ formatCurrency(flow.open.value) }}</dd>
        </div>
      </dl>
    </article>
  </section>
</template>

<style scoped>
.flow {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gf-space-6) var(--gf-space-10);
}

@media (min-width: 720px) {
  .flow {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.flow__item {
  --flow: var(--gf-income);
}

.flow__item--expense {
  --flow: var(--p-primary-color);
}

.flow__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--gf-space-3);
}

.flow__title {
  font-size: var(--gf-text-base);
  font-weight: var(--gf-weight-semibold);
  color: var(--gf-text-muted);
}

.flow__total {
  margin: 0;
  font-size: var(--gf-text-lg);
  font-weight: var(--gf-weight-bold);
  letter-spacing: var(--gf-tracking-tight);
}

.flow__item--income .flow__total {
  color: var(--gf-income);
}

.flow__track {
  height: 0.5rem;
  margin: var(--gf-space-2) 0 var(--gf-space-3);
  border-radius: 4px;
  background: color-mix(in srgb, var(--flow) 16%, transparent);
  overflow: hidden;
}

.flow__fill {
  display: block;
  height: 100%;
  border-radius: 4px;
  background: var(--flow);
}

.flow__parts {
  display: flex;
  justify-content: space-between;
  gap: var(--gf-space-4);
  margin: 0;
  font-size: var(--gf-text-sm);
}

.flow__parts > div:last-child {
  text-align: right;
}

.flow__parts dt {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  color: var(--gf-text-muted);
}

.flow__parts dd {
  margin: 0;
  font-size: var(--gf-text-base);
}

.flow__key {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 2px;
  background: color-mix(in srgb, var(--flow) 30%, transparent);
}

.flow__key--done {
  background: var(--flow);
}
</style>
