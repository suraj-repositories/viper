<script setup lang="ts">
import {
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  type ChartData,
  type ChartOptions,
  type Plugin,
  type TooltipItem,
} from 'chart.js'
import { Line } from 'vue-chartjs'

ChartJS.register(LinearScale, PointElement, LineElement, Filler, Title, Tooltip, Legend)

type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly (infer U)[]
    ? readonly DeepPartial<U>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T

interface RangeBandPoint {
  label: string
  min: number
  max: number
  actual?: number | null
  forecast?: number | null
}

interface RangeAreaSeriesConfig {
  points: RangeBandPoint[]
  fillColor: string
  lineColor?: string
  forecastColor?: string
}

interface RangeAreaPluginOptions {
  seriesList: RangeAreaSeriesConfig[]
}

declare module 'chart.js' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface PluginOptionsByType<TType> {
    rangeArea?: RangeAreaPluginOptions
  }
}

interface RangeAreaCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  kind: 'basic' | 'combo'
  bands: RangeBandPoint[]
  data: ChartData<'line'>
  options: ChartOptions<'line'>
  plugins?: Plugin<'line'>[]
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const gridColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'))
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const showGrid = ref(true)
const showBandFill = ref(true)
const curveSmoothness = ref<'smooth' | 'crisp'>('smooth')
const seedOffset = ref(0)

const tensionVal = computed(() => (curveSmoothness.value === 'smooth' ? 0.42 : 0))

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function jitterBand(
  items: RangeBandPoint[],
  seedBase: number,
  spread = 0.08,
  minClamp?: number,
  maxClamp?: number,
): RangeBandPoint[] {
  if (seedOffset.value === 0) return items
  return items.map((pt, idx) => {
    const r = (salt: number) => {
      const x =
        Math.sin((seedBase + seedOffset.value * 29 + idx * 11 + salt) * 9301 + 49297) * 233280
      return (x - Math.floor(x)) * 2 - 1
    }
    const clamp = (n: number) => {
      let v = n
      if (minClamp != null) v = Math.max(minClamp, v)
      if (maxClamp != null) v = Math.min(maxClamp, v)
      return Number(v.toFixed(1))
    }

    const deltaMin = r(1) * Math.max(1.5, Math.abs(pt.min) * spread + 1.5)
    const deltaMax = r(2) * Math.max(1.5, Math.abs(pt.max) * spread + 1.5)
    const min = clamp(pt.min + deltaMin)
    const max = clamp(Math.max(min + 2, pt.max + deltaMax))

    const actual =
      pt.actual != null ? clamp(pt.actual + r(3) * Math.abs(pt.actual) * spread) : pt.actual
    const forecast =
      pt.forecast != null ? clamp(pt.forecast + r(4) * Math.abs(pt.forecast) * spread) : pt.forecast

    return { ...pt, min, max, actual, forecast }
  })
}

// Custom Canvas renderer for closed min-to-max range polygons & optional center/forecast lines
const rangeAreaPlugin: Plugin<'line'> = {
  id: 'rangeAreaRenderer',
  beforeDatasetsDraw(chart) {
    const cfg: DeepPartial<RangeAreaPluginOptions> | undefined = chart.options.plugins?.rangeArea
    if (!cfg?.seriesList?.length || !showBandFill.value) return

    const { ctx, scales } = chart
    const xScale = scales.x
    const yScale = scales.y
    if (!xScale || !yScale) return

    ctx.save()

    cfg.seriesList.forEach((s) => {
      const pts = s?.points
      if (!pts?.length || !s?.fillColor) return

      const validIndices = pts
        .map((p, idx) => (p && p.min != null && p.max != null ? idx : -1))
        .filter((idx) => idx >= 0)

      if (validIndices.length < 2) return

      ctx.beginPath()
      validIndices.forEach((idx, k) => {
        const p = pts[idx]
        if (!p || p.max == null) return
        const px = xScale.getPixelForValue(idx)
        const pyMax = yScale.getPixelForValue(p.max)
        if (k === 0) ctx.moveTo(px, pyMax)
        else ctx.lineTo(px, pyMax)
      })

      for (let k = validIndices.length - 1; k >= 0; k--) {
        const idx = validIndices[k]!
        const p = pts[idx]
        if (!p || p.min == null) return
        const px = xScale.getPixelForValue(idx)
        const pyMin = yScale.getPixelForValue(p.min)
        ctx.lineTo(px, pyMin)
      }

      ctx.closePath()
      ctx.fillStyle = s.fillColor
      ctx.fill()
    })

    ctx.restore()
  },

  afterDatasetsDraw(chart) {
    const cfg: DeepPartial<RangeAreaPluginOptions> | undefined = chart.options.plugins?.rangeArea
    if (!cfg?.seriesList?.length) return

    const { ctx, scales } = chart
    const xScale = scales.x
    const yScale = scales.y
    if (!xScale || !yScale) return

    ctx.save()

    cfg.seriesList.forEach((s) => {
      const pts = s?.points
      if (!pts?.length) return

      // Solid actual line
      if (s?.lineColor) {
        ctx.strokeStyle = s.lineColor
        ctx.lineWidth = 2
        ctx.setLineDash([])
        ctx.beginPath()
        let started = false
        pts.forEach((p, idx) => {
          if (!p || p.min == null || p.max == null || p.actual === null) {
            started = false
            return
          }
          const val = p.actual ?? (p.min + p.max) / 2
          const px = xScale.getPixelForValue(idx)
          const py = yScale.getPixelForValue(val)
          if (!started) {
            ctx.moveTo(px, py)
            started = true
          } else {
            ctx.lineTo(px, py)
          }
        })
        ctx.stroke()
      }

      // Dashed forecast line
      if (s?.forecastColor) {
        const forecastPts = pts
          .map((p, idx) => ({ idx, val: p?.forecast }))
          .filter((item): item is { idx: number; val: number } => item.val != null)

        if (forecastPts.length >= 2) {
          ctx.strokeStyle = s.forecastColor
          ctx.lineWidth = 1.8
          ctx.setLineDash([3, 3])
          ctx.beginPath()
          forecastPts.forEach((fp, k) => {
            const px = xScale.getPixelForValue(fp.idx)
            const py = yScale.getPixelForValue(fp.val)
            if (k === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          })
          ctx.stroke()
          ctx.setLineDash([])
        }
      }
    })

    ctx.restore()
  },
}

const chartCards = computed<RangeAreaCardConfig[]>(() => {
  const tension = tensionVal.value

  // 1. Basic Range Area (New York Temperature all year round)
  const nyTempBase: RangeBandPoint[] = [
    { label: 'Jan', min: -2.5, max: 3.8 },
    { label: 'Feb', min: -1.5, max: 5.5 },
    { label: 'Mar', min: 3.2, max: 10.1 },
    { label: 'Apr', min: 8.5, max: 16.0 },
    { label: 'May', min: 13.8, max: 21.8 },
    { label: 'Jun', min: 18.2, max: 26.0 },
    { label: 'Jul', min: 20.8, max: 28.8 },
    { label: 'Aug', min: 20.8, max: 27.6 },
    { label: 'Sep', min: 16.5, max: 23.8 },
    { label: 'Oct', min: 11.2, max: 17.8 },
    { label: 'Nov', min: 6.2, max: 11.8 },
    { label: 'Dec', min: 0.8, max: 6.2 },
  ]
  const nyTemp = jitterBand(nyTempBase, 11, 0.08, -6, 32)

  // 2. Combo Range Area (Range Area with Forecast Line - Team A & Team B, Jan..Oct)
  const months10 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']
  const teamABase: RangeBandPoint[] = [
    { label: 'Jan', min: 3100, max: 3350, actual: 3250, forecast: null },
    { label: 'Feb', min: 4200, max: 5150, actual: 4850, forecast: null },
    { label: 'Mar', min: 3850, max: 4850, actual: 4250, forecast: null },
    { label: 'Apr', min: 3400, max: 3850, actual: 3650, forecast: null },
    { label: 'May', min: 5000, max: 5850, actual: 5400, forecast: null },
    { label: 'Jun', min: 5300, max: 6650, actual: 5850, forecast: null },
    { label: 'Jul', min: 4450, max: 4550, actual: 4500, forecast: null },
    { label: 'Aug', min: 2050, max: 2850, actual: 2400, forecast: 2400 },
    { label: 'Sep', min: 0, max: 0, actual: null, forecast: 2050 },
    { label: 'Oct', min: 0, max: 0, actual: null, forecast: 1450 },
  ]
  const teamBBase: RangeBandPoint[] = [
    { label: 'Jan', min: 1050, max: 1800, actual: 1450, forecast: null },
    { label: 'Feb', min: 1150, max: 1700, actual: 1650, forecast: null },
    { label: 'Mar', min: 880, max: 2880, actual: 1850, forecast: null },
    { label: 'Apr', min: 1380, max: 2650, actual: 2150, forecast: null },
    { label: 'May', min: 2550, max: 3820, actual: 3000, forecast: null },
    { label: 'Jun', min: 480, max: 1620, actual: 980, forecast: null },
    { label: 'Jul', min: 1850, max: 2250, actual: 2020, forecast: null },
    { label: 'Aug', min: 980, max: 1420, actual: 1220, forecast: 1220 },
    { label: 'Sep', min: 0, max: 0, actual: null, forecast: 1750 },
    { label: 'Oct', min: 0, max: 0, actual: null, forecast: 1920 },
  ]

  const teamA = jitterBand(teamABase, 21, 0.06, 0, 7000)
  const teamB = jitterBand(teamBBase, 22, 0.07, 0, 7000)

  // Mask out Sep/Oct band fill for Combo Range Area so only forecast lines extend there
  const teamABand = teamA.map((p, idx) => (idx <= 7 ? p : { ...p, min: NaN, max: NaN }))
  const teamBBand = teamB.map((p, idx) => (idx <= 7 ? p : { ...p, min: NaN, max: NaN }))

  return [
    {
      id: 'basic-range-area',
      title: 'Basic Range Area',
      subtitle: 'Monthly minimum and maximum temperature envelope across the year',
      badge: '12 Months · °C',
      exportName: 'basic-range-area-chart',
      kind: 'basic',
      bands: nyTemp,
      data: {
        labels: nyTemp.map((d) => d.label),
        datasets: [
          {
            label: 'Max Temp',
            data: nyTemp.map((d) => d.max),
            borderColor: 'transparent',
            backgroundColor: 'transparent',
            pointRadius: 0,
            pointHoverRadius: 4,
            tension,
          },
          {
            label: 'Min Temp',
            data: nyTemp.map((d) => d.min),
            borderColor: 'transparent',
            backgroundColor: 'transparent',
            pointRadius: 0,
            pointHoverRadius: 4,
            tension,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          title: {
            display: true,
            text: 'New York Temperature (all year round)',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 10 },
          },
          legend: { display: false },
          tooltip: {
            backgroundColor: isDark.value ? '#18181b' : '#09090b',
            titleColor: '#fafafa',
            bodyColor: '#d4d4d8',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label(ctx: TooltipItem<'line'>) {
                const pt = nyTemp[ctx.dataIndex]
                if (!pt) return ''
                return ctx.datasetIndex === 0 ? `High: ${pt.max}°C` : `Low: ${pt.min}°C`
              },
            },
          },
          rangeArea: {
            seriesList: [
              {
                points: nyTemp,
                fillColor: 'rgba(91, 141, 239, 0.62)',
              },
            ],
          },
        },
        scales: {
          x: {
            type: 'category',
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: {
              color: tickColor.value,
              font: { size: 10 },
            },
          },
          y: {
            type: 'linear',
            min: -5,
            max: 30,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 5,
              font: { size: 10 },
              callback: (v) => `${Number(v)}°C`,
            },
          },
        },
      },
      plugins: [rangeAreaPlugin],
    },
    {
      id: 'combo-range-area',
      title: 'Combo Range Area',
      subtitle: 'Range envelopes paired with actual solid lines and dashed forecast projections',
      badge: 'Team A & B · Forecast',
      exportName: 'combo-range-area-chart',
      kind: 'combo',
      bands: teamA,
      data: {
        labels: months10,
        datasets: [
          {
            label: 'Team A',
            data: teamA.map((d) => d.actual ?? d.forecast ?? null),
            borderColor: '#10b981',
            backgroundColor: '#10b981',
            pointRadius: 0,
            pointHoverRadius: 4,
            tension,
          },
          {
            label: 'Team B',
            data: teamB.map((d) => d.actual ?? d.forecast ?? null),
            borderColor: '#4f7df3',
            backgroundColor: '#4f7df3',
            pointRadius: 0,
            pointHoverRadius: 4,
            tension,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          title: {
            display: true,
            text: 'Range Area with Forecast Line (Combo)',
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
              font: { size: 11, weight: 500 },
            },
          },
          tooltip: {
            backgroundColor: isDark.value ? '#18181b' : '#09090b',
            titleColor: '#fafafa',
            bodyColor: '#d4d4d8',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label(ctx: TooltipItem<'line'>) {
                const idx = ctx.dataIndex
                const a = teamA[idx]
                const b = teamB[idx]
                if (ctx.datasetIndex === 0 && a) {
                  if (a.actual != null && idx <= 7) {
                    return `Team A: ${a.actual} (Range: ${a.min}–${a.max})`
                  }
                  return `Team A Forecast: ${a.forecast ?? '—'}`
                }
                if (ctx.datasetIndex === 1 && b) {
                  if (b.actual != null && idx <= 7) {
                    return `Team B: ${b.actual} (Range: ${b.min}–${b.max})`
                  }
                  return `Team B Forecast: ${b.forecast ?? '—'}`
                }
                return ''
              },
            },
          },
          rangeArea: {
            seriesList: [
              {
                points: teamABand,
                fillColor: 'rgba(16, 185, 129, 0.24)',
                lineColor: '#10b981',
                forecastColor: '#10b981',
              },
              {
                points: teamBBand,
                fillColor: 'rgba(79, 125, 243, 0.2)',
                lineColor: '#4f7df3',
                forecastColor: '#4f7df3',
              },
            ],
          },
        },
        scales: {
          x: {
            type: 'category',
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: {
              color: tickColor.value,
              font: { size: 10 },
            },
          },
          y: {
            type: 'linear',
            min: 0,
            max: 7000,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 1000,
              font: { size: 10 },
            },
          },
        },
      },
      plugins: [rangeAreaPlugin],
    },
  ]
})
</script>

<template>
  <div class="space-y-6">
    <!-- Controls & Quick Stats Bar -->
    <div
      class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-(--border-default) bg-(--bg-surface) px-5 py-3.5"
    >
      <div class="flex flex-wrap items-center gap-2">
        <UBadge color="primary" variant="soft" size="sm">2 Range Area Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Min–Max Envelopes</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Forecast Combo</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="mode in ['smooth', 'crisp'] as const"
            :key="mode"
            size="xs"
            :variant="curveSmoothness === mode ? 'soft' : 'ghost'"
            :color="curveSmoothness === mode ? 'primary' : 'neutral'"
            @click="curveSmoothness = mode"
          >
            {{ mode.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="showBandFill ? 'soft' : 'outline'"
          :color="showBandFill ? 'primary' : 'neutral'"
          icon="i-lucide-layers"
          @click="showBandFill = !showBandFill"
        >
          Range Fill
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
              <UBadge color="neutral" variant="subtle" size="xs" class="shrink-0">
                {{ card.badge }}
              </UBadge>
            </div>
            <p class="line-clamp-1 text-xs text-(--fg-muted)">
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
            <Line
              :key="`${card.id}-${showGrid}-${showBandFill}-${curveSmoothness}-${seedOffset}-${isDark}`"
              :data="card.data"
              :options="card.options"
              :plugins="card.plugins"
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
