/**
 * Paleta única dos gráficos (docs/DESIGN_SYSTEM.md §Dados). Todos os gráficos usam estes valores,
 * nunca hexadecimais soltos. Séries financeiras têm cores fixas com significado; categorias sem cor
 * própria usam a sequência categórica, com tons espaçados e distinguíveis entre si.
 */

/** Entradas de dinheiro (receitas, pago). */
export const INCOME_COLOR = '#2f8f5b'
/** Saídas (despesas): roxo da marca em vez de vermelho, para não transformar todo gasto em alarme. */
export const EXPENSE_COLOR = '#86579f'
/** Linha de resultado/saldo. */
export const RESULT_COLOR = '#c48a1a'
/** Pendências (a pagar/a receber). */
export const PENDING_COLOR = '#d4a24c'
/** Pago (grupos): mesmo significado de entrada concluída. */
export const PAID_COLOR = INCOME_COLOR

/** Sequência categórica (itens sem cor definida). */
export const FALLBACK_COLORS = [
  '#6d4285',
  '#2f8f5b',
  '#c48a1a',
  '#2c6fb0',
  '#c0504d',
  '#3a9ea5',
  '#a0577f',
  '#7b8a3a',
  '#787282',
]

export function colorFor(index: number, color?: string | null): string {
  return color ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length] ?? '#787282'
}

/** Estilo dos eixos e textos por tema (aplicado no BaseChart). */
export const CHART_CHROME = {
  light: { text: '#5b5565', axis: '#ccc8d3', split: '#efedf2', tooltipBg: '#1f1c25', tooltipText: '#f7f6f9' },
  dark: { text: '#a39eac', axis: '#443f4d', split: '#2d2934', tooltipBg: '#f7f6f9', tooltipText: '#1f1c25' },
} as const
