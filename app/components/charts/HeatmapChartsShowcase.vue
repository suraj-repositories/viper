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
  type TooltipItem,
} from 'chart.js'
import { Bar } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

interface HeatmapCell {
  xIdx: number
  yIdx: number
  value: number
  color: string
  borderColor?: string
  textColor?: string
}

interface HeatmapCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  kind: 'basic' | 'multiple' | 'range' | 'rounded'
  xLabels: string[]
  yLabels: string[]
  cells: HeatmapCell[]
  data: ChartData<'bar'>
  options: ChartOptions<'bar'>
  plugins?: Plugin<'bar'>[]
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const showValues = ref(false)
const cellGap = ref<'tight' | 'normal' | 'wide'>('normal')
const cellShape = ref<'square' | 'rounded' | 'pill'>('square')
const seedOffset = ref(0)

const gapPx = computed(() => {
  if (cellGap.value === 'tight') return 1
  if (cellGap.value === 'wide') return 4.5
  return 2.5
})

const radiusPx = computed(() => {
  if (cellShape.value === 'pill') return 999
  if (cellShape.value === 'rounded') return 6
  return 2
})

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

function jitterValue(base: number, seed: number, min = 0, max = 100, delta = 12): number {
  if (seedOffset.value === 0) return base
  const r = (seededRand(seed + seedOffset.value * 31) * 2 - 1) * delta
  return Math.max(min, Math.min(max, Math.round(base + r)))
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  if (rad <= 0) {
    ctx.rect(x, y, w, h)
  } else {
    ctx.roundRect(x, y, w, h, rad)
  }
}
type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly (infer U)[]
    ? readonly DeepPartial<U>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T

interface HeatmapOptions {
  cells: HeatmapCell[]
  xCount: number
  yCount: number
  gap?: number
  radius?: number
  forceValues?: boolean
}

declare module 'chart.js' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface PluginOptionsByType<TType> {
    heatmap?: HeatmapOptions
  }
}

const heatmapRendererPlugin: Plugin<'bar'> = {
  id: 'heatmapRenderer',
  beforeDatasetsDraw(chart) {
    const cfg: DeepPartial<HeatmapOptions> | undefined = chart.options.plugins?.heatmap
    if (!cfg?.cells?.length) return

    const cells: HeatmapCell[] = []
    for (const item of cfg.cells) {
      if (
        item &&
        typeof item.xIdx === 'number' &&
        typeof item.yIdx === 'number' &&
        typeof item.value === 'number' &&
        typeof item.color === 'string'
      ) {
        cells.push({
          xIdx: item.xIdx,
          yIdx: item.yIdx,
          value: item.value,
          color: item.color,
          borderColor: item.borderColor,
          textColor: item.textColor,
        })
      }
    }
    if (!cells.length) return

    const xCount = Math.max(1, Number(cfg.xCount ?? 1))
    const yCount = Math.max(1, Number(cfg.yCount ?? 1))
    const gap = Number(cfg.gap ?? 2.5)
    const radius = Number(cfg.radius ?? 2)
    const forceValues = Boolean(cfg.forceValues) || showValues.value

    const { ctx, scales } = chart
    const xScale = scales.x
    const yScale = scales.y
    if (!xScale || !yScale) return

    const xStep =
      xCount > 1
        ? Math.abs(xScale.getPixelForValue(1) - xScale.getPixelForValue(0))
        : (xScale.right - xScale.left) / xCount

    const yStep =
      yCount > 1
        ? Math.abs(yScale.getPixelForValue(1) - yScale.getPixelForValue(0))
        : (yScale.bottom - yScale.top) / yCount

    ctx.save()

    cells.forEach((cell) => {
      const cx = xScale.getPixelForValue(cell.xIdx)
      const cy = yScale.getPixelForValue(cell.yIdx)
      if (cx == null || cy == null || Number.isNaN(cx) || Number.isNaN(cy)) return

      const w = Math.max(4, xStep - gap)
      const h = Math.max(4, yStep - gap)
      const left = cx - w / 2
      const top = cy - h / 2

      drawRoundedRect(ctx, left, top, w, h, radius)
      ctx.fillStyle = cell.color
      ctx.fill()

      if (cell.borderColor) {
        ctx.strokeStyle = cell.borderColor
        ctx.lineWidth = 1
        ctx.stroke()
      }

      if (forceValues && w >= 16 && h >= 12) {
        ctx.fillStyle = cell.textColor ?? '#ffffff'
        ctx.font = w >= 22 ? '700 9.5px sans-serif' : '600 8px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(`${cell.value}`, cx, cy + 0.5)
      }
    })

    ctx.restore()
  },
}

function buildHeatmapOptions(params: {
  titleText: string
  cells: HeatmapCell[]
  xCount: number
  yCount: number
  xLabels: string[]
  yLabels: string[]
  forceValues?: boolean
  legendMode?: 'range' | 'rounded' | 'none'
  xFontSize?: number
}): ChartOptions<'bar'> {
  const {
    titleText,
    cells,
    xCount,
    yCount,
    xLabels,
    yLabels,
    forceValues = false,
    legendMode = 'none',
    xFontSize = 10,
  } = params

  return {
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
        padding: { bottom: 8 },
      },
      legend: {
        display: legendMode !== 'none',
        position: 'top',
        align: 'center',
        labels: {
          color: tickColor.value,
          boxWidth: 11,
          boxHeight: 3,
          padding: 14,
          usePointStyle: false,
          font: { size: 10.5, weight: 500 },
          ...(legendMode === 'range'
            ? {
                generateLabels() {
                  return [
                    { text: 'low', fillStyle: '#5b8def', strokeStyle: '#5b8def', lineWidth: 2 },
                    { text: 'medium', fillStyle: '#34b88a', strokeStyle: '#34b88a', lineWidth: 2 },
                    { text: 'high', fillStyle: '#27303f', strokeStyle: '#27303f', lineWidth: 2 },
                    { text: 'extreme', fillStyle: '#9ca3af', strokeStyle: '#9ca3af', lineWidth: 2 },
                  ]
                },
              }
            : legendMode === 'rounded'
              ? {
                  generateLabels() {
                    return [
                      { text: '0-50', fillStyle: '#334155', strokeStyle: '#334155', lineWidth: 2 },
                      {
                        text: '51-100',
                        fillStyle: '#3b82f6',
                        strokeStyle: '#3b82f6',
                        lineWidth: 2,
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
          title(items: TooltipItem<'bar'>[]) {
            const idx = items[0]?.dataIndex ?? 0
            const c = cells[idx]
            if (!c) return ''
            return `${yLabels[c.yIdx] ?? ''} · Col ${xLabels[c.xIdx] ?? ''}`
          },
          label(ctx: TooltipItem<'bar'>) {
            const c = cells[ctx.dataIndex]
            return c ? `Value: ${c.value}` : ''
          },
        },
      },
      heatmap: {
        cells,
        xCount,
        yCount,
        gap: gapPx.value,
        radius: radiusPx.value,
        forceValues,
      },
    },
    scales: {
      x: {
        type: 'category',
        labels: xLabels,
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: tickColor.value,
          autoSkip: false,
          maxRotation: 0,
          font: { size: xFontSize },
        },
      },
      y: {
        type: 'category',
        labels: yLabels,
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: tickColor.value,
          autoSkip: false,
          font: { size: 10 },
        },
      },
    },
  }
}

const chartCards = computed<HeatmapCardConfig[]>(() => {
  const effectiveRadius = cellShape.value === 'square' ? 2 : radiusPx.value

  // 1. Basic Heatmap Charts (Metric9..Metric1 across 1..18, single blue intensity scale)
  const basicX = Array.from({ length: 18 }, (_, i) => `${i + 1}`)
  const basicY = [
    'Metric9',
    'Metric8',
    'Metric7',
    'Metric6',
    'Metric5',
    'Metric4',
    'Metric3',
    'Metric2',
    'Metric1',
  ]
  const basicCells: HeatmapCell[] = []

  basicY.forEach((_, yIdx) => {
    basicX.forEach((__, xIdx) => {
      const seed = 100 + yIdx * 23 + xIdx * 7
      const rawBase = Math.round(seededRand(seed) * 95)
      const val = jitterValue(rawBase, seed, 0, 99, 14)
      const alpha = Math.max(0.12, Math.min(0.9, 0.14 + (val / 100) * 0.74))
      basicCells.push({
        xIdx,
        yIdx,
        value: val,
        color: `rgba(82, 130, 238, ${alpha.toFixed(2)})`,
      })
    })
  })

  // 2. Multiple Colors Chart (W1..W15 across 10:00..01:30, distinct hue palette per row)
  const multiX = ['10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '01:00', '01:30']
  const multiY = [
    'W1',
    'W2',
    'W3',
    'W4',
    'W5',
    'W6',
    'W7',
    'W8',
    'W9',
    'W10',
    'W11',
    'W12',
    'W13',
    'W14',
    'W15',
  ]
  const rowPalettes: Array<[number, number, number]> = [
    [79, 125, 243],
    [157, 78, 122],
    [16, 185, 129],
    [56, 189, 248],
    [16, 185, 129],
    [217, 155, 38],
    [139, 92, 246],
    [225, 112, 132],
    [34, 197, 214],
    [71, 85, 105],
    [166, 124, 94],
    [91, 141, 239],
    [120, 130, 142],
    [196, 76, 86],
    [110, 168, 245],
  ]
  const multiCells: HeatmapCell[] = []

  multiY.forEach((_, yIdx) => {
    const [r, g, b] = rowPalettes[yIdx] ?? [79, 125, 243]
    multiX.forEach((__, xIdx) => {
      const seed = 300 + yIdx * 19 + xIdx * 11
      const rawBase = Math.round(seededRand(seed) * 90)
      const val = jitterValue(rawBase, seed, 2, 95, 12)
      const alpha = Math.max(0.14, Math.min(0.92, 0.16 + (val / 100) * 0.74))
      multiCells.push({
        xIdx,
        yIdx,
        value: val,
        color: `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`,
      })
    })
  })

  // 3. Range Colors Chart (Sep..Jan across 1..20, low / medium / high / extreme)
  const rangeX = Array.from({ length: 20 }, (_, i) => `${i + 1}`)
  const rangeY = ['Sep', 'Aug', 'Jul', 'Jun', 'May', 'Apr', 'Mar', 'Feb', 'Jan']
  const rangeCells: HeatmapCell[] = []

  rangeY.forEach((_, yIdx) => {
    rangeX.forEach((__, xIdx) => {
      const seed = 500 + yIdx * 29 + xIdx * 13
      const rawBase = Math.round(seededRand(seed) * 95)
      const val = jitterValue(rawBase, seed, 0, 99, 14)

      let color = '#5b8def' // low
      if (val >= 75) {
        color = '#9ca3af' // extreme
      } else if (val >= 50) {
        color = '#27303f' // high
      } else if (val >= 25) {
        color = '#34b88a' // medium
      }

      rangeCells.push({
        xIdx,
        yIdx,
        value: val,
        color,
      })
    })
  })

  // 4. Rounded Colors Chart (20 cols x 10 rows with numbers inside & 0-50 / 51-100 legend)
  const roundedX = Array.from({ length: 20 }, (_, i) => `${i + 1}`)
  const roundedY = [
    'Metric8',
    'Metric8',
    'Metric7',
    'Metric6',
    'Metric5',
    'Metric4',
    'Metric3',
    'Metric2',
    'Metric1',
    'Metric1',
  ]
  const baseMatrix: number[][] = [
    [43, 23, 48, 65, 85, 37, 22, 33, 28, 83, 34, 35, 56, 17, 56, 47, 28, 62, 72, 17],
    [51, 42, 73, 63, 63, 29, 43, 63, 46, 28, 40, 89, 40, 24, 79, 20, 29, 76, 48, 77],
    [38, 86, 82, 15, 67, 64, 11, 68, 13, 29, 40, 13, 12, 48, 26, 19, 79, 5, 82, 80],
    [87, 83, 18, 61, 7, 0, 55, 34, 7, 37, 42, 56, 14, 47, 31, 72, 86, 12, 34, 80],
    [53, 38, 61, 55, 16, 52, 5, 72, 40, 59, 3, 43, 10, 63, 13, 19, 87, 34, 46, 61],
    [32, 15, 2, 62, 89, 16, 45, 8, 23, 47, 86, 21, 78, 8, 70, 53, 48, 7, 78, 3],
    [0, 22, 74, 34, 0, 68, 81, 35, 87, 88, 61, 79, 1, 19, 51, 86, 38, 86, 89, 42],
    [3, 79, 59, 60, 48, 20, 47, 65, 87, 26, 5, 87, 39, 19, 0, 68, 75, 89, 45, 23],
    [54, 25, 45, 79, 19, 49, 50, 2, 6, 35, 54, 87, 50, 74, 0, 68, 30, 80, 36, 77],
    [54, 25, 45, 79, 19, 49, 50, 2, 6, 35, 54, 87, 50, 74, 0, 68, 30, 80, 36, 77],
  ]
  const roundedCells: HeatmapCell[] = []

  roundedY.forEach((_, yIdx) => {
    roundedX.forEach((__, xIdx) => {
      const seed = 800 + yIdx * 31 + xIdx * 17
      const baseVal = baseMatrix[yIdx]?.[xIdx] ?? 40
      const val = jitterValue(baseVal, seed, 0, 99, 10)
      const isHigh = val > 50
      roundedCells.push({
        xIdx,
        yIdx,
        value: val,
        color: isHigh ? '#3b82f6' : '#334155',
        textColor: '#ffffff',
      })
    })
  })

  return [
    {
      id: 'basic-heatmap',
      title: 'Basic Heatmap Charts',
      subtitle: 'Single-hue blue intensity matrix across nine metrics and eighteen intervals',
      badge: '9×18 · Single Color',
      exportName: 'basic-heatmap-chart',
      kind: 'basic',
      xLabels: basicX,
      yLabels: basicY,
      cells: basicCells,
      data: {
        labels: basicCells.map((_, idx) => `${idx}`),
        datasets: [
          {
            label: 'Intensity',
            data: basicCells.map((c) => c.value),
            backgroundColor: 'transparent',
            borderWidth: 0,
          },
        ],
      },
      options: buildHeatmapOptions({
        titleText: 'HeatMap Chart (Single color)',
        cells: basicCells,
        xCount: basicX.length,
        yCount: basicY.length,
        xLabels: basicX,
        yLabels: basicY,
      }),
      plugins: [heatmapRendererPlugin],
    },
    {
      id: 'multiple-colors-heatmap',
      title: 'Multiple Colors Chart',
      subtitle: 'Distinct per-row color palettes across fifteen series and time slots',
      badge: '15×8 · Multi-Hue',
      exportName: 'multiple-colors-heatmap-chart',
      kind: 'multiple',
      xLabels: multiX,
      yLabels: multiY,
      cells: multiCells,
      data: {
        labels: multiCells.map((_, idx) => `${idx}`),
        datasets: [
          {
            label: 'Series Shade',
            data: multiCells.map((c) => c.value),
            backgroundColor: 'transparent',
            borderWidth: 0,
          },
        ],
      },
      options: buildHeatmapOptions({
        titleText: 'HeatMap Chart (Different color shades for each series)',
        cells: multiCells,
        xCount: multiX.length,
        yCount: multiY.length,
        xLabels: multiX,
        yLabels: multiY,
        xFontSize: 9.5,
      }),
      plugins: [heatmapRendererPlugin],
    },
    {
      id: 'range-colors-heatmap',
      title: 'Range Colors Chart',
      subtitle: 'Threshold-bucketed cells categorized into low, medium, high, and extreme',
      badge: '9×20 · 4 Ranges',
      exportName: 'range-colors-heatmap-chart',
      kind: 'range',
      xLabels: rangeX,
      yLabels: rangeY,
      cells: rangeCells,
      data: {
        labels: rangeCells.map((_, idx) => `${idx}`),
        datasets: [
          {
            label: 'Severity',
            data: rangeCells.map((c) => c.value),
            backgroundColor: 'transparent',
            borderWidth: 0,
          },
        ],
      },
      options: buildHeatmapOptions({
        titleText: 'HeatMap Chart with Color Range',
        cells: rangeCells,
        xCount: rangeX.length,
        yCount: rangeY.length,
        xLabels: rangeX,
        yLabels: rangeY,
        legendMode: 'range',
      }),
      plugins: [heatmapRendererPlugin],
    },
    {
      id: 'rounded-colors-heatmap',
      title: 'Rounded Colors Chart',
      subtitle: 'Pill/rounded cells displaying numeric values across 0–50 and 51–100 bands',
      badge: '10×20 · Value Pills',
      exportName: 'rounded-colors-heatmap-chart',
      kind: 'rounded',
      xLabels: roundedX,
      yLabels: roundedY,
      cells: roundedCells,
      data: {
        labels: roundedCells.map((_, idx) => `${idx}`),
        datasets: [
          {
            label: 'Score',
            data: roundedCells.map((c) => c.value),
            backgroundColor: 'transparent',
            borderWidth: 0,
          },
        ],
      },
      options: buildHeatmapOptions({
        titleText: 'Rounded (Range without Shades)',
        cells: roundedCells,
        xCount: roundedX.length,
        yCount: roundedY.length,
        xLabels: roundedX,
        yLabels: roundedY,
        forceValues: true,
        legendMode: 'rounded',
      }),
      plugins: [heatmapRendererPlugin],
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
        <UBadge color="primary" variant="soft" size="sm">4 Heatmap Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Single, Multi-Hue & Range</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Rounded Value Cells</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="shape in ['square', 'rounded', 'pill'] as const"
            :key="shape"
            size="xs"
            :variant="cellShape === shape ? 'soft' : 'ghost'"
            :color="cellShape === shape ? 'primary' : 'neutral'"
            @click="cellShape = shape"
          >
            {{ shape.toUpperCase() }}
          </UButton>
        </div>

        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="gap in ['tight', 'normal', 'wide'] as const"
            :key="gap"
            size="xs"
            :variant="cellGap === gap ? 'soft' : 'ghost'"
            :color="cellGap === gap ? 'primary' : 'neutral'"
            @click="cellGap = gap"
          >
            {{ gap.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="showValues ? 'soft' : 'outline'"
          :color="showValues ? 'primary' : 'neutral'"
          icon="i-lucide-hash"
          @click="showValues = !showValues"
        >
          Values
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
            <Bar
              :key="`${card.id}-${showValues}-${cellGap}-${cellShape}-${seedOffset}-${isDark}`"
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
