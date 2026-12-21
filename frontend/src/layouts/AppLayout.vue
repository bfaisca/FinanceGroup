<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Button from 'primevue/button'
import Drawer from 'primevue/drawer'
import AppNav from '@/components/layout/AppNav.vue'
import BrandLogo from '@/components/layout/BrandLogo.vue'
import ThemeToggle from '@/components/layout/ThemeToggle.vue'
import UserMenu from '@/components/layout/UserMenu.vue'
import { BREAKPOINTS, useMediaQuery } from '@/composables/useMediaQuery'
import NotificationBell from '@/modules/notifications/components/NotificationBell.vue'
import { useNotificationRefresh } from '@/modules/notifications/composables'
import { NAV_ITEMS } from './navigation'

const route = useRoute()
useNotificationRefresh()
const isTabletUp = useMediaQuery(BREAKPOINTS.tablet)
const isDesktop = useMediaQuery(BREAKPOINTS.desktop)

/** Tablet: sidebar recolhida (ícones) por padrão, expansível. Desktop: sempre expandida. */
const tabletExpanded = ref(false)
const drawerOpen = ref(false)

/** Atalho global de lançamento; some na própria tela de movimentações, que já tem a ação principal. */
const showQuickAdd = computed(() => route.name !== 'transactions')

const sidebarCompact = computed(() => isTabletUp.value && !isDesktop.value && !tabletExpanded.value)

watch(
  () => route.fullPath,
  () => {
    drawerOpen.value = false
    tabletExpanded.value = false
  },
)

watch(isTabletUp, (tabletUp) => {
  if (tabletUp) drawerOpen.value = false
})
</script>

<template>
  <a class="skip-link" href="#main-content">Pular para o conteúdo</a>
  <div class="app-shell" :class="{ 'app-shell--expanded': tabletExpanded }">
    <aside class="app-sidebar" :class="{ 'app-sidebar--compact': sidebarCompact }">
      <div class="app-sidebar__brand">
        <RouterLink :to="{ name: 'dashboard' }" class="app-sidebar__home" aria-label="GroupFinance — início">
          <BrandLogo :compact="sidebarCompact" inverse />
        </RouterLink>
      </div>
      <nav class="app-sidebar__nav" aria-label="Navegação principal">
        <AppNav :items="NAV_ITEMS" :compact="sidebarCompact" />
      </nav>
      <div class="app-sidebar__footer">
        <Button
          class="app-sidebar__collapse"
          :icon="tabletExpanded ? 'pi pi-angle-double-left' : 'pi pi-angle-double-right'"
          :aria-label="tabletExpanded ? 'Recolher menu lateral' : 'Expandir menu lateral'"
          :aria-expanded="tabletExpanded"
          severity="secondary"
          text
          rounded
          @click="tabletExpanded = !tabletExpanded"
        />
      </div>
    </aside>

    <div class="app-main">
      <header class="app-topbar">
        <Button
          class="app-topbar__menu"
          icon="pi pi-bars"
          aria-label="Abrir menu de navegação"
          aria-controls="mobile-nav"
          :aria-expanded="drawerOpen"
          severity="secondary"
          text
          rounded
          @click="drawerOpen = true"
        />
        <RouterLink :to="{ name: 'dashboard' }" class="app-topbar__brand" aria-label="GroupFinance — início">
          <BrandLogo />
        </RouterLink>
        <div class="app-topbar__spacer" />
        <RouterLink
          v-if="showQuickAdd"
          v-slot="{ href, navigate }"
          :to="{ name: 'transactions', query: { new: '1' } }"
          custom
        >
          <Button
            as="a"
            :href="href"
            class="app-topbar__quick"
            icon="pi pi-plus"
            label="Lançar"
            aria-label="Lançar nova movimentação"
            size="small"
            @click="navigate"
          />
        </RouterLink>
        <NotificationBell />
        <ThemeToggle />
        <UserMenu />
      </header>

      <main id="main-content" class="app-content" tabindex="-1">
        <RouterView />
      </main>
    </div>

    <Drawer v-model:visible="drawerOpen" position="left" class="app-drawer" block-scroll>
      <template #header>
        <BrandLogo inverse />
      </template>
      <nav id="mobile-nav" aria-label="Navegação principal (menu móvel)">
        <AppNav :items="NAV_ITEMS" @navigate="drawerOpen = false" />
      </nav>
    </Drawer>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
}

.app-sidebar {
  display: none;
}

.app-main {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-topbar {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  gap: var(--gf-space-1);
  height: var(--gf-topbar-height);
  padding: 0 var(--gf-space-3);
  background: color-mix(in srgb, var(--gf-bg) 88%, transparent);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--gf-border);
}

.app-topbar > :not(.app-topbar__spacer) {
  /* Nenhum botão (menu, notificações, tema, usuário) pode ser espremido em telas estreitas. */
  flex-shrink: 0;
}

.app-topbar__brand {
  min-width: 0;
  text-decoration: none;
}

.app-topbar__quick {
  margin-right: var(--gf-space-2);
  text-decoration: none;
}

/* Telas muito estreitas (ex.: 360 px): só o ícone da marca e do atalho, para o menu e as ações caberem. */
@media (max-width: 479px) {
  .app-topbar__brand :deep(.brand__name) {
    display: none;
  }

  .app-topbar__quick :deep(.p-button-label) {
    display: none;
  }
}

.app-topbar__spacer {
  flex: 1;
}

.app-content {
  flex: 1;
  width: 100%;
  max-width: var(--gf-content-max);
  margin: 0 auto;
  padding: var(--gf-space-5) var(--gf-space-4) var(--gf-space-10);
}

.app-content:focus {
  outline: none;
}

/* Tablet e acima: trilho lateral fixo */
@media (min-width: 768px) {
  .app-sidebar {
    position: fixed;
    inset: 0 auto 0 0;
    z-index: 200;
    display: flex;
    flex-direction: column;
    width: var(--gf-sidebar-collapsed-width);
    background: var(--gf-nav-bg);
    transition: width 0.2s ease;
  }

  .app-shell--expanded .app-sidebar {
    width: var(--gf-sidebar-width);
    box-shadow: var(--gf-shadow-modal);
  }

  .app-sidebar__brand {
    display: flex;
    align-items: center;
    height: var(--gf-topbar-height);
    padding: 0 var(--gf-space-5);
  }

  .app-sidebar--compact .app-sidebar__brand {
    justify-content: center;
    padding: 0;
  }

  .app-sidebar__home {
    text-decoration: none;
    border-radius: var(--gf-radius-md);
  }

  .app-sidebar__home:focus-visible {
    outline-color: var(--gf-nav-accent);
  }

  .app-sidebar__nav {
    flex: 1;
    overflow-y: auto;
    padding: var(--gf-space-4) var(--gf-space-3);
  }

  .app-sidebar__footer {
    display: flex;
    justify-content: center;
    padding: var(--gf-space-2);
    border-top: 1px solid var(--gf-nav-border);
  }

  .app-sidebar__collapse {
    color: var(--gf-nav-text-muted);
  }

  .app-main {
    margin-left: var(--gf-sidebar-collapsed-width);
  }

  .app-topbar {
    padding: 0 var(--gf-space-6);
  }

  .app-topbar__menu,
  .app-topbar__brand {
    display: none;
  }

  .app-content {
    padding: var(--gf-space-6) var(--gf-space-6) var(--gf-space-12);
  }
}

/* Desktop: trilho sempre expandido, sem botão de recolher */
@media (min-width: 1024px) {
  .app-sidebar,
  .app-shell--expanded .app-sidebar {
    width: var(--gf-sidebar-width);
    box-shadow: none;
  }

  .app-sidebar__footer {
    display: none;
  }

  .app-main {
    margin-left: var(--gf-sidebar-width);
  }

  .app-content {
    padding: var(--gf-space-8) var(--gf-space-10) var(--gf-space-12);
  }
}
</style>

<style>
/* Drawer móvel com a mesma superfície do trilho (teleportado para o body, por isso sem scoped). */
.app-drawer.p-drawer {
  background: var(--gf-nav-bg);
  color: var(--gf-nav-text);
  width: min(18rem, 86vw);
}

.app-drawer .p-drawer-close-button {
  color: var(--gf-nav-text-muted);
}
</style>
