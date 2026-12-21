<script setup lang="ts">
import { ref, watch } from 'vue'
import Button from 'primevue/button'
import CategoryDot from '@/components/CategoryDot.vue'
import EmptyState from '@/components/EmptyState.vue'
import LoadingState from '@/components/LoadingState.vue'
import TransactionAmount from '@/modules/transactions/components/TransactionAmount.vue'
import TransactionStatusChip from '@/modules/transactions/components/TransactionStatusChip.vue'
import { transactionService } from '@/modules/transactions/services/transactionService'
import type { TransactionDto } from '@/types/api'
import { formatDate } from '@/utils/format'
import { toAppError } from '@/utils/problem'

/** Últimos registros lançados (independente do período do dashboard). */
const RECENT_LIMIT = 5

const props = defineProps<{ refreshKey?: string }>()
const emit = defineEmits<{ open: [transaction: TransactionDto] }>()

const items = ref<TransactionDto[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

async function load(): Promise<void> {
  loading.value = true
  error.value = null
  try {
    const page = await transactionService.list({ page: 1, pageSize: RECENT_LIMIT, sort: '-createdAt' })
    items.value = page.items
  } catch (e) {
    error.value = toAppError(e).message
  } finally {
    loading.value = false
  }
}

watch(() => props.refreshKey, load, { immediate: true })
</script>

<template>
  <LoadingState v-if="loading && items.length === 0" label="Carregando movimentações…" :rows="3" />
  <p v-else-if="error" class="recent__error" role="alert">
    {{ error }}
    <Button type="button" label="Tentar novamente" icon="pi pi-refresh" size="small" text @click="load" />
  </p>
  <EmptyState
    v-else-if="items.length === 0"
    icon="pi pi-arrow-right-arrow-left"
    title="Nenhuma movimentação ainda"
    description="Os últimos registros lançados aparecem aqui."
  />
  <ul v-else class="gf-rows" aria-label="Últimas movimentações">
    <li v-for="tx in items" :key="tx.id">
      <button type="button" class="gf-row" @click="emit('open', tx)">
        <CategoryDot :color="tx.categoryColor" :icon="tx.groupPayment ? 'pi-users' : tx.categoryIcon" size="sm" />
        <span class="gf-row__main">
          <span class="gf-row__title">{{ tx.description }}</span>
          <span class="gf-row__meta">
            {{ formatDate(tx.transactionDate) }}
            <span class="recent__context">{{
              tx.groupPayment ? `Grupo: ${tx.groupPayment.groupName}` : tx.categoryName
            }}</span>
          </span>
        </span>
        <span class="gf-row__side">
          <TransactionAmount :amount="tx.amount" :type="tx.type" />
          <TransactionStatusChip :status="tx.status" />
        </span>
      </button>
    </li>
  </ul>
</template>

<style scoped>
.recent__context {
  margin-left: var(--gf-space-2);
}

.recent__error {
  display: flex;
  flex-wrap: wrap;
  gap: var(--gf-space-2);
  align-items: center;
  margin: 0;
}
</style>
