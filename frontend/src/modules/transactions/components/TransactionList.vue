<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable, { type DataTableRowClickEvent, type DataTableSortEvent } from 'primevue/datatable'
import Message from 'primevue/message'
import Paginator, { type PageState } from 'primevue/paginator'
import CategoryDot from '@/components/CategoryDot.vue'
import EmptyState from '@/components/EmptyState.vue'
import LoadingState from '@/components/LoadingState.vue'
import { BREAKPOINTS, useMediaQuery } from '@/composables/useMediaQuery'
import type { TransactionDto } from '@/types/api'
import { formatCurrency, formatDate } from '@/utils/format'
import { PAGE_SIZE_OPTIONS } from '../filters'
import TransactionAmount from './TransactionAmount.vue'
import TransactionOriginBadges from './TransactionOriginBadges.vue'
import TransactionStatusChip from './TransactionStatusChip.vue'

const props = withDefaults(
  defineProps<{
    items: TransactionDto[]
    loading?: boolean
    error?: string | null
    totalCount: number
    page: number
    pageSize: number
    sort: string
    /** Há filtros ativos (muda a mensagem do estado vazio). */
    filtered?: boolean
    /** Oculta a coluna de conta. */
    hideAccount?: boolean
    /** Oculta o seletor de tamanho de página. */
    simplePaging?: boolean
  }>(),
  { loading: false, error: null, filtered: false, hideAccount: false, simplePaging: false },
)

const emit = defineEmits<{
  open: [transaction: TransactionDto]
  'update:page': [page: number]
  'update:pageSize': [pageSize: number]
  'update:sort': [sort: string]
  retry: []
}>()

const router = useRouter()
const isTabletUp = useMediaQuery(BREAKPOINTS.tablet)

const sortField = computed(() => (props.sort.startsWith('-') ? props.sort.slice(1) : props.sort))
const sortOrder = computed(() => (props.sort.startsWith('-') ? -1 : 1))
const first = computed(() => (props.page - 1) * props.pageSize)
const showInitialLoading = computed(() => props.loading && props.items.length === 0)

function onSort(event: DataTableSortEvent): void {
  if (typeof event.sortField !== 'string') return
  emit('update:sort', event.sortOrder === -1 ? `-${event.sortField}` : event.sortField)
}

/** Pagamentos de grupo não são movimentações individuais (D-060): abrem a movimentação dentro do grupo. */
function openRow(tx: TransactionDto): void {
  if (tx.groupPayment) {
    void router.push({
      name: 'group-detail',
      params: { id: tx.groupPayment.groupId },
      query: { tab: 'transactions', open: tx.groupPayment.groupTransactionId },
    })
    return
  }
  emit('open', tx)
}

function onRowClick(event: DataTableRowClickEvent): void {
  openRow(event.data as TransactionDto)
}

function onPage(event: PageState): void {
  if (event.rows !== props.pageSize) emit('update:pageSize', event.rows)
  else emit('update:page', event.page + 1)
}

function showRemaining(tx: TransactionDto): boolean {
  return tx.status !== 'Canceled' && tx.paidAmount > 0 && tx.remainingAmount > 0
}

function categoryLabel(tx: TransactionDto): string {
  return tx.parentCategoryName ? `${tx.parentCategoryName} › ${tx.categoryName}` : tx.categoryName
}

function summary(tx: TransactionDto): string {
  return `${tx.description}, ${formatCurrency(tx.amount)}`
}
</script>

<template>
  <div class="tx-list" :aria-busy="loading">
    <Message v-if="error" severity="error" role="alert" class="tx-list__error">
      <div class="tx-list__error-content">
        <span>{{ error }}</span>
        <Button type="button" label="Tentar novamente" icon="pi pi-refresh" size="small" @click="emit('retry')" />
      </div>
    </Message>

    <LoadingState v-if="showInitialLoading" label="Carregando movimentações…" :rows="6" />

    <EmptyState
      v-else-if="items.length === 0 && !error"
      icon="pi pi-arrow-right-arrow-left"
      :title="filtered ? 'Nenhuma movimentação encontrada' : 'Nenhuma movimentação ainda'"
      :description="
        filtered
          ? 'Nenhum resultado para os filtros selecionados. Ajuste ou limpe os filtros.'
          : 'Registre receitas e despesas para acompanhar suas finanças.'
      "
    >
      <slot name="empty-actions" />
    </EmptyState>

    <template v-else-if="items.length > 0">
      <DataTable
        v-if="isTabletUp"
        :value="items"
        data-key="id"
        lazy
        :sort-field="sortField"
        :sort-order="sortOrder"
        :loading="loading"
        row-hover
        class="tx-list__table"
        @sort="onSort"
        @row-click="onRowClick"
      >
        <Column field="transactionDate" header="Data" sortable body-class="tx-list__date">
          <template #body="{ data }: { data: TransactionDto }">{{ formatDate(data.transactionDate) }}</template>
        </Column>
        <Column field="description" header="Descrição" sortable>
          <template #body="{ data }: { data: TransactionDto }">
            <div class="tx-list__desc">
              <CategoryDot :color="data.categoryColor" :icon="data.categoryIcon" />
              <div class="tx-list__desc-text">
                <button
                  type="button"
                  class="tx-list__link"
                  :aria-label="`Abrir detalhes: ${summary(data)}`"
                  @click="openRow(data)"
                >
                  {{ data.description }}
                </button>
                <span class="tx-list__meta">
                  <span>{{ categoryLabel(data) }}</span>
                  <span v-if="data.groupPayment" class="tx-list__group" data-testid="origin-group">
                    <i class="pi pi-users" aria-hidden="true" />
                    <span class="sr-only">Grupo: </span>{{ data.groupPayment.groupName }}
                  </span>
                  <TransactionOriginBadges :transaction="data" linked />
                </span>
              </div>
            </div>
          </template>
        </Column>
        <Column v-if="!hideAccount" header="Conta" body-class="tx-list__muted">
          <template #body="{ data }: { data: TransactionDto }">{{ data.accountName ?? '—' }}</template>
        </Column>
        <Column field="dueDate" header="Vencimento" sortable body-class="tx-list__date">
          <template #body="{ data }: { data: TransactionDto }">{{ formatDate(data.dueDate) }}</template>
        </Column>
        <Column header="Situação">
          <template #body="{ data }: { data: TransactionDto }">
            <TransactionStatusChip :status="data.status" />
          </template>
        </Column>
        <Column field="amount" header="Valor" sortable header-class="tx-list__right" body-class="tx-list__right">
          <template #body="{ data }: { data: TransactionDto }">
            <TransactionAmount :amount="data.amount" :type="data.type" />
            <small v-if="showRemaining(data)" class="tx-list__remaining">
              Restante {{ formatCurrency(data.remainingAmount) }}
            </small>
          </template>
        </Column>
      </DataTable>

      <ul v-else class="tx-cards" aria-label="Movimentações">
        <li v-for="tx in items" :key="tx.id">
          <button type="button" class="tx-card" :aria-label="`Abrir detalhes: ${summary(tx)}`" @click="openRow(tx)">
            <CategoryDot :color="tx.categoryColor" :icon="tx.categoryIcon" />
            <span class="tx-card__body">
              <span class="tx-card__row">
                <span class="tx-card__title">{{ tx.description }}</span>
                <TransactionAmount :amount="tx.amount" :type="tx.type" />
              </span>
              <span class="tx-card__row">
                <span class="tx-card__category">{{ categoryLabel(tx) }}</span>
                <TransactionStatusChip :status="tx.status" />
              </span>
              <TransactionOriginBadges
                v-if="tx.creditCardName || tx.installment || tx.recurrenceRuleId"
                :transaction="tx"
              />
              <span class="tx-card__meta">
                <span v-if="tx.groupPayment" data-testid="origin-group">Grupo: {{ tx.groupPayment.groupName }}</span>
                <span>Data: {{ formatDate(tx.transactionDate) }}</span>
                <span v-if="tx.dueDate">Vencimento: {{ formatDate(tx.dueDate) }}</span>
                <span v-if="!hideAccount && tx.accountName">Conta: {{ tx.accountName }}</span>
                <span v-if="showRemaining(tx)">Restante: {{ formatCurrency(tx.remainingAmount) }}</span>
              </span>
            </span>
          </button>
        </li>
      </ul>

      <Paginator
        class="tx-list__paginator"
        :first="first"
        :rows="pageSize"
        :total-records="totalCount"
        :rows-per-page-options="simplePaging ? undefined : PAGE_SIZE_OPTIONS"
        template="FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink RowsPerPageDropdown"
        current-page-report-template="{first}–{last} de {totalRecords}"
        @page="onPage"
      />
    </template>
  </div>
</template>

<style scoped>
.tx-list__error {
  margin-bottom: var(--gf-space-4);
}

.tx-list__error-content {
  display: flex;
  flex-wrap: wrap;
  gap: var(--gf-space-3);
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.tx-list__desc {
  display: flex;
  align-items: center;
  gap: var(--gf-space-3);
  min-width: 0;
}

.tx-list__desc-text {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.tx-list__link {
  display: block;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: var(--gf-weight-semibold);
  text-align: left;
  cursor: pointer;
}

.tx-list__link:hover {
  text-decoration: underline;
}

.tx-list__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--gf-space-1) var(--gf-space-3);
  font-size: var(--gf-text-sm);
  color: var(--gf-text-muted);
}

.tx-list__group {
  display: inline-flex;
  gap: 0.3rem;
  align-items: center;
  font-weight: var(--gf-weight-semibold);
  color: var(--p-highlight-color);
}

.tx-list__remaining {
  display: block;
  color: var(--gf-text-muted);
}

:deep(.tx-list__date) {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  color: var(--gf-text-muted);
}

:deep(.tx-list__muted) {
  color: var(--gf-text-muted);
}

:deep(.tx-list__right) {
  text-align: right;
}

:deep(.tx-list__right .p-datatable-column-header-content) {
  justify-content: flex-end;
}

:deep(.p-datatable-tbody > tr) {
  cursor: pointer;
}

/* Mobile: lista corrida sobre uma superfície, um item por linha. */
.tx-cards {
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid var(--gf-border);
  border-radius: var(--gf-radius-lg);
  background: var(--gf-surface);
  overflow: hidden;
}

.tx-cards > li + li {
  border-top: 1px solid var(--gf-border);
}

.tx-card {
  display: flex;
  gap: var(--gf-space-3);
  align-items: flex-start;
  width: 100%;
  padding: var(--gf-space-3) var(--gf-space-4);
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.tx-card:hover {
  background: var(--p-content-hover-background);
}

.tx-card:focus-visible {
  outline-offset: -2px;
}

.tx-card__body {
  display: flex;
  flex-direction: column;
  gap: var(--gf-space-1);
  flex: 1;
  min-width: 0;
}

.tx-card__row {
  display: flex;
  gap: var(--gf-space-2);
  align-items: center;
  justify-content: space-between;
}

.tx-card__title {
  font-weight: var(--gf-weight-semibold);
  overflow-wrap: anywhere;
}

.tx-card__category {
  font-size: var(--gf-text-sm);
  color: var(--gf-text-muted);
  overflow-wrap: anywhere;
}

.tx-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0 var(--gf-space-3);
  font-size: var(--gf-text-xs);
  color: var(--gf-text-muted);
}

.tx-list__paginator {
  margin-top: var(--gf-space-3);
  flex-wrap: wrap;
  background: transparent;
}
</style>
