<script setup lang="ts">
/**
 * Wrapper base de gráficos (D-002 — ECharts via vue-echarts) com importação modular.
 * Registre aqui novos tipos de gráfico/componentes quando forem necessários (tree-shaking).
 * Não recebe dados por conta própria: o consumidor passa `option` com dados reais da API.
 */
import { computed } from 'vue'
import { use, type ComposeOption } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import type { BarSeriesOption, LineSeriesOption, PieSeriesOption } from 'echarts/charts'
import {
  AriaComponent,
  DatasetComponent,
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
} from 'echarts/components'
import type {
  AriaComponentOption,
  DatasetComponentOption,
  GridComponentOption,
  LegendComponentOption,
  TitleComponentOption,
  TooltipComponentOption,
} from 'echarts/components'
import VChart from 'vue-echarts'
import { useTheme } from '@/composables/useTheme'
import { CHART_CHROME } from './palette'
import LoadingState from '@/components/LoadingState.vue'
import EmptyState from '@/components/EmptyState.vue'

use([
  CanvasRenderer,
  BarChart,
  LineChart,
  PieChart,
  AriaComponent,
  DatasetComponent,
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
])

export type ChartOption = ComposeOption<
  | BarSeriesOption
  | LineSeriesOption
  | PieSeriesOption
  | AriaComponentOption
  | DatasetComponentOption
  | GridComponentOption
  | LegendComponentOption
  | TitleComponentOption
  | TooltipComponentOption
>

const props = withDefaults(
  defineProps<{
    option: ChartOption
    /** Descrição acessível do gráfico (obrigatória). */
    ariaLabel: string
    height?: string
    loading?: boolean
    empty?: boolean
    emptyMessage?: string
  }>(),
  { height: '320px', loading: false, empty: false, emptyMessage: 'Sem dados para o período selecionado.' },
)

const { isDark } = useTheme()

const theme = computed(() => (isDark.value ? 'dark' : undefined))

type Axis = Record<string, unknown>

/** Acabamento comum (design system): eixos discretos, grade leve, barras com topo arredondado. */
function withChrome(option: ChartOption): ChartOption {
  const chrome = CHART_CHROME[isDark.value ? 'dark' : 'light']
  const axis = (value: unknown): unknown => {
    if (!value || typeof value !== 'object') return value
    const base = value as Axis
    return {
      axisLine: { lineStyle: { color: chrome.axis } },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: chrome.split } },
      ...base,
      axisLabel: { color: chrome.text, ...(base.axisLabel as Axis | undefined) },
    }
  }
  const series = Array.isArray(option.series)
    ? option.series.map((s) =>
        s && s.type === 'bar'
          ? { barMaxWidth: 22, ...s, itemStyle: { borderRadius: [3, 3, 0, 0], ...(s.itemStyle as Axis | undefined) } }
          : s,
      )
    : option.series
  return {
    ...option,
    xAxis: Array.isArray(option.xAxis) ? option.xAxis.map(axis) : axis(option.xAxis),
    yAxis: Array.isArray(option.yAxis) ? option.yAxis.map(axis) : axis(option.yAxis),
    legend: option.legend
      ? {
          icon: 'roundRect',
          itemWidth: 10,
          itemHeight: 10,
          textStyle: { color: chrome.text },
          ...(option.legend as Axis),
        }
      : option.legend,
    tooltip: option.tooltip
      ? {
          backgroundColor: chrome.tooltipBg,
          borderWidth: 0,
          textStyle: { color: chrome.tooltipText, fontSize: 12 },
          ...(option.tooltip as Axis),
        }
      : option.tooltip,
    series,
  } as ChartOption
}

const mergedOption = computed<ChartOption>(() => ({
  backgroundColor: 'transparent',
  aria: { enabled: true },
  textStyle: { fontFamily: "'Manrope Variable', system-ui, sans-serif" },
  ...withChrome(props.option),
}))
</script>

<template>
  <div class="base-chart" :style="{ height }">
    <LoadingState v-if="loading" label="Carregando gráfico…" />
    <EmptyState v-else-if="empty" icon="pi pi-chart-bar" :title="emptyMessage" />
    <VChart v-else :option="mergedOption" :theme="theme" autoresize role="img" :aria-label="ariaLabel" />
  </div>
</template>

<style scoped>
.base-chart {
  width: 100%;
  position: relative;
}
</style>
