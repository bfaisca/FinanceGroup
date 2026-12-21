<script setup lang="ts">
import ProgressSpinner from 'primevue/progressspinner'
import Skeleton from 'primevue/skeleton'

/**
 * Carregamento. `rows` > 0 desenha um esqueleto de lista (antecipa o formato do conteúdo);
 * sem `rows`, um indicador circular. O rótulo é sempre anunciado a leitores de tela.
 */
withDefaults(defineProps<{ label?: string; fullscreen?: boolean; rows?: number }>(), {
  label: 'Carregando…',
  fullscreen: false,
  rows: 0,
})
</script>

<template>
  <div
    class="loading-state"
    :class="{ 'loading-state--fullscreen': fullscreen, 'loading-state--rows': rows > 0 }"
    role="status"
    aria-live="polite"
  >
    <template v-if="rows > 0">
      <div v-for="n in rows" :key="n" class="loading-state__row" aria-hidden="true">
        <Skeleton width="2.25rem" height="2.25rem" />
        <div class="loading-state__lines">
          <Skeleton :width="`${55 - (n % 3) * 10}%`" height="0.875rem" />
          <Skeleton width="30%" height="0.75rem" />
        </div>
        <Skeleton width="5.5rem" height="0.875rem" />
      </div>
      <span class="sr-only">{{ label }}</span>
    </template>
    <template v-else>
      <ProgressSpinner style="width: 2rem; height: 2rem" stroke-width="4" aria-hidden="true" />
      <span class="loading-state__label">{{ label }}</span>
    </template>
  </div>
</template>

<style scoped>
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--gf-space-3);
  padding: var(--gf-space-8);
  color: var(--gf-text-muted);
  font-size: var(--gf-text-sm);
}

.loading-state--fullscreen {
  min-height: 100vh;
}

.loading-state--rows {
  align-items: stretch;
  gap: 0;
  padding: 0;
}

.loading-state__row {
  display: flex;
  align-items: center;
  gap: var(--gf-space-3);
  padding: var(--gf-space-3) 0;
}

.loading-state__row + .loading-state__row {
  border-top: 1px solid var(--gf-border);
}

.loading-state__lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--gf-space-2);
}

:deep(.p-progressspinner-circle) {
  stroke: var(--p-primary-color) !important;
}
</style>
