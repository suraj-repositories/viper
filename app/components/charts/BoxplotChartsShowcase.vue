<script setup lang="ts">
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
  type ChartData,
  type ChartOptions,
  type Plugin,
  type Scale,
  type TooltipItem,
} from 'chart.js'
import { Bar } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

interface BoxStats {
  min: number
  q1: number
  median: number
  q3: number
  max: number
  outliers?: number[]
}

interface BoxplotCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  horizontal?: boolean
  data: ChartData<'bar'>
  options: ChartOptions<'bar'>
  plugins?: Plugin<'bar'>[]
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const gridColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'))
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const showGrid = ref(true)
const showMeanLine = ref(false)
const boxWidthRatio = ref<'sm' | 'md' | 'lg'>('md')
const seedOffset = ref(0)

const boxThickness = computed(() => {
  if (boxWidthRatio.value === 'sm') return 22
  if (boxWidthRatio.value === 'lg') return 42
  return 32
})

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function jitterBoxStats(
  items: BoxStats[],
  seedBase: number,
  minVal: number,
  maxVal: number,
): BoxStats[] {
  if (seedOffset.value === 0) return items
  return items.map((b, idx) => {
    const r = (offset: number) => {
      const x =
        Math.sin((seedBase + seedOffset.value * 29 + idx * 11 + offset) * 9301 + 49297) * 233280
      return (x - Math.floor(x)) * 2 - 1
    }
    const shift = Math.round(r(1) * 4)
    const clamp = (n: number) => Math.max(minVal, Math.min(maxVal, n))

    const min = clamp(Math.min(b.min + shift, b.q1 - 4))
    const q1 = clamp(Math.min(b.q1 + shift, b.median - 2))
    const median = clamp(b.median + shift)
    const q3 = clamp(Math.max(b.q3 + shift, median + 2))
    const max = clamp(Math.max(b.max + shift, q3 + 4))

    const outliers = b.outliers?.map((o, oIdx) => clamp(o + Math.round(r(20 + oIdx) * 3)))

    return { min, q1, median, q3, max, outliers }
  })
}

type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly (infer U)[]
    ? readonly DeepPartial<U>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T

interface BoxStats {
  min: number
  q1: number
  median: number
  q3: number
  max: number
  outliers?: number[]
}

interface BoxplotOptions {
  stats: BoxStats[]
  horizontal?: boolean
  boxThickness?: number
  upperFill?: string
  lowerFill?: string
  strokeColor?: string
  outlierFill?: string
}

declare module 'chart.js' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface PluginOptionsByType<TType> {
    boxplot?: BoxplotOptions
  }
}

const boxplotRendererPlugin: Plugin<'bar'> = {
  id: 'boxplotRenderer',
  afterDatasetsDraw(chart) {
    const cfg = chart.options.plugins?.boxplot
    if (!cfg?.stats) return

    const statsList: BoxStats[] = []
    for (const st of cfg.stats) {
      if (
        st &&
        typeof st.min === 'number' &&
        typeof st.q1 === 'number' &&
        typeof st.median === 'number' &&
        typeof st.q3 === 'number' &&
        typeof st.max === 'number'
      ) {
        const outliers: number[] = []
        if (st.outliers) {
          for (const ov of st.outliers) {
            if (typeof ov === 'number') outliers.push(ov)
          }
        }
        statsList.push({
          min: st.min,
          q1: st.q1,
          median: st.median,
          q3: st.q3,
          max: st.max,
          outliers: outliers.length ? outliers : undefined,
        })
      }
    }
    if (!statsList.length) return

    const horizontal = Boolean(cfg.horizontal)
    const thickness = Number(cfg.boxThickness ?? 32)
    const upperFill: string = typeof cfg.upperFill === 'string' ? cfg.upperFill : '#6d8ef7'
    const lowerFill: string = typeof cfg.lowerFill === 'string' ? cfg.lowerFill : '#5c6672'
    const strokeColor: string =
      typeof cfg.strokeColor === 'string' ? cfg.strokeColor : isDark.value ? '#e4e4e7' : '#3f3f46'
    const outlierFill: string = typeof cfg.outlierFill === 'string' ? cfg.outlierFill : '#646b73'

    const { ctx, scales } = chart
    const xScale = scales.x
    const yScale = scales.y
    if (!xScale || !yScale) return

    ctx.save()

    statsList.forEach((st, i) => {
      const valueScale = horizontal ? xScale : yScale
      const categoryScale = horizontal ? yScale : xScale

      const catCenter = categoryScale.getPixelForValue(i)
      if (catCenter == null || Number.isNaN(catCenter)) return

      const pMin = valueScale.getPixelForValue(st.min)
      const pQ1 = valueScale.getPixelForValue(st.q1)
      const pMed = valueScale.getPixelForValue(st.median)
      const pQ3 = valueScale.getPixelForValue(st.q3)
      const pMax = valueScale.getPixelForValue(st.max)

      ctx.strokeStyle = strokeColor
      ctx.lineWidth = 1.35

      if (!horizontal) {
        const halfW = thickness / 2
        const left = catCenter - halfW
        const right = catCenter + halfW
        const capHalfW = Math.min(12, halfW * 0.55)

        ctx.beginPath()
        ctx.moveTo(catCenter, pMin)
        ctx.lineTo(catCenter, pQ1)
        ctx.moveTo(catCenter - capHalfW, pMin)
        ctx.lineTo(catCenter + capHalfW, pMin)
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(catCenter, pQ3)
        ctx.lineTo(catCenter, pMax)
        ctx.moveTo(catCenter - capHalfW, pMax)
        ctx.lineTo(catCenter + capHalfW, pMax)
        ctx.stroke()

        const upperTop = Math.min(pMed, pQ3)
        const upperH = Math.max(1, Math.abs(pMed - pQ3))
        ctx.fillStyle = upperFill
        ctx.fillRect(left, upperTop, thickness, upperH)
        ctx.strokeRect(left, upperTop, thickness, upperH)

        const lowerTop = Math.min(pQ1, pMed)
        const lowerH = Math.max(1, Math.abs(pQ1 - pMed))
        ctx.fillStyle = lowerFill
        ctx.fillRect(left, lowerTop, thickness, lowerH)
        ctx.strokeRect(left, lowerTop, thickness, lowerH)

        ctx.strokeStyle = isDark.value ? '#ffffff' : '#18181b'
        ctx.lineWidth = 1.8
        ctx.beginPath()
        ctx.moveTo(left, pMed)
        ctx.lineTo(right, pMed)
        ctx.stroke()

        if (showMeanLine.value) {
          const meanVal = (st.min + st.q1 + st.median + st.q3 + st.max) / 5
          const pMean = valueScale.getPixelForValue(meanVal)
          ctx.save()
          ctx.setLineDash([3, 3])
          ctx.strokeStyle = '#f59e0b'
          ctx.lineWidth = 1.4
          ctx.beginPath()
          ctx.moveTo(left - 4, pMean)
          ctx.lineTo(right + 4, pMean)
          ctx.stroke()
          ctx.restore()
        }

        if (st.outliers?.length) {
          ctx.fillStyle = outlierFill
          ctx.strokeStyle = isDark.value ? '#18181b' : '#ffffff'
          ctx.lineWidth = 1
          st.outliers.forEach((ov) => {
            const py = valueScale.getPixelForValue(ov)
            ctx.beginPath()
            ctx.arc(catCenter, py, 3.8, 0, Math.PI * 2)
            ctx.fill()
            ctx.stroke()
          })
        }
      } else {
        const halfH = thickness / 2
        const top = catCenter - halfH
        const bottom = catCenter + halfH
        const capHalfH = Math.min(10, halfH * 0.55)

        ctx.beginPath()
        ctx.moveTo(pMin, catCenter)
        ctx.lineTo(pQ1, catCenter)
        ctx.moveTo(pMin, catCenter - capHalfH)
        ctx.lineTo(pMin, catCenter + capHalfH)
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(pQ3, catCenter)
        ctx.lineTo(pMax, catCenter)
        ctx.moveTo(pMax, catCenter - capHalfH)
        ctx.lineTo(pMax, catCenter + capHalfH)
        ctx.stroke()

        const leftX = Math.min(pQ1, pMed)
        const leftW = Math.max(1, Math.abs(pMed - pQ1))
        ctx.fillStyle = lowerFill
        ctx.fillRect(leftX, top, leftW, thickness)
        ctx.strokeRect(leftX, top, leftW, thickness)

        const rightX = Math.min(pMed, pQ3)
        const rightW = Math.max(1, Math.abs(pQ3 - pMed))
        ctx.fillStyle = upperFill
        ctx.fillRect(rightX, top, rightW, thickness)
        ctx.strokeRect(rightX, top, rightW, thickness)

        ctx.strokeStyle = isDark.value ? '#ffffff' : '#18181b'
        ctx.lineWidth = 1.8
        ctx.beginPath()
        ctx.moveTo(pMed, top)
        ctx.lineTo(pMed, bottom)
        ctx.stroke()
      }
    })

    ctx.restore()
  },
}

function buildBoxplotOptions(params: {
  titleText: string
  stats: BoxStats[]
  horizontal?: boolean
  min: number
  max: number
  stepSize: number
  showLegend?: boolean
  legendMode?: 'scatter'
  upperFill?: string
  lowerFill?: string
  outlierFill?: string
  xLabels?: (val: string | number, idx: number) => string
}): ChartOptions<'bar'> {
  const {
    titleText,
    stats,
    horizontal = false,
    min,
    max,
    stepSize,
    showLegend = false,
    legendMode,
    upperFill = '#6d8ef7',
    lowerFill = '#5c6672',
    outlierFill = '#646b73',
    xLabels,
  } = params

  const xScaleConfig: NonNullable<ChartOptions<'bar'>['scales']>['x'] = horizontal
    ? {
        type: 'linear',
        min,
        max,
        grid: {
          display: showGrid.value,
          color: gridColor.value,
        },
        border: { display: true, color: gridColor.value },
        ticks: {
          color: tickColor.value,
          stepSize,
          maxRotation: 0,
          font: { size: 10 },
        },
      }
    : {
        type: 'category',
        grid: {
          display: false,
        },
        border: { display: true, color: gridColor.value },
        ticks: {
          color: tickColor.value,
          maxRotation: 0,
          autoSkip: !xLabels,
          font: { size: 10 },
          callback(this: Scale, value: string | number, index: number) {
            if (xLabels) return xLabels(value, index)
            return this.getLabelForValue(Number(value))
          },
        },
      }

  const yScaleConfig: NonNullable<ChartOptions<'bar'>['scales']>['y'] = horizontal
    ? {
        type: 'category',
        grid: {
          display: false,
        },
        border: { display: false },
        ticks: {
          color: tickColor.value,
          font: { size: 10 },
        },
      }
    : {
        type: 'linear',
        min,
        max,
        grid: {
          display: showGrid.value,
          color: gridColor.value,
        },
        border: { display: false },
        ticks: {
          color: tickColor.value,
          stepSize,
          font: { size: 10 },
        },
      }

  return {
    indexAxis: horizontal ? 'y' : 'x',
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'nearest',
      intersect: true,
    },
    plugins: {
      title: {
        display: true,
        text: titleText,
        align: 'start',
        color: tickColor.value,
        font: { size: 12, weight: 600 },
        padding: { bottom: 10 },
      },
      legend: {
        display: showLegend,
        position: 'bottom',
        labels: {
          color: tickColor.value,
          boxWidth: 12,
          boxHeight: 8,
          padding: 16,
          usePointStyle: legendMode === 'scatter',
          font: { size: 11, weight: 500 },
          ...(legendMode === 'scatter'
            ? {
                generateLabels() {
                  return [
                    {
                      text: 'box',
                      fillStyle: upperFill,
                      strokeStyle: upperFill,
                      lineWidth: 1,
                      pointStyle: 'rectRounded',
                      hidden: false,
                      datasetIndex: 0,
                    },
                    {
                      text: 'outliers',
                      fillStyle: outlierFill,
                      strokeStyle: outlierFill,
                      lineWidth: 1,
                      pointStyle: 'circle',
                      hidden: false,
                      datasetIndex: 1,
                    },
                  ]
                },
              }
            : {}),
        },
      },
      tooltip: {
        backgroundColor: isDark.value ? '#18181b' : '#09090b',
        titleColor: '#fafafa',
        bodyColor: '#d4d4d8',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label(ctx: TooltipItem<'bar'>) {
            const st = stats[ctx.dataIndex]
            if (!st) return ''
            const baseLines = [
              `Max: ${st.max}`,
              `Q3: ${st.q3}`,
              `Median: ${st.median}`,
              `Q1: ${st.q1}`,
              `Min: ${st.min}`,
            ]
            if (st.outliers?.length) {
              baseLines.push(`Outliers: ${st.outliers.join(', ')}`)
            }
            return baseLines
          },
        },
      },
      boxplot: {
        stats,
        horizontal,
        boxThickness: boxThickness.value,
        upperFill,
        lowerFill,
        outlierFill,
      },
    },
    scales: {
      x: xScaleConfig,
      y: yScaleConfig,
    },
  }
}

const emptyBoxStat: BoxStats = { min: 0, q1: 0, median: 0, q3: 0, max: 0 }

const chartCards = computed<BoxplotCardConfig[]>(() => {
  const basicYears = [
    'Jan 2015',
    'Jan 2016',
    'Jan 2017',
    'Jan 2018',
    'Jan 2019',
    'Jan 2020',
    'Jan 2021',
  ]
  const basicStats = jitterBoxStats(
    [
      { min: 54, q1: 66, median: 69, q3: 74, max: 88 },
      { min: 43, q1: 65, median: 68, q3: 75, max: 81 },
      { min: 30, q1: 39, median: 45, q3: 51, max: 59 },
      { min: 39, q1: 46, median: 54, q3: 64, max: 70 },
      { min: 28, q1: 31, median: 34, q3: 38, max: 44 },
      { min: 41, q1: 49, median: 57, q3: 61, max: 67 },
      { min: 53, q1: 59, median: 65, q3: 70, max: 87 },
    ],
    11,
    20,
    90,
  )

  const scatterStats = jitterBoxStats(
    [
      { min: 58, q1: 66, median: 69, q3: 75, max: 88, outliers: [32] },
      { min: 43, q1: 65, median: 68, q3: 75, max: 81, outliers: [24] },
      { min: 32, q1: 39, median: 45, q3: 51, max: 59, outliers: [64] },
      { min: 40, q1: 46, median: 54, q3: 64, max: 71, outliers: [27, 78] },
      { min: 28, q1: 31, median: 34, q3: 38, max: 44, outliers: [17] },
    ],
    21,
    15,
    90,
  )

  const alignedScatterLabels = [
    '',
    '',
    "Jul '17",
    '',
    '',
    "Jul '18",
    '',
    '',
    "Jul '19",
    '',
    '',
    "Jul '20",
    '',
  ]
  const scatterIndices = [2, 5, 8, 10, 11]
  const fullScatterStats: BoxStats[] = alignedScatterLabels.map((_, idx) => {
    const pos = scatterIndices.indexOf(idx)
    return pos >= 0 ? (scatterStats[pos] ?? emptyBoxStat) : emptyBoxStat
  })

  const horizCategories = [
    'Category A',
    'Category B',
    'Category C',
    'Category D',
    'Category E',
    'Category F',
    'Category G',
  ]
  const horizStats = jitterBoxStats(
    [
      { min: 52, q1: 66, median: 69, q3: 75, max: 88 },
      { min: 42, q1: 65, median: 68, q3: 75, max: 81 },
      { min: 30, q1: 39, median: 45, q3: 51, max: 59 },
      { min: 39, q1: 47, median: 55, q3: 64, max: 70 },
      { min: 28, q1: 31, median: 34, q3: 38, max: 44 },
      { min: 40, q1: 49, median: 58, q3: 61, max: 67 },
      { min: 54, q1: 59, median: 65, q3: 70, max: 87 },
    ],
    31,
    20,
    90,
  )

  return [
    {
      id: 'basic-boxplot',
      title: 'Basic Box Chart',
      subtitle: 'Five-number summary (min, Q1, median, Q3, max) across annual checkpoints',
      badge: '7 Periods',
      exportName: 'basic-boxplot-chart',
      data: {
        labels: basicYears,
        datasets: [
          {
            label: 'Distribution',
            data: basicStats.map((s) => [s.min, s.max]),
            backgroundColor: 'transparent',
            borderColor: 'transparent',
          },
        ],
      },
      options: buildBoxplotOptions({
        titleText: 'Basic BoxPlot Chart',
        stats: basicStats,
        min: 20,
        max: 90,
        stepSize: 10,
        upperFill: '#6d8ef7',
        lowerFill: '#5c6672',
      }),
      plugins: [boxplotRendererPlugin],
    },
    {
      id: 'boxplot-scatter',
      title: 'Boxplot Scatter Chart',
      subtitle: 'Quartile box distributions paired with discrete outlier data points',
      badge: '5 Boxes · Outliers',
      exportName: 'boxplot-scatter-chart',
      data: {
        labels: alignedScatterLabels,
        datasets: [
          {
            label: 'box',
            data: fullScatterStats.map((s) => (s.max > 0 ? [s.min, s.max] : null)),
            backgroundColor: 'transparent',
            borderColor: 'transparent',
          },
        ],
      },
      options: buildBoxplotOptions({
        titleText: 'BoxPlot - Scatter Chart',
        stats: fullScatterStats,
        min: 20,
        max: 90,
        stepSize: 10,
        showLegend: true,
        legendMode: 'scatter',
        upperFill: '#68b5e8',
        lowerFill: '#6b7280',
        outlierFill: '#6b7280',
        xLabels: (_v, idx) => alignedScatterLabels[idx] ?? '',
      }),
      plugins: [boxplotRendererPlugin],
    },
    {
      id: 'horizontal-boxplot',
      title: 'Horizontal BoxPlot',
      subtitle: 'Horizontal quartile spread comparison across seven categories',
      badge: '7 Categories · Horizontal',
      exportName: 'horizontal-boxplot-chart',
      horizontal: true,
      data: {
        labels: horizCategories,
        datasets: [
          {
            label: 'Spread',
            data: horizStats.map((s) => [s.min, s.max]),
            backgroundColor: 'transparent',
            borderColor: 'transparent',
          },
        ],
      },
      options: buildBoxplotOptions({
        titleText: 'Horizontal BoxPlot Chart',
        stats: horizStats,
        horizontal: true,
        min: 20,
        max: 90,
        stepSize: 10,
        upperFill: isDark.value ? '#3f3f46' : '#e4e4e7',
        lowerFill: isDark.value ? '#18181b' : '#ffffff',
        outlierFill: '#71717a',
      }),
      plugins: [boxplotRendererPlugin],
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
        <UBadge color="primary" variant="soft" size="sm">3 Boxplot Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Quartiles, Whiskers & Outliers</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Vertical & Horizontal</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="size in ['sm', 'md', 'lg'] as const"
            :key="size"
            size="xs"
            :variant="boxWidthRatio === size ? 'soft' : 'ghost'"
            :color="boxWidthRatio === size ? 'primary' : 'neutral'"
            @click="boxWidthRatio = size"
          >
            {{ size.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="showMeanLine ? 'soft' : 'outline'"
          :color="showMeanLine ? 'primary' : 'neutral'"
          icon="i-lucide-minus"
          @click="showMeanLine = !showMeanLine"
        >
          Mean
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
              :key="`${card.id}-${showGrid}-${showMeanLine}-${boxWidthRatio}-${seedOffset}`"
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
