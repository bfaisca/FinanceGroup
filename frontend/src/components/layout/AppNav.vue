<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { groupNavItems, type NavItem } from '@/layouts/navigation'

const props = withDefaults(
  defineProps<{
    items: readonly NavItem[]
    /** Modo compacto (somente ícones): o rótulo permanece acessível a leitores de tela. */
    compact?: boolean
  }>(),
  { compact: false },
)

const emit = defineEmits<{ navigate: [] }>()

const route = useRoute()
const router = useRouter()

const groups = computed(() => groupNavItems(props.items))

/** Ativo na rota do item ou em qualquer subrota (ex.: /groups/:id mantém "Grupos" ativo). */
function isActive(routeName: string): boolean {
  const target = router.resolve({ name: routeName }).path
  const current = route.path
  return target === '/' ? current === '/' : current === target || current.startsWith(`${target}/`)
}
</script>

<template>
  <div class="app-nav" :class="{ 'app-nav--compact': compact }">
    <section
      v-for="(group, index) in groups"
      :key="group.section ?? `top-${index}`"
      class="app-nav__group"
      :aria-label="group.section ?? undefined"
    >
      <h2 v-if="group.section && !compact" class="app-nav__section" aria-hidden="true">{{ group.section }}</h2>
      <ul class="app-nav__list">
        <li v-for="item in group.items" :key="item.routeName">
          <RouterLink
            v-tooltip.right="compact ? item.label : undefined"
            :to="{ name: item.routeName }"
            class="app-nav__link"
            :class="{ 'app-nav__link--active': isActive(item.routeName) }"
            :aria-current="isActive(item.routeName) ? 'page' : undefined"
            @click="emit('navigate')"
          >
            <i :class="item.icon" class="app-nav__icon" aria-hidden="true" />
            <span class="app-nav__label" :class="{ 'sr-only': compact }">{{ item.label }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
/*
 * O menu é desenhado para o trilho escuro (tokens --gf-nav-*). No drawer móvel o fundo também é o do
 * trilho, então as mesmas cores valem nos dois contextos.
 */
.app-nav {
  display: flex;
  flex-direction: column;
  gap: var(--gf-space-5);
}

.app-nav__group + .app-nav__group {
  padding-top: var(--gf-space-1);
}

.app-nav--compact .app-nav__group + .app-nav__group {
  border-top: 1px solid var(--gf-nav-border);
  padding-top: var(--gf-space-3);
}

.app-nav--compact {
  gap: var(--gf-space-3);
}

.app-nav__section {
  margin: 0 0 var(--gf-space-1);
  padding: 0 var(--gf-space-3);
  font-size: var(--gf-text-xs);
  font-weight: var(--gf-weight-semibold);
  letter-spacing: 0.01em;
  color: var(--gf-nav-text-muted);
}

.app-nav__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.app-nav__link {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--gf-space-3);
  min-height: 40px;
  padding: 0.5rem var(--gf-space-3);
  border-radius: var(--gf-radius-md);
  color: var(--gf-nav-text);
  text-decoration: none;
  font-weight: var(--gf-weight-medium);
  transition: background-color 0.15s ease;
}

.app-nav__link:hover {
  background: var(--gf-nav-hover);
}

.app-nav__link:focus-visible {
  outline: 2px solid var(--gf-nav-accent);
  outline-offset: 1px;
}

.app-nav__link--active {
  background: var(--gf-nav-active);
  color: #fff;
  font-weight: var(--gf-weight-bold);
}

/* Marcador ouro do item ativo: forma, não só cor (o peso do texto também muda). */
.app-nav__link--active::before {
  content: '';
  position: absolute;
  left: -0.75rem;
  top: 0.5rem;
  bottom: 0.5rem;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--gf-nav-accent);
}

.app-nav__icon {
  font-size: 1rem;
  width: 1.25rem;
  text-align: center;
  flex-shrink: 0;
  color: var(--gf-nav-text-muted);
}

.app-nav__link--active .app-nav__icon {
  color: var(--gf-nav-accent);
}

.app-nav--compact .app-nav__link {
  justify-content: center;
  padding: 0.5rem;
  min-height: 44px;
}
</style>
