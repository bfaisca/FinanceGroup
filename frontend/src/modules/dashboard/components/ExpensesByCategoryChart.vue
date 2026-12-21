<script setup lang="ts">
import { computed } from 'vue'
import { colorFor } from '@/components/charts/palette'
import EmptyState from '@/components/EmptyState.vue'
import LoadingState from '@/components/LoadingState.vue'
import type { DashboardDto } from '@/types/api'
import { formatCurrency } from '@/utils/format'

type Item = DashboardDto['expensesByCategory'][number]

/**
 * Despesas por categoria como ranking de barras horizontais: comparar comprimentos é mais preciso
 * que comparar fatias de rosca, e a própria tabela é o gráfico (acessível sem alternativa separada).
 */
const props = defineProps<{ items: Item[]; loading?: boolean }>()

const percentFormat = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

const rows = computed(() => {
  const max = Math.max(...props.items.map((i) => i.total), 0)
  return props.items.map((item, index) => ({
    ...item,
    displayColor: colorFor(index, item.color),
    barWidth: max > 0 ? `${Math.max((item.total / max) * 100, 1.5)}%` : '0%',
  }))
})
</script>

<template>
  <LoadingState v-if="loading && rows.length === 0" label="Carregando categorias…" :rows="4" />
  <EmptyState v-else-if="rows.length === 0" icon="pi pi-chart-bar" title="Nenhuma despesa no período." />
  <table v-else class="category-rank" :aria-busy="loading || undefined">
    <caption class="sr-only">
      Despesas por categoria no período
    </caption>
    <thead class="sr-only">
      <tr>
        <th scope="col">Categoria</th>
        <th scope="col">Total</th>
        <th scope="col">%</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.categoryId" class="category-rank__row">
        <th scope="row" class="category-rank__name">
          <span class="category-rank__label">{{ row.categoryName }}</span>
          <span class="category-rank__track" aria-hidden="true">
            <span class="category-rank__bar" :style="{ width: row.barWidth, background: row.displayColor }" />
          </span>
        </th>
        <td class="category-rank__value money">{{ formatCurrency(row.total) }}</td>
        <td class="category-rank__pct">{{ percentFormat.format(row.percentage) }}%</td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.category-rank {
  width: 100%;
  border-collapse: collapse;
}

.category-rank__row > * {
  padding: var(--gf-space-2) 0;
  vertical-align: top;
}

.category-rank__name {
  width: 100%;
  text-align: left;
  font-weight: var(--gf-weight-medium);
}

.category-rank__label {
  display: block;
  margin-bottom: 0.3rem;
}

.category-rank__track {
  display: block;
  height: 6px;
  border-radius: 3px;
  background: var(--gf-surface-sunken);
}

.category-rank__bar {
  display: block;
  height: 100%;
  border-radius: 3px;
}

.category-rank__value {
  padding-left: var(--gf-space-4);
  text-align: right;
}

.category-rank__pct {
  padding-top: calc(var(--gf-space-2) + 0.1rem) !important;
  min-width: 3.75rem;
  padding-left: var(--gf-space-3);
  text-align: right;
  font-size: var(--gf-text-sm);
  font-variant-numeric: tabular-nums;
  color: var(--gf-text-muted);
}
</style>
