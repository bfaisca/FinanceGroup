<script setup lang="ts">
import Button from 'primevue/button'
import { useRouter } from 'vue-router'
import LimitBar from '@/modules/credit-cards/components/LimitBar.vue'
import type { DashboardCreditCard } from '@/types/api'
import { formatCurrency, formatDate } from '@/utils/format'

/** Resumo dos cartões ativos (§15): limite, utilizado, disponível e fatura aberta com vencimento. */
defineProps<{ cards: DashboardCreditCard[] }>()

const router = useRouter()
</script>

<template>
  <div>
    <p v-if="cards.length === 0" class="cards-summary__hint" data-testid="no-cards-hint">
      <i class="pi pi-info-circle" aria-hidden="true" />
      Você ainda não tem cartões de crédito ativos.
      <RouterLink :to="{ name: 'credit-cards' }">Cadastre um cartão</RouterLink>
      para acompanhar limite e fatura aqui.
    </p>

    <ul v-else class="cards-summary__list" aria-label="Cartões de crédito">
      <li v-for="card in cards" :key="card.id" class="cards-summary__item" data-testid="dashboard-card">
        <h3 :id="`dash-card-${card.id}`" class="cards-summary__name">{{ card.name }}</h3>
        <LimitBar
          :used-limit="card.usedLimit"
          :credit-limit="card.creditLimit"
          :available-limit="card.availableLimit"
          :labelled-by="`dash-card-${card.id}`"
        />
        <p class="cards-summary__invoice">
          Fatura aberta: <strong class="money">{{ formatCurrency(card.openInvoice.amount) }}</strong>
          <span class="cards-summary__muted">, vence em {{ formatDate(card.openInvoice.dueDate) }}</span>
        </p>
      </li>
    </ul>

    <div v-if="cards.length > 0" class="cards-summary__footer">
      <Button
        type="button"
        label="Ver cartões"
        icon="pi pi-credit-card"
        severity="secondary"
        text
        size="small"
        @click="router.push({ name: 'credit-cards' })"
      />
    </div>
  </div>
</template>

<style scoped>
.cards-summary__hint {
  margin: 0;
  color: var(--gf-text-muted);
}

.cards-summary__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.cards-summary__item {
  display: flex;
  flex-direction: column;
  gap: var(--gf-space-2);
  padding: var(--gf-space-4) 0;
}

.cards-summary__item:first-child {
  padding-top: 0;
}

.cards-summary__item + .cards-summary__item {
  border-top: 1px solid var(--gf-border);
}

.cards-summary__name {
  font-size: var(--gf-text-base);
  font-weight: var(--gf-weight-bold);
  overflow-wrap: anywhere;
}

.cards-summary__invoice {
  margin: 0;
  font-size: var(--gf-text-sm);
}

.cards-summary__muted {
  color: var(--gf-text-muted);
}

.cards-summary__footer {
  margin: var(--gf-space-1) calc(var(--gf-space-3) * -1) calc(var(--gf-space-2) * -1);
}
</style>
