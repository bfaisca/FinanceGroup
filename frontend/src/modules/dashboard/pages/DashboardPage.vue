<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import Message from 'primevue/message'
import EmptyState from '@/components/EmptyState.vue'
import LoadingState from '@/components/LoadingState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useAuthStore } from '@/stores/auth'
import { useClockStore } from '@/stores/clock'
import type { TransactionDto } from '@/types/api'
import { formatDate } from '@/utils/format'
import { formatMonthLong, isFullMonth, monthPeriod, validatePeriod, type Period } from '@/utils/period'
import BalanceHero from '../components/BalanceHero.vue'
import CreditCardsSummary from '../components/CreditCardsSummary.vue'
import ExpensesByCategoryChart from '../components/ExpensesByCategoryChart.vue'
import MonthlyHistoryChart from '../components/MonthlyHistoryChart.vue'
import PeriodFlow from '../components/PeriodFlow.vue'
import PeriodSelector from '../components/PeriodSelector.vue'
import RecentTransactionsList from '../components/RecentTransactionsList.vue'
import UpcomingDuesList from '../components/UpcomingDuesList.vue'
import { useDashboard } from '../composables'
import { accountsWithoutBalanceMessage, isDashboardEmpty } from '../summary'

const auth = useAuthStore()
const clock = useClockStore()
const route = useRoute()
const router = useRouter()

const firstName = computed(() => auth.user?.name.trim().split(/\s+/)[0] ?? '')

function queryString(value: unknown): string | undefined {
  const first = Array.isArray(value) ? value[0] : value
  return typeof first === 'string' ? first : undefined
}

// O período fica na URL (mês atual por padrão): recarregar a página ou compartilhar o link preserva a visão.
const period = computed<Period>(() => {
  const from = queryString(route.query.from)
  const to = queryString(route.query.to)
  if (from && to && !validatePeriod({ from, to })) return { from, to }
  return monthPeriod(clock.today)
})

function setPeriod(next: Period): void {
  void router.replace({ query: { from: next.from, to: next.to } })
}

const dashboard = useDashboard(() => period.value)
const data = dashboard.data

const warning = computed(() =>
  data.value ? accountsWithoutBalanceMessage(data.value.balance.accountsWithoutBalance) : null,
)
const empty = computed(() => (data.value ? isDashboardEmpty(data.value) : false))
/** "dezembro de 2026" ou "01/12/2026 a 15/12/2026", para frases como "Resultado em …". */
const periodLabel = computed(() =>
  isFullMonth(period.value)
    ? formatMonthLong(period.value.from.slice(0, 7)).toLowerCase()
    : `${formatDate(period.value.from)} a ${formatDate(period.value.to)}`,
)

function openTransaction(tx: TransactionDto): void {
  if (tx.groupPayment) {
    // Pagamento de grupo (D-060): a movimentação é aberta dentro do grupo.
    void router.push({
      name: 'group-detail',
      params: { id: tx.groupPayment.groupId },
      query: { tab: 'transactions', open: tx.groupPayment.groupTransactionId },
    })
    return
  }
  void router.push({ name: 'transactions', query: { open: tx.id } })
}
</script>

<template>
  <div class="dashboard">
    <PageHeader :title="firstName ? `Olá, ${firstName}` : 'Dashboard'" description="Visão geral das suas finanças.">
      <template #actions>
        <PeriodSelector :model-value="period" :today="clock.today" @update:model-value="setPeriod" />
      </template>
    </PageHeader>

    <LoadingState v-if="dashboard.loading.value && !data" label="Carregando seu resumo…" />

    <Message v-else-if="dashboard.error.value && !data" severity="error" role="alert">
      <div class="dashboard__error">
        <span>{{ dashboard.error.value }}</span>
        <Button type="button" label="Tentar novamente" icon="pi pi-refresh" size="small" @click="dashboard.reload()" />
      </div>
    </Message>

    <template v-else-if="data">
      <Message v-if="dashboard.error.value" severity="error" role="alert" class="dashboard__block">
        <div class="dashboard__error">
          <span>Não foi possível atualizar: {{ dashboard.error.value }}</span>
          <Button
            type="button"
            label="Tentar novamente"
            icon="pi pi-refresh"
            size="small"
            @click="dashboard.reload()"
          />
        </div>
      </Message>

      <EmptyState
        v-if="empty"
        class="dashboard__empty"
        icon="pi pi-chart-line"
        title="Comece cadastrando suas finanças"
        description="Crie uma conta, informe o saldo e registre suas receitas e despesas para ver o resumo aqui."
      >
        <Button
          type="button"
          label="Criar conta"
          icon="pi pi-building-columns"
          @click="router.push({ name: 'accounts' })"
        />
        <Button
          type="button"
          label="Registrar movimentação"
          icon="pi pi-plus"
          severity="secondary"
          @click="router.push({ name: 'transactions', query: { new: '1' } })"
        />
      </EmptyState>

      <template v-else>
        <Message v-if="warning" severity="warn" class="dashboard__block" data-testid="balance-warning">
          {{ warning }}
          <RouterLink :to="{ name: 'accounts' }">Ver contas</RouterLink>
        </Message>

        <BalanceHero
          class="dashboard__block"
          :balance="data.balance"
          :result="data.totals.result"
          :period-label="periodLabel"
          :busy="dashboard.loading.value"
        />

        <PeriodFlow class="dashboard__flow" :totals="data.totals" :busy="dashboard.loading.value" />

        <div class="dashboard__columns">
          <div class="dashboard__col">
            <section class="gf-panel" aria-labelledby="upcoming-title">
              <div class="gf-section-head">
                <h2 id="upcoming-title" class="gf-section-title">Próximos vencimentos</h2>
                <RouterLink class="gf-section-link" :to="{ name: 'transactions' }">Ver movimentações</RouterLink>
              </div>
              <UpcomingDuesList :items="data.upcomingDues" :today="data.today" @open="openTransaction" />
            </section>

            <section class="gf-panel" aria-labelledby="recent-title">
              <div class="gf-section-head">
                <h2 id="recent-title" class="gf-section-title">Últimas movimentações</h2>
              </div>
              <RecentTransactionsList
                :refresh-key="`${period.from}|${period.to}|${data.today}`"
                @open="openTransaction"
              />
            </section>
          </div>

          <div class="dashboard__col">
            <section class="gf-panel" aria-labelledby="chart-categories">
              <div class="gf-section-head">
                <h2 id="chart-categories" class="gf-section-title">Despesas por categoria</h2>
              </div>
              <ExpensesByCategoryChart :items="data.expensesByCategory" :loading="dashboard.loading.value" />
            </section>

            <section class="gf-panel" aria-labelledby="cards-title">
              <div class="gf-section-head">
                <h2 id="cards-title" class="gf-section-title">Resumo dos cartões</h2>
              </div>
              <CreditCardsSummary :cards="data.creditCards ?? []" />
            </section>
          </div>
        </div>

        <section class="gf-panel dashboard__block" aria-labelledby="chart-monthly">
          <div class="gf-section-head">
            <h2 id="chart-monthly" class="gf-section-title">Últimos 6 meses</h2>
          </div>
          <MonthlyHistoryChart :months="data.monthlyHistory" :loading="dashboard.loading.value" />
        </section>
      </template>
    </template>
  </div>
</template>

<style scoped>
.dashboard__block {
  margin-bottom: var(--gf-space-6);
}

.dashboard__flow {
  margin-bottom: var(--gf-space-8);
}

.dashboard__columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--gf-space-6);
  margin-bottom: var(--gf-space-6);
}

.dashboard__col {
  display: flex;
  flex-direction: column;
  gap: var(--gf-space-6);
  min-width: 0;
}

@media (min-width: 1100px) {
  .dashboard__columns {
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
    align-items: start;
  }
}

.dashboard__empty {
  border: 1px dashed var(--gf-border-strong);
  border-radius: var(--gf-radius-lg);
}

.dashboard__error {
  display: flex;
  flex-wrap: wrap;
  gap: var(--gf-space-3);
  align-items: center;
  justify-content: space-between;
  width: 100%;
}
</style>
