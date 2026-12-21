<script setup lang="ts">
import { computed } from 'vue'
import type { DashboardDto } from '@/types/api'
import { formatCurrency, formatDate } from '@/utils/format'

/**
 * Abertura do dashboard: responde "quanto vou ter?" — o saldo projetado em destaque, com o saldo
 * informado (a referência) e o resultado do período ao lado. O valor projetado é sempre marcado como
 * estimativa (CLAUDE.md §7).
 */
const props = defineProps<{
  balance: DashboardDto['balance']
  result: number
  periodLabel: string
  busy?: boolean
}>()

const resultTone = computed(() => (props.result > 0 ? 'positive' : props.result < 0 ? 'negative' : 'neutral'))
const resultText = computed(() => {
  const formatted = formatCurrency(Math.abs(props.result))
  return props.result > 0 ? `+ ${formatted}` : props.result < 0 ? `− ${formatted}` : formatted
})
const accountsCaption = computed(() =>
  props.balance.accountsWithBalance > 0
    ? `Soma dos últimos saldos informados (${props.balance.accountsWithBalance} ${props.balance.accountsWithBalance === 1 ? 'conta' : 'contas'})`
    : 'Nenhuma conta com saldo informado',
)
</script>

<template>
  <section class="hero" aria-label="Saldos" :aria-busy="busy || undefined">
    <div class="hero__main">
      <p class="hero__label">
        Saldo projetado
        <span class="gf-projected-tag">
          <i class="pi pi-chart-line" aria-hidden="true" />
          Projetado
        </span>
      </p>
      <p class="hero__value" data-testid="projected-balance">{{ formatCurrency(balance.projectedTotal) }}</p>
      <p class="hero__caption">
        Projetado em {{ formatDate(balance.projectedAsOf) }}. Estimativa, não é o saldo bancário.
      </p>
    </div>

    <dl class="hero__facts">
      <div class="hero__fact">
        <dt>Saldo informado</dt>
        <dd class="money">{{ formatCurrency(balance.reportedTotal) }}</dd>
        <dd class="hero__fact-note">{{ accountsCaption }}</dd>
      </div>
      <div class="hero__fact">
        <dt>Resultado</dt>
        <dd class="money" :class="`hero__result--${resultTone}`">
          <span class="sr-only">{{ result < 0 ? 'negativo: ' : '' }}</span>{{ resultText }}
        </dd>
        <dd class="hero__fact-note">Receitas menos despesas em {{ periodLabel }}</dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gf-space-6);
  padding-bottom: var(--gf-space-6);
  border-bottom: 1px solid var(--gf-border);
}

@media (min-width: 900px) {
  .hero {
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
    align-items: end;
  }
}

.hero__label {
  display: flex;
  align-items: center;
  gap: var(--gf-space-2);
  margin: 0;
  font-weight: var(--gf-weight-semibold);
  color: var(--gf-text-muted);
}

.hero__value {
  margin: var(--gf-space-1) 0 var(--gf-space-1);
  font-size: clamp(2rem, 6vw, var(--gf-text-display));
  font-weight: var(--gf-weight-bold);
  letter-spacing: -0.03em;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--gf-text);
}

.hero__caption {
  margin: 0;
  font-size: var(--gf-text-sm);
  color: var(--gf-text-muted);
}

.hero__facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--gf-space-4);
  margin: 0;
}

.hero__fact {
  padding-left: var(--gf-space-4);
  border-left: 2px solid var(--gf-border);
}

.hero__fact dt {
  font-size: var(--gf-text-sm);
  font-weight: var(--gf-weight-semibold);
  color: var(--gf-text-muted);
}

.hero__fact dd {
  margin: 0;
}

.hero__fact .money {
  font-size: var(--gf-text-lg);
  font-weight: var(--gf-weight-bold);
  letter-spacing: var(--gf-tracking-tight);
}

.hero__fact-note {
  font-size: var(--gf-text-xs);
  color: var(--gf-text-muted);
}

.hero__result--positive {
  color: var(--gf-income);
}

.hero__result--negative {
  color: var(--gf-danger);
}
</style>
