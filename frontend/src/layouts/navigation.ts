/** Itens do menu principal (CLAUDE.md §14). Todos devem estar disponíveis em qualquer tamanho de tela. */
export interface NavItem {
  label: string
  icon: string
  routeName: string
  /** Seção do menu; itens sem seção ficam no topo (visão do dia a dia). */
  section?: NavSection
}

export type NavSection = 'Meu dinheiro' | 'Planejamento' | 'Compartilhado' | 'Análise' | 'Conta'

/**
 * Ordem pensada pelo uso: o que se consulta todo dia primeiro (resumo e lançamentos),
 * depois onde o dinheiro está, o que está planejado, o que é compartilhado e as análises.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', icon: 'pi pi-home', routeName: 'dashboard' },
  { label: 'Movimentações', icon: 'pi pi-arrow-right-arrow-left', routeName: 'transactions' },
  { label: 'Contas', icon: 'pi pi-building-columns', routeName: 'accounts', section: 'Meu dinheiro' },
  { label: 'Cartões', icon: 'pi pi-credit-card', routeName: 'credit-cards', section: 'Meu dinheiro' },
  { label: 'Parcelamentos', icon: 'pi pi-list-check', routeName: 'installments', section: 'Planejamento' },
  { label: 'Recorrências', icon: 'pi pi-sync', routeName: 'recurrences', section: 'Planejamento' },
  { label: 'Categorias', icon: 'pi pi-tags', routeName: 'categories', section: 'Planejamento' },
  { label: 'Grupos', icon: 'pi pi-users', routeName: 'groups', section: 'Compartilhado' },
  { label: 'Relatórios', icon: 'pi pi-chart-bar', routeName: 'reports', section: 'Análise' },
  { label: 'Configurações', icon: 'pi pi-cog', routeName: 'settings', section: 'Conta' },
]

export interface NavGroup {
  section: NavSection | null
  items: NavItem[]
}

/** Agrupa itens consecutivos da mesma seção, preservando a ordem de `NAV_ITEMS`. */
export function groupNavItems(items: readonly NavItem[]): NavGroup[] {
  const groups: NavGroup[] = []
  for (const item of items) {
    const section = item.section ?? null
    const last = groups[groups.length - 1]
    if (last && last.section === section) last.items.push(item)
    else groups.push({ section, items: [item] })
  }
  return groups
}
