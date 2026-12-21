<script setup lang="ts">
import { computed } from 'vue'
import type { TransactionType } from '@/types/api'
import { formatCurrency } from '@/utils/format'
import { TRANSACTION_TYPE_LABELS } from '@/utils/labels'

/**
 * Valor com sinal e texto para leitores de tela: despesa/receita não dependem só da cor.
 * Despesa fica na cor do texto (é o caso comum); a cor de receita destaca a entrada de dinheiro.
 */
const props = defineProps<{ amount: number; type: TransactionType }>()

const isIncome = computed(() => props.type === 'Income')
const formatted = computed(() => `${isIncome.value ? '+' : '−'} ${formatCurrency(props.amount)}`)
</script>

<template>
  <span class="money" :class="isIncome ? 'money--income' : 'money--expense'">
    <span class="sr-only">{{ TRANSACTION_TYPE_LABELS[type] }}: </span>{{ formatted }}
  </span>
</template>
