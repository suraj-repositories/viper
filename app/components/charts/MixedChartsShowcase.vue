<script setup lang="ts">
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  type ChartData,
  type ChartDataset,
  type ChartOptions,
  type Plugin,
  type Point,
  type ScriptableContext,
  type TooltipItem,
} from 'chart.js'
import { Bar, Line } from 'vue-chartjs'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Filler,
  Title,
  Tooltip,
  Legend,
)

type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly (infer U)[]
    ? readonly DeepPartial<U>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T

type MixedChartKind = 'bar' | 'line'
type MixedChartDataPoint = number | null | ScatterPoint | Point
type MixedChartDataset =
  ChartDataset<'bar', MixedChartDataPoint[]> | ChartDataset<'line', MixedChartDataPoint[]>

interface ScatterPoint {
  x: number
  y: number
}

interface LineBadgeLabelsOptions {
  enabled?: boolean
  datasetIndex?: number
}

declare module 'chart.js' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface PluginOptionsByType<TType> {
    lineBadgeLabels?: LineBadgeLabelsOptions
  }
}

interface MixedCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  kind: MixedChartKind
  data: {
    labels?: string[]
    datasets: MixedChartDataset[]
  }
  options: ChartOptions<'bar'> | ChartOptions<'line'>
  plugins?: Plugin<'bar'>[] | Plugin<'line'>[]
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const gridColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'))
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const showGrid = ref(true)
const showLineBadges = ref(true)
const lineTension = ref<'smooth' | 'crisp'>('smooth')
const seedOffset = ref(0)

const tensionValue = computed(() => (lineTension.value === 'smooth' ? 0.42 : 0))

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function jitter(values: number[], seedBase: number, spread = 0.14): number[] {
  if (seedOffset.value === 0) return values
  return values.map((v, idx) => {
    const x = Math.sin((seedBase + seedOffset.value * 23 + idx * 5) * 9301 + 49297) * 233280
    const rand = (x - Math.floor(x)) * 2 - 1
    const next = v * (1 + rand * spread)
    return Number((v >= 20 ? Math.round(next) : next.toFixed(1)).toString())
  })
}

function jitterScatter(points: ScatterPoint[], seedBase: number): ScatterPoint[] {
  if (seedOffset.value === 0) return points
  return points.map((pt, idx) => {
    const rx = Math.sin((seedBase + seedOffset.value * 17 + idx * 3) * 9301 + 49297) * 233280
    const ry = Math.sin((seedBase + seedOffset.value * 17 + idx * 3 + 1) * 9301 + 49297) * 233280
    const dx = ((rx - Math.floor(rx)) * 2 - 1) * 0.35
    const dy = ((ry - Math.floor(ry)) * 2 - 1) * 0.45
    return {
      x: Number(Math.max(0.2, Math.min(11.8, pt.x + dx)).toFixed(1)),
      y: Number(Math.max(2.0, Math.min(11.0, pt.y + dy)).toFixed(2)),
    }
  })
}

function isScatterPoint(value: unknown): value is ScatterPoint {
  return (
    typeof value === 'object' &&
    value !== null &&
    'x' in value &&
    'y' in value &&
    typeof (value as ScatterPoint).x === 'number' &&
    typeof (value as ScatterPoint).y === 'number'
  )
}

// Purple badge labels along the Social Media line (matches Line & Column Chart)
const lineBadgePlugin: Plugin<'bar'> = {
  id: 'lineBadgeLabels',
  afterDatasetsDraw(chart) {
    const cfg: DeepPartial<LineBadgeLabelsOptions> | undefined =
      chart.options.plugins?.lineBadgeLabels
    if (!cfg?.enabled || !showLineBadges.value) return

    const datasetIndex = cfg.datasetIndex ?? 1
    const meta = chart.getDatasetMeta(datasetIndex)
    const ds = chart.data.datasets[datasetIndex]
    if (!meta || meta.hidden || !ds) return

    const { ctx } = chart
    ctx.save()
    ctx.font = '700 10px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    meta.data.forEach((pt, idx) => {
      const val = ds.data[idx]
      if (val == null) return
      const text = `${String(val)}`
      const padX = 6
      const width = Math.max(20, ctx.measureText(text).width + padX * 2)
      const height = 16
      const x = pt.x - width / 2
      const y = pt.y + 13

      ctx.fillStyle = '#8b5cf6'
      ctx.beginPath()
      ctx.roundRect(x, y - height / 2, width, height, 3)
      ctx.fill()

      ctx.fillStyle = '#ffffff'
      ctx.fillText(text, pt.x, y)
    })

    ctx.restore()
  },
}

const chartCards = computed<MixedCardConfig[]>(() => {
  const tension = tensionValue.value

  // 1. Line & Column Chart (Website Blog column + Social Media line with right Y-axis)
  const lcLabels = [
    "Jan '01",
    '',
    '03 Jan',
    '',
    '05 Jan',
    '',
    '07 Jan',
    '',
    '09 Jan',
    '',
    '11 Jan',
    '',
  ]
  const blogValues = jitter([440, 505, 414, 671, 227, 413, 201, 352, 752, 320, 257, 160], 11)
  const socialValues = jitter([23, 42, 35, 27, 43, 22, 17, 31, 22, 22, 12, 16], 12, 0.1)

  const blogDataset: ChartDataset<'bar', MixedChartDataPoint[]> = {
    type: 'bar',
    label: 'Website Blog',
    data: blogValues,
    yAxisID: 'y',
    backgroundColor: '#5b8def',
    borderRadius: 3,
    barPercentage: 0.62,
    order: 2,
  }

  const socialDataset: ChartDataset<'line', MixedChartDataPoint[]> = {
    type: 'line',
    label: 'Social Media',
    data: socialValues,
    yAxisID: 'y1',
    borderColor: '#8b5cf6',
    backgroundColor: '#8b5cf6',
    borderWidth: 2.5,
    pointRadius: 3.5,
    pointHoverRadius: 5,
    tension,
    order: 1,
  }

  // 2. Line & Area Chart (Team A blue area/line + Team B dark smooth line)
  const laLabels = [
    'Dec 01',
    'Dec 02',
    'Dec 03',
    'Dec 04',
    'Dec 05',
    'Dec 06',
    'Dec 07',
    'Dec 08',
    'Dec 09',
    'Dec 10',
    'Dec 11',
  ]
  const teamAValues = jitter([44, 55, 31, 47, 31, 43, 26, 41, 31, 47, 33], 21, 0.08)
  const teamBValues = jitter([55, 63, 49, 58, 48, 54, 45, 53, 49, 58, 48], 22, 0.06)

  const teamADataset: ChartDataset<'line', MixedChartDataPoint[]> = {
    type: 'line',
    label: 'TEAM A',
    data: teamAValues,
    yAxisID: 'y',
    borderColor: '#3b82f6',
    borderWidth: 2,
    pointRadius: 0,
    pointHoverRadius: 4,
    tension,
    fill: 'origin',
    backgroundColor: (ctx: ScriptableContext<'line'>) => {
      const { chart } = ctx
      const { ctx: c, chartArea } = chart
      if (!chartArea) return 'rgba(59, 130, 246, 0.22)'
      const grad = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
      grad.addColorStop(0, 'rgba(59, 130, 246, 0.35)')
      grad.addColorStop(1, 'rgba(59, 130, 246, 0.04)')
      return grad
    },
  }

  const teamBDataset: ChartDataset<'line', MixedChartDataPoint[]> = {
    type: 'line',
    label: 'TEAM B',
    data: teamBValues,
    yAxisID: 'y1',
    borderColor: isDark.value ? '#e4e4e7' : '#27272a',
    backgroundColor: isDark.value ? '#e4e4e7' : '#27272a',
    borderWidth: 2.2,
    pointRadius: 0,
    pointHoverRadius: 4,
    tension,
    fill: false,
  }

  // 3. Line & Column Area Chart (Team A bars + Team B area + Team C line)
  const lcaLabels = [
    '2003',
    '',
    "Feb '03",
    '',
    "Apr '03",
    '',
    "May '03",
    '',
    "Jun '03",
    '',
    "Aug '03",
    '',
    "Oct '03",
    '',
    "Nov '03",
  ]
  const lcaTeamA = jitter([23, 11, 22, 27, 13, 22, 37, 21, 44, 22, 30, 18, 25, 19, 28], 31)
  const lcaTeamB = jitter([44, 55, 41, 67, 22, 43, 21, 41, 56, 27, 43, 38, 42, 35, 44], 32, 0.08)
  const lcaTeamC = jitter([30, 25, 36, 30, 45, 35, 64, 52, 59, 36, 39, 41, 37, 34, 40], 33, 0.08)

  const lcaTeamADataset: ChartDataset<'bar', MixedChartDataPoint[]> = {
    type: 'bar',
    label: 'TEAM A',
    data: lcaTeamA,
    backgroundColor: '#5b8def',
    borderRadius: 3,
    barPercentage: 0.45,
    order: 3,
  }

  const lcaTeamBDataset: ChartDataset<'line', MixedChartDataPoint[]> = {
    type: 'line',
    label: 'TEAM B',
    data: lcaTeamB,
    borderColor: '#34d399',
    backgroundColor: 'rgba(52, 211, 153, 0.22)',
    borderWidth: 2,
    pointRadius: 0,
    pointHoverRadius: 4,
    tension,
    fill: true,
    order: 2,
  }

  const lcaTeamCDataset: ChartDataset<'line', MixedChartDataPoint[]> = {
    type: 'line',
    label: 'TEAM C',
    data: lcaTeamC,
    borderColor: '#881337',
    backgroundColor: '#881337',
    borderWidth: 2.5,
    pointRadius: 0,
    pointHoverRadius: 4,
    tension,
    fill: false,
    order: 1,
  }

  // 4. Line Scatter Chart (Scatter points + linear trendline)
  const scatterPoints = jitterScatter(
    [
      { x: 1.0, y: 2.1 },
      { x: 1.2, y: 2.1 },
      { x: 1.3, y: 2.1 },
      { x: 1.7, y: 2.4 },
      { x: 2.3, y: 3.7 },
      { x: 2.6, y: 4.1 },
      { x: 3.0, y: 5.4 },
      { x: 3.3, y: 5.8 },
      { x: 3.9, y: 6.0 },
      { x: 4.6, y: 6.7 },
      { x: 4.9, y: 8.1 },
      { x: 5.2, y: 9.4 },
      { x: 7.1, y: 7.1 },
      { x: 9.2, y: 8.4 },
    ],
    41,
  )
  const trendLine: ScatterPoint[] = [
    { x: 1.0, y: 2.0 },
    { x: 10.0, y: 11.0 },
  ]

  const observationsDataset: ChartDataset<'line', MixedChartDataPoint[]> = {
    type: 'line',
    label: 'Observations',
    data: scatterPoints,
    showLine: false,
    backgroundColor: '#5b8def',
    borderColor: '#5b8def',
    pointRadius: 4,
    pointHoverRadius: 6,
  }

  const trendlineDataset: ChartDataset<'line', MixedChartDataPoint[]> = {
    type: 'line',
    label: 'Trendline',
    data: trendLine,
    borderColor: '#9b5de5',
    backgroundColor: '#9b5de5',
    borderWidth: 2.5,
    pointRadius: 0,
    pointHoverRadius: 4,
    tension: 0,
    fill: false,
  }

  return [
    {
      id: 'line-column',
      title: 'Line & Column Chart',
      subtitle: 'Traffic sources combining Website Blog columns with Social Media line',
      badge: 'Dual Axis · 2 Series',
      exportName: 'line-column-chart',
      kind: 'bar',
      data: {
        labels: lcLabels,
        datasets: [blogDataset, socialDataset],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          title: {
            display: true,
            text: 'Traffic Sources',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 10 },
          },
          legend: {
            display: true,
            position: 'bottom',
            labels: {
              color: tickColor.value,
              boxWidth: 12,
              boxHeight: 3,
              padding: 16,
              usePointStyle: false,
              font: { size: 11, weight: 500 },
            },
          },
          tooltip: {
            backgroundColor: isDark.value ? '#18181b' : '#09090b',
            titleColor: '#fafafa',
            bodyColor: '#d4d4d8',
            padding: 10,
            cornerRadius: 8,
          },
          lineBadgeLabels: {
            enabled: true,
            datasetIndex: 1,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: {
              color: tickColor.value,
              autoSkip: false,
              maxRotation: 0,
              font: { size: 10 },
            },
          },
          y: {
            type: 'linear',
            position: 'left',
            min: 0,
            max: 800,
            title: {
              display: true,
              text: 'Website Blog',
              color: tickColor.value,
              font: { size: 11, weight: 600 },
            },
            grid: {
              display: showGrid.value,
              color: gridColor.value,
            },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 100,
              font: { size: 10 },
            },
          },
          y1: {
            type: 'linear',
            position: 'right',
            min: 5,
            max: 45,
            title: {
              display: true,
              text: 'Social Media',
              color: tickColor.value,
              font: { size: 11, weight: 600 },
            },
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 5,
              font: { size: 10 },
            },
          },
        },
      },
      plugins: [lineBadgePlugin],
    },
    {
      id: 'line-area',
      title: 'Line & Area Chart',
      subtitle: 'Smooth dual-axis comparison with shaded area fill on Series A',
      badge: 'Area + Line · Dual Axis',
      exportName: 'line-area-chart',
      kind: 'line',
      data: {
        labels: laLabels,
        datasets: [teamADataset, teamBDataset],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: {
              color: tickColor.value,
              boxWidth: 12,
              boxHeight: 2,
              padding: 16,
              usePointStyle: false,
              font: { size: 11, weight: 500 },
            },
          },
          tooltip: {
            backgroundColor: isDark.value ? '#18181b' : '#09090b',
            titleColor: '#fafafa',
            bodyColor: '#d4d4d8',
            padding: 10,
            cornerRadius: 8,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: {
              color: tickColor.value,
              font: { size: 10 },
            },
          },
          y: {
            type: 'linear',
            position: 'left',
            min: 25,
            max: 55,
            title: {
              display: true,
              text: 'Series A',
              color: tickColor.value,
              font: { size: 11, weight: 600 },
            },
            grid: {
              display: showGrid.value,
              color: gridColor.value,
            },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 5,
              font: { size: 10 },
            },
          },
          y1: {
            type: 'linear',
            position: 'right',
            min: 35,
            max: 95,
            title: {
              display: true,
              text: 'Series B',
              color: tickColor.value,
              font: { size: 11, weight: 600 },
            },
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 10,
              font: { size: 10 },
            },
          },
        },
      },
    },
    {
      id: 'line-column-area',
      title: 'Line & Column Area Chart',
      subtitle: 'Multi-series composite combining columns, shaded area, and trend line',
      badge: '3 Series · Composite',
      exportName: 'line-column-area-chart',
      kind: 'bar',
      data: {
        labels: lcaLabels,
        datasets: [lcaTeamADataset, lcaTeamBDataset, lcaTeamCDataset],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: {
              color: tickColor.value,
              boxWidth: 12,
              boxHeight: 2,
              padding: 16,
              usePointStyle: false,
              font: { size: 11, weight: 500 },
            },
          },
          tooltip: {
            backgroundColor: isDark.value ? '#18181b' : '#09090b',
            titleColor: '#fafafa',
            bodyColor: '#d4d4d8',
            padding: 10,
            cornerRadius: 8,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: {
              color: tickColor.value,
              autoSkip: false,
              maxRotation: 0,
              font: { size: 10 },
            },
          },
          y: {
            type: 'linear',
            min: 0,
            max: 70,
            title: {
              display: true,
              text: 'Points',
              color: tickColor.value,
              font: { size: 11, weight: 600 },
            },
            grid: {
              display: showGrid.value,
              color: gridColor.value,
            },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 10,
              font: { size: 10 },
            },
          },
        },
      },
    },
    {
      id: 'line-scatter',
      title: 'Line Scatter Chart',
      subtitle: 'Discrete observation scatter plotted alongside a linear regression line',
      badge: 'Scatter + Trendline',
      exportName: 'line-scatter-chart',
      kind: 'line',
      data: {
        datasets: [observationsDataset, trendlineDataset],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'nearest',
          intersect: true,
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            backgroundColor: isDark.value ? '#18181b' : '#09090b',
            titleColor: '#fafafa',
            bodyColor: '#d4d4d8',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label(ctx: TooltipItem<'line'>) {
                const raw = ctx.raw
                if (isScatterPoint(raw)) {
                  return `${ctx.dataset.label ?? ''}: (${raw.x}, ${raw.y})`
                }
                return `${ctx.dataset.label ?? ''}: ${String(raw ?? '')}`
              },
            },
          },
        },
        scales: {
          x: {
            type: 'linear',
            min: 0,
            max: 12,
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: {
              color: tickColor.value,
              stepSize: 1,
              font: { size: 10 },
              callback(v) {
                return Number(v).toFixed(1)
              },
            },
          },
          y: {
            type: 'linear',
            min: 2,
            max: 11,
            grid: {
              display: showGrid.value,
              color: gridColor.value,
            },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 1,
              font: { size: 10 },
              callback(v) {
                return Number(v).toFixed(2)
              },
            },
          },
        },
      },
    },
  ]
})

function asBarData(data: MixedCardConfig['data']): ChartData<'bar'> {
  return data as ChartData<'bar'>
}

function asBarOptions(options: MixedCardConfig['options']): ChartOptions<'bar'> {
  return options as ChartOptions<'bar'>
}

function asBarPlugins(plugins?: MixedCardConfig['plugins']): Plugin<'bar'>[] {
  return (plugins ?? []) as Plugin<'bar'>[]
}

function asLineData(data: MixedCardConfig['data']): ChartData<'line'> {
  return data as ChartData<'line'>
}

function asLineOptions(options: MixedCardConfig['options']): ChartOptions<'line'> {
  return options as ChartOptions<'line'>
}

function asLinePlugins(plugins?: MixedCardConfig['plugins']): Plugin<'line'>[] {
  return (plugins ?? []) as Plugin<'line'>[]
}
</script>

<template>
  <div class="space-y-6">
    <!-- Controls & Quick Stats Bar -->
    <div
      class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-(--border-default) bg-(--bg-surface) px-5 py-3.5"
    >
      <div class="flex flex-wrap items-center gap-2">
        <UBadge color="primary" variant="soft" size="sm">4 Mixed Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Bar, Line, Area & Scatter</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Dual Y-Axes</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="mode in ['smooth', 'crisp'] as const"
            :key="mode"
            size="xs"
            :variant="lineTension === mode ? 'soft' : 'ghost'"
            :color="lineTension === mode ? 'primary' : 'neutral'"
            @click="lineTension = mode"
          >
            {{ mode.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="showLineBadges ? 'soft' : 'outline'"
          :color="showLineBadges ? 'primary' : 'neutral'"
          icon="i-lucide-tag"
          @click="showLineBadges = !showLineBadges"
        >
          Badges
        </UButton>

        <UButton
          size="xs"
          :variant="showGrid ? 'soft' : 'outline'"
          :color="showGrid ? 'primary' : 'neutral'"
          icon="i-lucide-grid-3x3"
          @click="showGrid = !showGrid"
        >
          Grid
        </UButton>

        <UButton
          size="xs"
          variant="outline"
          color="neutral"
          icon="i-lucide-shuffle"
          @click="seedOffset++"
        >
          Shuffle Data
        </UButton>
      </div>
    </div>

    <!-- 2-Column Responsive Chart Grid -->
    <div class="grid gap-6 lg:grid-cols-2">
      <div
        v-for="card in chartCards"
        :key="card.id"
        :ref="(el) => setCardRef(card.id, el)"
        class="flex flex-col rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 shadow-xs transition-colors hover:border-(--border-strong,var(--border-default))"
      >
        <div class="mb-4 flex items-start justify-between gap-3">
          <div class="min-w-0 space-y-0.5">
            <div class="flex items-center gap-2">
              <h2 class="truncate text-sm font-semibold text-(--fg-primary)">
                {{ card.title }}
              </h2>
              <UBadge color="neutral" variant="subtle" size="xs">
                {{ card.badge }}
              </UBadge>
            </div>
            <p class="truncate text-xs text-(--fg-muted)">
              {{ card.subtitle }}
            </p>
          </div>

          <div class="flex shrink-0 items-center gap-1">
            <UButton
              size="xs"
              variant="ghost"
              color="neutral"
              icon="i-lucide-image"
              :aria-label="`Download ${card.title} as PNG`"
              @click="exportChartCanvasPng(cardRefs[card.id], `viper-${card.exportName}`, isDark)"
            >
              PNG
            </UButton>
            <UButton
              size="xs"
              variant="ghost"
              color="neutral"
              icon="i-lucide-file-code"
              :aria-label="`Download ${card.title} as SVG`"
              @click="exportChartCanvasSvg(cardRefs[card.id], `viper-${card.exportName}`, isDark)"
            >
              SVG
            </UButton>
          </div>
        </div>

        <ClientOnly>
          <div class="relative h-80 w-full min-w-0 overflow-hidden">
            <Bar
              v-if="card.kind === 'bar'"
              :data="asBarData(card.data)"
              :options="asBarOptions(card.options)"
              :plugins="asBarPlugins(card.plugins)"
            />
            <Line
              v-else
              :data="asLineData(card.data)"
              :options="asLineOptions(card.options)"
              :plugins="asLinePlugins(card.plugins)"
            />
          </div>
          <template #fallback>
            <AppLoadingSkeleton preset="chart" />
          </template>
        </ClientOnly>
      </div>
    </div>
  </div>
</template>
