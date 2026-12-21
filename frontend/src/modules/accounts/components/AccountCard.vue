<script setup lang="ts">
import { computed } from 'vue'
import Button from 'primevue/button'
import type { AccountDto } from '@/types/api'
import { formatCurrency, formatDate } from '@/utils/format'
import { ACCOUNT_TYPE_LABELS } from '@/utils/labels'

const props = defineProps<{ account: AccountDto; busy?: boolean }>()

/** Monograma da conta (instituição ou nome) — identifica a linha sem depender de logotipos. */
const monogram = computed(() => (props.account.institution ?? props.account.name).trim().slice(0, 2))
const emit = defineEmits<{ edit: [account: AccountDto]; toggle: [account: AccountDto] }>()
</script>

<template>
  <article
    class="account-card"
    :class="{ 'account-card--inactive': !account.isActive }"
    :aria-labelledby="`account-${account.id}`"
  >
    <header class="account-card__header">
      <span class="account-card__mark" aria-hidden="true">{{ monogram }}</span>
      <div class="account-card__title">
        <h2 :id="`account-${account.id}`">
          <RouterLink :to="{ name: 'account-detail', params: { id: account.id } }" class="account-card__name">
            {{ account.name }}
          </RouterLink>
        </h2>
        <p class="account-card__subtitle">
          {{ ACCOUNT_TYPE_LABELS[account.type] }}
          <template v-if="account.institution"> <span aria-hidden="true">—</span> {{ account.institution }}</template>
          <span v-if="!account.isActive" class="gf-chip account-card__inactive">
            <i class="pi pi-ban" aria-hidden="true" /> Inativa
          </span>
        </p>
      </div>
    </header>

    <template v-if="account.latestSnapshot">
      <div class="account-card__figure">
        <p class="account-card__label">Saldo informado</p>
        <p class="account-card__value money">{{ formatCurrency(account.latestSnapshot.balance) }}</p>
        <p class="account-card__caption">em {{ formatDate(account.latestSnapshot.referenceDate) }}</p>
      </div>
      <div class="account-card__figure account-card__figure--projected">
        <p class="account-card__label">
          Saldo projetado
          <span class="gf-projected-tag">Projetado</span>
        </p>
        <p class="account-card__value account-card__value--main money" data-testid="projected-balance">
          {{ formatCurrency(account.projectedBalance) }}
        </p>
        <p class="account-card__caption">
          em {{ formatDate(account.projectedAsOf) }}. Estimativa com base no último saldo informado e nas movimentações
          até {{ formatDate(account.projectedAsOf) }}. Não é o saldo bancário.
        </p>
      </div>
    </template>
    <p v-else class="account-card__empty" data-testid="no-snapshot">
      <i class="pi pi-info-circle" aria-hidden="true" /> Informe um saldo para ver a projeção.
    </p>

    <footer class="account-card__actions">
      <RouterLink :to="{ name: 'account-detail', params: { id: account.id } }" class="account-card__link">
        Detalhes<span class="sr-only"> de {{ account.name }}</span>
      </RouterLink>
      <Button
        type="button"
        label="Editar"
        severity="secondary"
        text
        size="small"
        :disabled="busy"
        @click="emit('edit', account)"
      />
      <Button
        type="button"
        :label="account.isActive ? 'Desativar' : 'Reativar'"
        :severity="account.isActive ? 'danger' : 'secondary'"
        text
        size="small"
        :disabled="busy"
        @click="emit('toggle', account)"
      />
    </footer>
  </article>
</template>

<style scoped>
/* Linha de conta: identidade, saldo informado (referência), saldo projetado (o que importa) e ações. */
.account-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gf-space-4);
  padding: var(--gf-space-5);
}

@media (min-width: 900px) {
  .account-card {
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr) minmax(0, 1.1fr) auto;
    align-items: start;
    gap: var(--gf-space-6);
  }

  .account-card__empty {
    grid-column: 2 / 4;
  }
}

.account-card--inactive .account-card__header,
.account-card--inactive .account-card__figure {
  opacity: 0.7;
}

.account-card__header {
  display: flex;
  gap: var(--gf-space-3);
  align-items: flex-start;
  min-width: 0;
}

.account-card__mark {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: var(--gf-radius-md);
  background: var(--p-highlight-background);
  color: var(--p-highlight-color);
  font-weight: var(--gf-weight-bold);
  font-size: var(--gf-text-sm);
  text-transform: uppercase;
}

.account-card__title {
  min-width: 0;
}

.account-card__title h2 {
  font-size: var(--gf-text-md);
  overflow-wrap: anywhere;
}

.account-card__name {
  color: inherit;
  text-decoration: none;
}

.account-card__name:hover {
  text-decoration: underline;
}

.account-card__subtitle {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.375rem;
  margin: 0.125rem 0 0;
  font-size: var(--gf-text-sm);
  color: var(--gf-text-muted);
}

.account-card__inactive {
  margin-left: var(--gf-space-1);
}

.account-card__label {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: var(--gf-space-2);
  align-items: center;
  font-size: var(--gf-text-sm);
  color: var(--gf-text-muted);
}

.account-card__value {
  margin: 0.125rem 0 0;
  font-size: var(--gf-text-md);
  font-weight: var(--gf-weight-semibold);
}

.account-card__value--main {
  font-size: var(--gf-text-lg);
  font-weight: var(--gf-weight-bold);
  letter-spacing: var(--gf-tracking-tight);
}

.account-card__caption {
  margin: 0.125rem 0 0;
  font-size: var(--gf-text-xs);
  color: var(--gf-text-muted);
  max-width: 22rem;
}

.account-card__empty {
  margin: 0;
  align-self: center;
  color: var(--gf-text-muted);
}

.account-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--gf-space-1);
  align-items: center;
}

.account-card__link {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--gf-space-3);
  font-weight: var(--gf-weight-semibold);
  font-size: var(--gf-text-sm);
  text-decoration: none;
  border-radius: var(--gf-radius-md);
}

.account-card__link:hover {
  background: var(--p-highlight-background);
}
</style>
