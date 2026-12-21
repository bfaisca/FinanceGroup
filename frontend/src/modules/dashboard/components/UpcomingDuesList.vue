<script setup lang="ts">
import EmptyState from '@/components/EmptyState.vue'
import TransactionAmount from '@/modules/transactions/components/TransactionAmount.vue'
import TransactionStatusChip from '@/modules/transactions/components/TransactionStatusChip.vue'
import type { TransactionDto } from '@/types/api'
import { formatDate } from '@/utils/format'
import { describeDue } from '../summary'

defineProps<{ items: TransactionDto[]; today: string }>()
const emit = defineEmits<{ open: [transaction: TransactionDto] }>()

/** Dia e mês do vencimento, para o marcador de calendário. */
function dayOf(date: string | null): string {
  return date ? date.slice(8, 10) : '—'
}

function monthOf(date: string | null): string {
  if (!date) return ''
  return new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(new Date(`${date}T12:00:00`)).replace('.', '')
}
</script>

<template>
  <EmptyState
    v-if="items.length === 0"
    icon="pi pi-calendar"
    title="Nenhum vencimento próximo"
    description="Movimentações com vencimento nos próximos 30 dias, ou atrasadas, aparecem aqui."
  />
  <ul v-else class="gf-rows dues" aria-label="Próximos vencimentos">
    <li v-for="tx in items" :key="tx.id">
      <button
        type="button"
        class="gf-row dues__item"
        :class="{ 'dues__item--overdue': tx.status === 'Overdue' }"
        @click="emit('open', tx)"
      >
        <span class="dues__date" aria-hidden="true">
          <span class="dues__day">{{ dayOf(tx.dueDate) }}</span>
          <span class="dues__month">{{ monthOf(tx.dueDate) }}</span>
        </span>
        <span class="gf-row__main">
          <span class="gf-row__title">{{ tx.description }}</span>
          <span class="gf-row__meta dues__meta">
            {{ formatDate(tx.dueDate) }}
            <span class="dues__relative">{{ tx.dueDate ? describeDue(tx.dueDate, today) : '' }}</span>
          </span>
        </span>
        <span class="gf-row__side">
          <TransactionAmount :amount="tx.remainingAmount" :type="tx.type" />
          <TransactionStatusChip :status="tx.status" />
        </span>
      </button>
    </li>
  </ul>
</template>

<style scoped>
/* Marcador de calendário: o dia em destaque deixa a lista escaneável por data. */
.dues__date {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: var(--gf-radius-md);
  background: var(--gf-surface-sunken);
  line-height: 1;
}

.dues__day {
  font-size: var(--gf-text-md);
  font-weight: var(--gf-weight-bold);
  font-variant-numeric: tabular-nums;
}

.dues__month {
  margin-top: 0.125rem;
  font-size: var(--gf-text-xs);
  color: var(--gf-text-muted);
}

.dues__item--overdue .dues__date {
  background: color-mix(in srgb, var(--gf-danger) 12%, transparent);
  color: var(--gf-danger);
}

.dues__item--overdue .dues__month {
  color: inherit;
}

.dues__relative {
  margin-left: var(--gf-space-2);
}

.dues__item--overdue .dues__relative {
  color: var(--gf-danger);
  font-weight: var(--gf-weight-semibold);
}
</style>
