<script setup lang="ts">
import BrandLogo from '@/components/layout/BrandLogo.vue'
import ThemeToggle from '@/components/layout/ThemeToggle.vue'
</script>

<template>
  <a class="skip-link" href="#main-content">Pular para o conteúdo</a>
  <div class="auth-layout">
    <!-- Painel da marca (telas largas): explica o produto em uma frase, sem decoração. -->
    <aside class="auth-layout__brand" aria-label="Sobre o GroupFinance">
      <BrandLogo inverse />
      <div class="auth-layout__pitch">
        <p class="auth-layout__headline">Seu dinheiro em ordem. O que é dividido, às claras.</p>
        <ul class="auth-layout__points">
          <li>Contas, cartões e movimentações num só lugar, com saldo projetado.</li>
          <li>Grupos para despesas da casa ou de uma viagem, com transparência entre as pessoas.</li>
          <li>Suas finanças individuais continuam privadas.</li>
        </ul>
      </div>
      <small class="auth-layout__fine"
        >Grupos mostram quem cadastrou e quem pagou. Não criam dívidas nem cobranças.</small
      >
    </aside>

    <div class="auth-layout__side">
      <header class="auth-layout__header">
        <BrandLogo class="auth-layout__mobile-brand" />
        <ThemeToggle />
      </header>
      <main id="main-content" class="auth-layout__main" tabindex="-1">
        <div class="auth-layout__card">
          <RouterView />
        </div>
      </main>
      <footer class="auth-layout__footer">
        <small>Seus dados financeiros individuais são privados.</small>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.auth-layout {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  background: var(--gf-bg);
}

.auth-layout__brand {
  display: none;
}

.auth-layout__side {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.auth-layout__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--gf-space-4) var(--gf-space-5);
}

.auth-layout__main {
  flex: 1;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: var(--gf-space-4);
}

.auth-layout__main:focus {
  outline: none;
}

.auth-layout__card {
  width: 100%;
  max-width: 25rem;
  padding: var(--gf-space-6) var(--gf-space-2);
}

.auth-layout__footer {
  text-align: center;
  padding: var(--gf-space-4);
  color: var(--gf-text-muted);
}

@media (min-width: 960px) {
  .auth-layout {
    grid-template-columns: minmax(22rem, 0.85fr) minmax(0, 1fr);
  }

  .auth-layout__brand {
    position: sticky;
    top: 0;
    height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--gf-space-8);
    padding: var(--gf-space-8) var(--gf-space-10);
    background: var(--gf-nav-bg);
    color: var(--gf-nav-text);
  }

  .auth-layout__mobile-brand {
    visibility: hidden;
  }

  .auth-layout__headline {
    margin: 0 0 var(--gf-space-6);
    max-width: 18ch;
    font-size: 2.25rem;
    font-weight: var(--gf-weight-bold);
    letter-spacing: -0.03em;
    line-height: 1.15;
  }

  .auth-layout__points {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--gf-space-3);
    max-width: 34ch;
    color: var(--gf-nav-text-muted);
  }

  .auth-layout__points li {
    padding-left: var(--gf-space-4);
    border-left: 2px solid var(--gf-nav-accent);
  }

  .auth-layout__fine {
    color: var(--gf-nav-text-muted);
    max-width: 40ch;
  }

  .auth-layout__main {
    align-items: center;
  }
}
</style>
