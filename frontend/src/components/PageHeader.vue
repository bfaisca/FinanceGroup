<script setup lang="ts">
/** Cabeçalho de página: o título diz onde o usuário está; a descrição, o que ele pode fazer ali. */
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <header class="page-header">
    <div class="page-header__text">
      <slot name="before-title" />
      <h1 class="page-header__title">{{ title }}</h1>
      <p v-if="description" class="page-header__description">{{ description }}</p>
      <div v-if="$slots.meta" class="page-header__meta"><slot name="meta" /></div>
    </div>
    <div v-if="$slots.actions" class="page-header__actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--gf-space-4);
  margin-bottom: var(--gf-space-6);
}

.page-header__text {
  min-width: 0;
  max-width: 44rem;
}

.page-header__title {
  font-size: var(--gf-text-xl);
  font-weight: var(--gf-weight-bold);
  letter-spacing: var(--gf-tracking-tight);
}

.page-header__description {
  margin: var(--gf-space-1) 0 0;
  color: var(--gf-text-muted);
}

.page-header__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--gf-space-2) var(--gf-space-3);
  margin-top: var(--gf-space-3);
  font-size: var(--gf-text-sm);
  color: var(--gf-text-muted);
}

.page-header__actions {
  display: flex;
  align-items: center;
  gap: var(--gf-space-2);
  flex-wrap: wrap;
}

@media (max-width: 639px) {
  .page-header {
    margin-bottom: var(--gf-space-5);
  }

  .page-header__title {
    font-size: 1.5rem;
  }
}
</style>
