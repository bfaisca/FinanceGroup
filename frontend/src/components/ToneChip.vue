<script setup lang="ts">
/** Chip genérico: cor + ícone + texto (a cor nunca é o único indicador). */
withDefaults(
  defineProps<{ label: string; icon?: string; tone?: 'neutral' | 'info' | 'warning' | 'success' | 'danger' }>(),
  { icon: undefined, tone: 'neutral' },
)
</script>

<template>
  <span class="tone-chip gf-chip" :class="[`tone-chip--${tone}`, `gf-chip--${tone}`]">
    <i v-if="icon" :class="icon" aria-hidden="true" />
    {{ label }}
  </span>
</template>
