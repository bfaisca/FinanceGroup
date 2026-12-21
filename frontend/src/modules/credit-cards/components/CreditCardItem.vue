<script setup lang="ts">
import Button from 'primevue/button'
import ToneChip from '@/components/ToneChip.vue'
import type { CreditCardDto } from '@/types/api'
import { formatCurrency, formatDate } from '@/utils/format'
import LimitBar from './LimitBar.vue'

defineProps<{ card: CreditCardDto; busy?: boolean }>()
const emit = defineEmits<{
  edit: [card: CreditCardDto]
  toggle: [card: CreditCardDto]
  purchases: [card: CreditCardDto]
  'pay-invoice': [card: CreditCardDto]
}>()
</script>

<template>
  <article class="card-item" :class="{ 'card-item--inactive': !card.isActive }" :aria-labelledby="`card-${card.id}`">
    <!-- Face do cartão: identidade e ciclo, na superfície escura da marca. -->
    <header class="card-item__face">
      <div class="card-item__face-top">
        <div>
          <h2 :id="`card-${card.id}`" class="card-item__name">{{ card.name }}</h2>
          <p v-if="card.institution" class="card-item__institution">{{ card.institution }}</p>
        </div>
        <ToneChip v-if="!card.isActive" label="Inativo" icon="pi pi-ban" class="card-item__inactive" />
      </div>
      <p class="card-item__cycle" data-testid="card-cycle">
        Fecha dia {{ card.closingDay }} · vence dia {{ card.dueDay }}
      </p>
    </header>

    <section class="card-item__invoice" :aria-labelledby="`invoice-${card.id}`">
      <h3 :id="`invoice-${card.id}`" class="card-item__invoice-title">Fatura aberta (resumo)</h3>
      <p class="card-item__invoice-value money" data-testid="open-invoice-amount">
        {{ formatCurrency(card.openInvoice.amount) }}
      </p>
      <p class="card-item__muted">
        Fecha em {{ formatDate(card.openInvoice.closingDate) }}, vence em {{ formatDate(card.openInvoice.dueDate) }}
      </p>
    </section>

    <LimitBar
      :used-limit="card.usedLimit"
      :credit-limit="card.creditLimit"
      :available-limit="card.availableLimit"
      :labelled-by="`card-${card.id}`"
    />

    <p v-if="card.accountName" class="card-item__muted" data-testid="card-account">
      <i class="pi pi-building-columns" aria-hidden="true" /> Conta associada: {{ card.accountName }}
    </p>

    <p class="card-item__note">
      Resumo simplificado das compras que entram na próxima fatura. O sistema não faz a gestão completa de faturas.
    </p>

    <footer class="card-item__actions">
      <div class="card-item__main-actions">
        <Button
          type="button"
          label="Pagar fatura"
          size="small"
          :aria-label="`Pagar fatura do cartão ${card.name}`"
          :disabled="busy"
          @click="emit('pay-invoice', card)"
        />
        <Button
          type="button"
          label="Ver compras"
          severity="secondary"
          outlined
          size="small"
          :aria-label="`Ver compras do cartão ${card.name}`"
          @click="emit('purchases', card)"
        />
      </div>
      <div class="card-item__side-actions">
        <Button
          type="button"
          label="Editar"
          severity="secondary"
          text
          size="small"
          :aria-label="`Editar o cartão ${card.name}`"
          :disabled="busy"
          @click="emit('edit', card)"
        />
        <Button
          type="button"
          :label="card.isActive ? 'Desativar' : 'Reativar'"
          :severity="card.isActive ? 'danger' : 'secondary'"
          text
          size="small"
          :aria-label="`${card.isActive ? 'Desativar' : 'Reativar'} o cartão ${card.name}`"
          :disabled="busy"
          @click="emit('toggle', card)"
        />
      </div>
    </footer>
  </article>
</template>

<style scoped>
.card-item {
  display: flex;
  flex-direction: column;
  gap: var(--gf-space-4);
  padding: var(--gf-space-3) var(--gf-space-3) var(--gf-space-4);
  border: 1px solid var(--gf-border);
  border-radius: var(--gf-radius-xl);
  background: var(--gf-surface);
  height: 100%;
}

.card-item > :not(.card-item__face) {
  margin-inline: var(--gf-space-2);
}

.card-item--inactive .card-item__face {
  background: var(--gf-surface-sunken);
  color: var(--gf-text-muted);
}

.card-item__face {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--gf-space-6);
  min-height: 7.5rem;
  padding: var(--gf-space-4) var(--gf-space-5);
  border-radius: var(--gf-radius-lg);
  background: var(--gf-nav-bg);
  color: var(--gf-nav-text);
}

.card-item__face-top {
  display: flex;
  justify-content: space-between;
  gap: var(--gf-space-3);
}

.card-item__name {
  font-size: var(--gf-text-md);
  overflow-wrap: anywhere;
}

.card-item__institution {
  margin: 0.125rem 0 0;
  font-size: var(--gf-text-sm);
  opacity: 0.75;
}

.card-item__cycle {
  margin: 0;
  font-size: var(--gf-text-sm);
  font-weight: var(--gf-weight-semibold);
  color: var(--gf-nav-accent);
}

.card-item--inactive .card-item__cycle {
  color: inherit;
}

.card-item__invoice-title {
  font-size: var(--gf-text-sm);
  font-weight: var(--gf-weight-semibold);
  color: var(--gf-text-muted);
}

.card-item__invoice-value {
  margin: 0.125rem 0;
  font-size: var(--gf-text-lg);
  font-weight: var(--gf-weight-bold);
  letter-spacing: var(--gf-tracking-tight);
}

.card-item__muted {
  margin: 0;
  font-size: var(--gf-text-sm);
  color: var(--gf-text-muted);
}

.card-item__note {
  margin: 0;
  font-size: var(--gf-text-xs);
  color: var(--gf-text-subtle);
}

.card-item__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--gf-space-2);
  margin-top: auto;
  padding-top: var(--gf-space-3);
  border-top: 1px solid var(--gf-border);
}

.card-item__main-actions,
.card-item__side-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--gf-space-2);
}
</style>
