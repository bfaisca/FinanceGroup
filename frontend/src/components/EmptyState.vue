<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    description?: string
    /** Classe PrimeIcons, ex.: "pi pi-inbox". */
    icon?: string
  }>(),
  { description: undefined, icon: 'pi pi-inbox' },
)
</script>

<template>
  <section class="empty-state" :aria-label="title">
    <span class="empty-state__icon" aria-hidden="true"><i :class="icon" /></span>
    <h2 class="empty-state__title">{{ title }}</h2>
    <p v-if="description" class="empty-state__description">{{ description }}</p>
    <div v-if="$slots.default" class="empty-state__actions">
      <slot />
    </div>
  </section>
</template>

<style scoped>
/* Estado vazio: convite para agir, sem moldura própria (fica bem dentro e fora de painéis). */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--gf-space-2);
  padding: var(--gf-space-10) var(--gf-space-6);
}

.empty-state__icon {
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: var(--gf-radius-lg);
  background: var(--p-highlight-background);
  color: var(--p-highlight-color);
  font-size: 1.25rem;
  margin-bottom: var(--gf-space-2);
}

.empty-state__title {
  font-size: var(--gf-text-md);
  font-weight: var(--gf-weight-bold);
}

.empty-state__description {
  margin: 0;
  max-width: 30rem;
  color: var(--gf-text-muted);
}

.empty-state__actions {
  margin-top: var(--gf-space-4);
  display: flex;
  gap: var(--gf-space-3);
  flex-wrap: wrap;
  justify-content: center;
}
</style>
