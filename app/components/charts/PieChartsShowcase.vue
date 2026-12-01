<script setup lang="ts">
import {
  ArcElement,
  Chart as ChartJS,
  Legend,
  Title,
  Tooltip,
  type ChartData,
  type ChartDataset,
  type ChartOptions,
  type Color,
  type Plugin,
} from 'chart.js'
import { Doughnut, Pie } from 'vue-chartjs'

ChartJS.register(ArcElement, Title, Tooltip, Legend)

type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly (infer U)[]
    ? readonly DeepPartial<U>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T

type PieOrDoughnut = 'pie' | 'doughnut'

interface SliceLabelsOptions {
  textColor?: string
  labelRadiusRatio?: number
  prefixLabels?: string[]
  showSlicePct?: boolean
  centerTitle?: string
  centerValue?: string
}

declare module 'chart.js' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface PluginOptionsByType<TType> {
    sliceLabels?: SliceLabelsOptions
  }

  interface ChartDatasetPropertiesByType<TType, TData, TLabel> {
    rotation?: number
    circumference?: number
  }
}

interface PieCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  kind: 'pie' | 'donut' | 'monochrome' | 'gradient-donut' | 'semi-donut' | 'pattern-donut'
  compact?: boolean
  data: ChartData<'pie'> | ChartData<'doughnut'>
  options: ChartOptions<'pie'> | ChartOptions<'doughnut'>
  plugins?: Plugin<'pie'>[] | Plugin<'doughnut'>[]
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const showPercentages = ref(true)
const sliceSpacing = ref<'none' | 'clean' | 'wide'>('clean')
const donutThickness = ref<'thin' | 'md' | 'thick'>('md')
const seedOffset = ref(0)

const borderWidthVal = computed(() => {
  if (sliceSpacing.value === 'none') return 0
  if (sliceSpacing.value === 'wide') return 3.5
  return 2
})

const cutoutVal = computed(() => {
  if (donutThickness.value === 'thin') return '74%'
  if (donutThickness.value === 'thick') return '48%'
  return '62%'
})

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function rgba(rgb: string, alpha = 0.56): string {
  return `rgba(${rgb}, ${alpha})`
}

function jitterValues(values: number[], seedBase: number, min = 5): number[] {
  if (seedOffset.value === 0) return values
  return values.map((v, idx) => {
    const x = Math.sin((seedBase + seedOffset.value * 29 + idx * 11) * 9301 + 49297) * 233280
    const rand = (x - Math.floor(x)) * 2 - 1
    return Math.max(min, Math.round(v * (1 + rand * 0.14)))
  })
}

function makeSlicePattern(
  variant: 'stripes-diag' | 'dots' | 'stripes-horiz' | 'grid' | 'stripes-rev',
  strokeRgba: string,
  bgRgba: string,
): CanvasPattern | string {
  if (typeof document === 'undefined') return bgRgba
  const size = 10
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return bgRgba

  ctx.fillStyle = bgRgba
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = strokeRgba
  ctx.fillStyle = strokeRgba
  ctx.lineWidth = 1.4

  if (variant === 'stripes-diag') {
    ctx.beginPath()
    ctx.moveTo(0, size)
    ctx.lineTo(size, 0)
    ctx.stroke()
  } else if (variant === 'dots') {
    ctx.beginPath()
    ctx.arc(2.5, 2.5, 1.35, 0, Math.PI * 2)
    ctx.arc(7.5, 7.5, 1.35, 0, Math.PI * 2)
    ctx.fill()
  } else if (variant === 'stripes-horiz') {
    ctx.beginPath()
    ctx.moveTo(0, 3)
    ctx.lineTo(size, 3)
    ctx.moveTo(0, 8)
    ctx.lineTo(size, 8)
    ctx.stroke()
  } else if (variant === 'grid') {
    ctx.beginPath()
    ctx.moveTo(5, 0)
    ctx.lineTo(5, size)
    ctx.moveTo(0, 5)
    ctx.lineTo(size, 5)
    ctx.stroke()
  } else if (variant === 'stripes-rev') {
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(size, size)
    ctx.stroke()
  }

  return ctx.createPattern(canvas, 'repeat') ?? bgRgba
}

const sliceLabelsPlugin: Plugin<PieOrDoughnut> = {
  id: 'sliceLabelsPlugin',
  afterDatasetsDraw(chart) {
    const cfg = chart.options.plugins?.sliceLabels
    if (!cfg) return

    const meta = chart.getDatasetMeta(0)
    const ds = chart.data.datasets[0]
    if (!meta || !ds) return

    const values = ds.data.map((n) => (typeof n === 'number' ? n : Number(n) || 0))
    const total = values.reduce((acc, n) => acc + n, 0) || 1
    const { ctx, chartArea } = chart

    ctx.save()

    if (showPercentages.value && cfg.showSlicePct !== false) {
      meta.data.forEach((element, idx: number) => {
        const arc = element as ArcElement
        if (!('startAngle' in arc)) return

        const val = values[idx] ?? 0
        const pct = ((val / total) * 100).toFixed(1)
        if (Number(pct) < 4) return

        const midAngle = (arc.startAngle + arc.endAngle) / 2
        const rMid =
          cfg.labelRadiusRatio != null
            ? arc.innerRadius + (arc.outerRadius - arc.innerRadius) * cfg.labelRadiusRatio
            : (arc.innerRadius + arc.outerRadius) / 2

        const x = arc.x + Math.cos(midAngle) * rMid
        const y = arc.y + Math.sin(midAngle) * rMid

        const rawPrefix = cfg.prefixLabels?.[idx]
        const prefixLabel = typeof rawPrefix === 'string' ? rawPrefix : undefined

        ctx.fillStyle = cfg.textColor ?? (isDark.value ? '#f4f4f5' : '#1e293b')
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'

        if (prefixLabel) {
          ctx.font = '700 9.5px sans-serif'
          ctx.fillText(prefixLabel, x, y - 5.5)
          ctx.font = '600 9px sans-serif'
          ctx.fillText(`${pct}%`, x, y + 5.5)
        } else {
          ctx.font = '700 10px sans-serif'
          ctx.fillText(`${pct}%`, x, y)
        }
      })
    }

    if (cfg.centerTitle || cfg.centerValue) {
      const cx = chartArea ? (chartArea.left + chartArea.right) / 2 : chart.width / 2
      const cy = chartArea ? (chartArea.top + chartArea.bottom) / 2 : chart.height / 2

      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      if (cfg.centerTitle) {
        ctx.fillStyle = tickColor.value
        ctx.font = '500 12px sans-serif'
        ctx.fillText(cfg.centerTitle, cx, cy - 11)
      }

      if (cfg.centerValue) {
        ctx.fillStyle = isDark.value ? '#fafafa' : '#18181b'
        ctx.font = '700 18px sans-serif'
        ctx.fillText(cfg.centerValue, cx, cy + 10)
      }
    }

    ctx.restore()
  },
}

const chartCards = computed<PieCardConfig[]>(() => {
  const bw = borderWidthVal.value
  const sliceBorder = isDark.value ? '#18181b' : '#ffffff'
  const cutout = cutoutVal.value
  const sliceLabelInk = isDark.value ? '#f4f4f5' : '#1e293b'

  // 1. Simple Pie Chart (Pretty half-transparent jewel/pastel palette)
  const teamBase = [24.9, 31.1, 7.3, 24.3, 12.4]
  const teamVals = jitterValues(teamBase, 11, 5)
  const teamLabels = ['Team A', 'Team B', 'Team C', 'Team D', 'Team E']
  const teamRgb = [
    '79, 125, 243', // cornflower blue
    '124, 58, 237', // royal violet
    '52, 211, 153', // mint emerald
    '225, 90, 132', // rose berry
    '51, 65, 85', // slate ink
  ]
  const teamFills = teamRgb.map((c) => rgba(c, 0.56))
  const teamBorders = teamRgb.map((c) => rgba(c, 0.92))

  // 2. Simple Donut Chart
  const donutBase = [25.6, 32.0, 23.8, 9.9, 8.7]
  const donutVals = jitterValues(donutBase, 21, 5)
  const seriesLabels = ['series-1', 'series-2', 'series-3', 'series-4', 'series-5']
  const seriesRgb = [
    '91, 141, 239', // sky blue
    '139, 92, 246', // lavender violet
    '245, 158, 11', // warm amber
    '16, 185, 129', // jade green
    '56, 189, 248', // cyan sky
  ]
  const donutFills = seriesRgb.map((c) => rgba(c, 0.56))
  const donutBorders = seriesRgb.map((c) => rgba(c, 0.92))

  // 3. Monochrome Pie Chart (Soft half-transparent sky/azure steps)
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const dayBase = [12.7, 7.6, 22.3, 27.9, 20.8, 8.6]
  const dayVals = jitterValues(dayBase, 31, 5)
  const monoRgb = [
    '14, 165, 233',
    '30, 155, 242',
    '56, 189, 248',
    '79, 178, 248',
    '110, 195, 250',
    '147, 210, 252',
  ]
  const monoFills = monoRgb.map((c) => rgba(c, 0.58))
  const monoBorders = monoRgb.map((c) => rgba(c, 0.92))

  // 4. Gradient Donut Pie Chart
  const gradItems = [
    { name: 'series-1', val: jitterValues([44], 41, 10)[0] ?? 44, rgb: '120, 140, 245' },
    { name: 'series-2', val: jitterValues([55], 42, 10)[0] ?? 55, rgb: '71, 85, 105' },
    { name: 'series-3', val: jitterValues([41], 43, 10)[0] ?? 41, rgb: '52, 211, 153' },
    { name: 'series-4', val: jitterValues([17], 44, 6)[0] ?? 17, rgb: '244, 114, 150' },
    { name: 'series-5', val: jitterValues([15], 45, 6)[0] ?? 15, rgb: '245, 158, 11' },
  ]

  // 5. Semi Donut Pie Chart
  const semiVals = jitterValues([25.6, 32.0, 23.8, 9.9, 8.7], 51, 5)
  const semiRgb = ['79, 125, 243', '139, 92, 246', '245, 158, 11', '56, 189, 248', '71, 85, 105']
  const semiFills = semiRgb.map((c) => rgba(c, 0.56))
  const semiBorders = semiRgb.map((c) => rgba(c, 0.92))

  // 6. Donut with Pattern Chart (Soft half-transparent pattern fills)
  const movieBase = [44, 55, 41, 17, 15]
  const movieVals = jitterValues(movieBase, 61, 6)
  const movieTotal = movieVals.reduce((s, n) => s + n, 0)
  const movieLabels = ['Comedy', 'Action', 'SciFi', 'Drama', 'Horror']
  const movieRgb = [
    '148, 163, 184', // cool mist gray
    '245, 158, 11', // warm amber
    '244, 114, 150', // soft rose
    '71, 85, 105', // slate
    '79, 125, 243', // periwinkle blue
  ]
  const moviePatterns = [
    makeSlicePattern('stripes-diag', rgba('100, 116, 139', 0.45), rgba('148, 163, 184', 0.24)),
    makeSlicePattern('dots', rgba('217, 119, 6', 0.55), rgba('245, 158, 11', 0.42)),
    makeSlicePattern('stripes-horiz', rgba('219, 39, 119', 0.52), rgba('244, 114, 150', 0.42)),
    makeSlicePattern('grid', rgba('30, 41, 59', 0.55), rgba('71, 85, 105', 0.45)),
    makeSlicePattern('stripes-rev', rgba('37, 99, 235', 0.55), rgba('79, 125, 243', 0.44)),
  ]
  const movieLegendColors = movieRgb.map((c) => rgba(c, 0.65))

  const baseTooltip = {
    backgroundColor: isDark.value ? '#18181b' : '#09090b',
    titleColor: '#fafafa',
    bodyColor: '#d4d4d8',
    padding: 10,
    cornerRadius: 8,
  }

  const simplePieDataset: ChartDataset<'pie', number[]> = {
    label: 'Share',
    data: teamVals,
    backgroundColor: teamFills,
    borderColor: teamBorders,
    borderWidth: bw,
  }

  const simpleDonutDataset: ChartDataset<'doughnut', number[]> = {
    label: 'Share',
    data: donutVals,
    backgroundColor: donutFills,
    borderColor: donutBorders,
    borderWidth: bw,
  }

  const monoPieDataset: ChartDataset<'pie', number[]> = {
    label: 'Activity',
    data: dayVals,
    backgroundColor: monoFills,
    borderColor: monoBorders,
    borderWidth: bw,
  }

  const gradDonutDataset: ChartDataset<'doughnut', number[]> = {
    label: 'Series',
    data: gradItems.map((g) => g.val),
    backgroundColor: gradItems.map((g) => rgba(g.rgb, 0.56)),
    borderColor: gradItems.map((g) => rgba(g.rgb, 0.92)),
    borderWidth: bw,
    rotation: -35,
  }

  const semiDonutDataset: ChartDataset<'doughnut', number[]> = {
    label: 'Share',
    data: semiVals,
    backgroundColor: semiFills,
    borderColor: semiBorders,
    borderWidth: bw,
    rotation: -90,
    circumference: 180,
  }

  const patternDonutDataset: ChartDataset<'doughnut', number[]> = {
    label: 'Votes',
    data: movieVals,
    backgroundColor: moviePatterns as unknown as Color[],
    borderColor: sliceBorder,
    borderWidth: bw,
  }

  return [
    {
      id: 'simple-pie',
      title: 'Simple Pie Chart',
      subtitle: 'Proportional team share breakdown with half-transparent segments',
      badge: '5 Teams · Pie',
      exportName: 'simple-pie-chart',
      kind: 'pie',
      data: {
        labels: teamLabels,
        datasets: [simplePieDataset],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: {
              color: tickColor.value,
              boxWidth: 11,
              boxHeight: 3,
              padding: 14,
              font: { size: 11, weight: 500 },
            },
          },
          tooltip: baseTooltip,
          sliceLabels: {
            textColor: sliceLabelInk,
            labelRadiusRatio: 0.62,
          },
        },
      },
      plugins: [sliceLabelsPlugin],
    },
    {
      id: 'simple-donut',
      title: 'Simple Donut Chart',
      subtitle: 'Hollow ring distribution across five series with soft translucent fill',
      badge: '5 Series · Donut',
      exportName: 'simple-donut-chart',
      kind: 'donut',
      data: {
        labels: seriesLabels,
        datasets: [simpleDonutDataset],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout,
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: {
              color: tickColor.value,
              boxWidth: 11,
              boxHeight: 3,
              padding: 14,
              font: { size: 11, weight: 500 },
            },
          },
          tooltip: baseTooltip,
          sliceLabels: {
            textColor: sliceLabelInk,
            labelRadiusRatio: 0.5,
          },
        },
      },
      plugins: [sliceLabelsPlugin],
    },
    {
      id: 'monochrome-pie',
      title: 'Monochrome Pie Chart',
      subtitle: 'Single-hue sky-blue progression across weekdays with inline labels',
      badge: '6 Days · Monochrome',
      exportName: 'monochrome-pie-chart',
      kind: 'monochrome',
      data: {
        labels: days,
        datasets: [monoPieDataset],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: 'Monochrome Pie',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 6 },
          },
          legend: { display: false },
          tooltip: baseTooltip,
          sliceLabels: {
            textColor: sliceLabelInk,
            labelRadiusRatio: 0.63,
            prefixLabels: days,
          },
        },
      },
      plugins: [sliceLabelsPlugin],
    },
    {
      id: 'gradient-donut',
      title: 'Gradient Donut Pie Chart',
      subtitle: 'Custom start-angle donut ring with value-annotated legend entries',
      badge: 'Custom Angle · Donut',
      exportName: 'gradient-donut-pie-chart',
      kind: 'gradient-donut',
      data: {
        labels: gradItems.map((g) => `${g.name} - ${g.val}`),
        datasets: [gradDonutDataset],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout,
        plugins: {
          title: {
            display: true,
            text: 'Gradient Donut With Custom Start-angle',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 6 },
          },
          legend: {
            display: true,
            position: 'bottom',
            labels: {
              color: tickColor.value,
              boxWidth: 11,
              boxHeight: 3,
              padding: 12,
              font: { size: 10.5, weight: 500 },
            },
          },
          tooltip: baseTooltip,
          sliceLabels: {
            showSlicePct: false,
          },
        },
      },
      plugins: [sliceLabelsPlugin],
    },
    {
      id: 'semi-donut',
      title: 'Semi Donut Pie Chart',
      subtitle: '180° half-ring gauge breakdown across five translucent series',
      badge: '180° Arc · Semi Donut',
      exportName: 'semi-donut-pie-chart',
      kind: 'semi-donut',
      compact: true,
      data: {
        labels: seriesLabels,
        datasets: [semiDonutDataset],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout,
        plugins: {
          legend: {
            display: true,
            position: 'right',
            labels: {
              color: tickColor.value,
              boxWidth: 11,
              boxHeight: 3,
              padding: 12,
              font: { size: 11, weight: 500 },
            },
          },
          tooltip: baseTooltip,
          sliceLabels: {
            textColor: sliceLabelInk,
            labelRadiusRatio: 0.5,
          },
        },
      },
      plugins: [sliceLabelsPlugin],
    },
    {
      id: 'pattern-donut',
      title: 'Donut with Pattern Chart',
      subtitle: 'Half-transparent textured segments for movie genres with centered total readout',
      badge: `Total ${movieTotal} · Patterns`,
      exportName: 'donut-with-pattern-chart',
      kind: 'pattern-donut',
      data: {
        labels: movieLabels,
        datasets: [patternDonutDataset],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout,
        plugins: {
          title: {
            display: true,
            text: 'Favourite Movie Type',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 6 },
          },
          legend: {
            display: true,
            position: 'right',
            labels: {
              color: tickColor.value,
              boxWidth: 11,
              boxHeight: 3,
              padding: 12,
              font: { size: 11, weight: 500 },
              generateLabels() {
                return movieLabels.map((lbl, i) => ({
                  text: lbl,
                  fillStyle: movieLegendColors[i] ?? rgba('79, 125, 243', 0.65),
                  strokeStyle: movieLegendColors[i] ?? rgba('79, 125, 243', 0.65),
                  lineWidth: 2,
                  hidden: false,
                  index: i,
                }))
              },
            },
          },
          tooltip: baseTooltip,
          sliceLabels: {
            textColor: sliceLabelInk,
            labelRadiusRatio: 0.5,
            centerTitle: 'Total',
            centerValue: `${movieTotal}`,
          },
        },
      },
      plugins: [sliceLabelsPlugin],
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
        <UBadge color="primary" variant="soft" size="sm">6 Pie & Donut Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Monochrome, Semi & Pattern</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Center Readouts</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="thick in ['thin', 'md', 'thick'] as const"
            :key="thick"
            size="xs"
            :variant="donutThickness === thick ? 'soft' : 'ghost'"
            :color="donutThickness === thick ? 'primary' : 'neutral'"
            @click="donutThickness = thick"
          >
            {{ thick.toUpperCase() }}
          </UButton>
        </div>

        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="gap in ['none', 'clean', 'wide'] as const"
            :key="gap"
            size="xs"
            :variant="sliceSpacing === gap ? 'soft' : 'ghost'"
            :color="sliceSpacing === gap ? 'primary' : 'neutral'"
            @click="sliceSpacing = gap"
          >
            {{ gap.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="showPercentages ? 'soft' : 'outline'"
          :color="showPercentages ? 'primary' : 'neutral'"
          icon="i-lucide-percent"
          @click="showPercentages = !showPercentages"
        >
          Labels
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
          <div
            class="relative w-full min-w-0 overflow-hidden"
            :class="card.compact ? 'h-64' : 'h-80'"
          >
            <Pie
              v-if="card.kind === 'pie' || card.kind === 'monochrome'"
              :key="`${card.id}-${showPercentages}-${sliceSpacing}-${donutThickness}-${seedOffset}-${isDark}`"
              :data="card.data as ChartData<'pie'>"
              :options="card.options as ChartOptions<'pie'>"
              :plugins="card.plugins as Plugin<'pie'>[]"
            />
            <Doughnut
              v-else
              :key="`doughnut-${card.id}-${showPercentages}-${sliceSpacing}-${donutThickness}-${seedOffset}-${isDark}`"
              :data="card.data as ChartData<'doughnut'>"
              :options="card.options as ChartOptions<'doughnut'>"
              :plugins="card.plugins as Plugin<'doughnut'>[]"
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
