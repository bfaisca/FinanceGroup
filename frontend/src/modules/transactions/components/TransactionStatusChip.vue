<script setup lang="ts">
import { computed } from 'vue'
import type { TransactionStatus } from '@/types/api'
import { STATUS_PRESENTATION } from '@/utils/labels'

/** Chip de situação: cor + ícone + texto (a cor nunca é o único indicador). */
const props = defineProps<{ status: TransactionStatus }>()

const presentation = computed(() => STATUS_PRESENTATION[props.status])
</script>

<template>
  <span
    class="status-chip gf-chip"
    :class="[`status-chip--${presentation.tone}`, `gf-chip--${presentation.tone}`]"
    data-testid="status-chip"
  >
    <i :class="presentation.icon" aria-hidden="true" />
    {{ presentation.label }}
  </span>
</template>
