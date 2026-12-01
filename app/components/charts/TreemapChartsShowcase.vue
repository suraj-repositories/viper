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

interface TreemapItem {
  label: string
  value: number
  displayValue?: string
  color: string
  group?: string
}

interface TreemapNode extends TreemapItem {
  x: number
  y: number
  w: number
  h: number
}

interface TreemapConfig {
  nodes: TreemapNode[]
  gap?: number
  radius?: number
  showNumeric?: boolean
}

type TreemapChartOptions = ChartOptions<'bar'> & {
  plugins: NonNullable<ChartOptions<'bar'>['plugins']> & {
    treemapRenderer: TreemapConfig
  }
}

interface TreemapCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  kind: 'basic' | 'multiple' | 'range' | 'distributed'
  nodes: TreemapNode[]
  data: ChartData<'bar'>
  options: ChartOptions<'bar'>
  plugins?: Plugin<'bar'>[]
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const showValues = ref(true)
const tileGap = ref<'tight' | 'normal' | 'wide'>('normal')
const cornerRadius = ref<'sharp' | 'rounded'>('sharp')
const seedOffset = ref(0)

const gapPx = computed(() => {
  if (tileGap.value === 'tight') return 1.5
  if (tileGap.value === 'wide') return 5
  return 3
})

const radiusPx = computed(() => (cornerRadius.value === 'rounded' ? 5 : 1.5))

const cardRefs = ref<Record<string, HTMLElement | null>>({})

function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

function jitterWeight(base: number, seed: number, min = 8): number {
  if (seedOffset.value === 0) return base

  const r = (seededRand(seed + seedOffset.value * 29) * 2 - 1) * 0.14

  return Math.max(min, Math.round(base * (1 + r)))
}

// Recursive treemap layout using normalized coordinates.
function layoutTreemap(items: TreemapItem[], x0 = 0, y0 = 0, w = 1, h = 1): TreemapNode[] {
  const positive = items.filter((item) => item.value > 0)

  if (!positive.length || w <= 0 || h <= 0) return []

  const total = positive.reduce((sum, item) => sum + item.value, 0)

  if (total <= 0) return []

  if (positive.length === 1) {
    const only = positive[0]

    if (!only) return []

    return [{ ...only, x: x0, y: y0, w, h }]
  }

  const half = total / 2
  let acc = 0
  let splitIdx = 1

  for (let i = 0; i < positive.length - 1; i++) {
    const item = positive[i]

    if (!item) continue

    acc += item.value
    splitIdx = i + 1

    if (acc >= half) break
  }

  const leftItems = positive.slice(0, splitIdx)
  const rightItems = positive.slice(splitIdx)

  const leftWeight = leftItems.reduce((sum, item) => sum + item.value, 0)

  const ratio = Math.max(0.12, Math.min(0.88, leftWeight / total))

  if (w >= h) {
    const leftW = w * ratio

    return [
      ...layoutTreemap(leftItems, x0, y0, leftW, h),
      ...layoutTreemap(rightItems, x0 + leftW, y0, w - leftW, h),
    ]
  }

  const topH = h * ratio

  return [
    ...layoutTreemap(leftItems, x0, y0, w, topH),
    ...layoutTreemap(rightItems, x0, y0 + topH, w, h - topH),
  ]
}

const treemapRendererPlugin: Plugin<'bar'> = {
  id: 'treemapRenderer',

  beforeDatasetsDraw(chart) {
    const plugins = chart.options.plugins as
      | (typeof chart.options.plugins & {
          treemapRenderer?: TreemapConfig
        })
      | undefined

    const cfg = plugins?.treemapRenderer

    if (!cfg?.nodes?.length) return

    const nodes = cfg.nodes
    const gap = cfg.gap ?? 3
    const radius = cfg.radius ?? 1.5

    const { ctx, chartArea } = chart

    if (!chartArea) return

    const areaW = chartArea.right - chartArea.left
    const areaH = chartArea.bottom - chartArea.top
    const halfGap = gap / 2

    ctx.save()

    nodes.forEach((node) => {
      const rx = chartArea.left + node.x * areaW + halfGap
      const ry = chartArea.top + node.y * areaH + halfGap

      const rw = Math.max(4, node.w * areaW - gap)
      const rh = Math.max(4, node.h * areaH - gap)

      ctx.beginPath()

      if (radius > 0 && rw > 4 && rh > 4) {
        ctx.roundRect(rx, ry, rw, rh, Math.min(radius, rw / 2, rh / 2))
      } else {
        ctx.rect(rx, ry, rw, rh)
      }

      ctx.fillStyle = node.color
      ctx.fill()

      const cx = rx + rw / 2
      const cy = ry + rh / 2

      if (rw >= 20 && rh >= 14) {
        const isVerticalNarrow = rh > rw * 1.45 && rw < 38

        const showValLine =
          showValues.value && (node.displayValue != null || cfg.showNumeric) && rh >= 28

        ctx.fillStyle = '#ffffff'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'

        if (isVerticalNarrow) {
          ctx.save()
          ctx.translate(cx, cy)
          ctx.rotate(-Math.PI / 2)
          ctx.font = '700 9.5px sans-serif'
          ctx.fillText(node.label, 0, 0)
          ctx.restore()
        } else {
          const titleFontSize = rw >= 95 && rh >= 55 ? 11 : rw >= 50 ? 9.5 : 8

          ctx.font = `700 ${titleFontSize}px sans-serif`

          const labelText = rw < 34 ? node.label.slice(0, 5) : node.label

          if (showValLine) {
            ctx.fillText(labelText, cx, cy - 6.5)

            ctx.font = `600 ${Math.max(8, titleFontSize - 1)}px sans-serif`

            ctx.fillText(node.displayValue ?? `${node.value}`, cx, cy + 6.5)
          } else {
            ctx.fillText(labelText, cx, cy)
          }
        }
      }
    })

    ctx.restore()
  },
}

function buildTreemapOptions(params: {
  titleText: string
  nodes: TreemapNode[]
  showNumeric?: boolean
}): TreemapChartOptions {
  const { titleText, nodes, showNumeric = false } = params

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
        font: {
          size: 12,
          weight: 600,
        },
        padding: {
          bottom: 10,
        },
      },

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
          title(items: TooltipItem<'bar'>[]) {
            const idx = items[0]?.dataIndex ?? 0
            const node = nodes[idx]

            if (!node) return ''

            return node.group ? `${node.label} (${node.group})` : node.label
          },

          label(ctx: TooltipItem<'bar'>) {
            const node = nodes[ctx.dataIndex]

            if (!node) return ''

            return `Value: ${node.displayValue ?? node.value}`
          },
        },
      },

      treemapRenderer: {
        nodes,
        gap: gapPx.value,
        radius: radiusPx.value,
        showNumeric,
      },
    },

    scales: {
      x: {
        display: false,
      },

      y: {
        display: false,
      },
    },
  }
}

const chartCards = computed<TreemapCardConfig[]>(() => {
  // 1. Basic Treemap Chart
  const citiesBase = [
    { label: 'New Delhi', val: 210, color: '#6f95f2' },
    { label: 'Kolkata', val: 145, color: '#86a6f5' },
    { label: 'Mumbai', val: 175, color: '#799df3' },
    { label: 'Ahmedabad', val: 72, color: '#9ab6f7' },
    { label: 'Bengaluru', val: 88, color: '#92aff6' },
    { label: 'Chennai', val: 68, color: '#a3bef8' },
    { label: 'Jaipur', val: 36, color: '#b4cbfa' },
    { label: 'Surat', val: 38, color: '#adc5f9' },
    { label: 'Hyderabad', val: 64, color: '#9cb8f7' },
    { label: 'Pune', val: 42, color: '#a9c2f9' },
    { label: 'Lucknow', val: 26, color: '#bdd2fb' },
    { label: 'Indore', val: 18, color: '#c8dafc' },
    { label: 'Kanpur', val: 28, color: '#b9cffb' },
  ]

  const basicNodes = layoutTreemap(
    citiesBase.map((city, idx) => ({
      label: city.label,
      value: jitterWeight(city.val, 100 + idx * 7),
      color: city.color,
    })),
  )

  // 2. Multiple Series Chart
  const blueGroup = layoutTreemap(
    [
      {
        label: 'ABC',
        value: jitterWeight(42, 201),
        color: '#adc4f8',
        group: 'Series A',
      },
      {
        label: 'DEF',
        value: jitterWeight(150, 202),
        color: '#7297f2',
        group: 'Series A',
      },
      {
        label: 'XYZ',
        value: jitterWeight(115, 203),
        color: '#8cabf5',
        group: 'Series A',
      },
    ],
    0,
    0,
    0.47,
    1,
  )

  const amberGroup = layoutTreemap(
    [
      {
        label: 'ABCD',
        value: jitterWeight(52, 211),
        color: '#f3caa6',
        group: 'Series B',
      },
      {
        label: 'DEFG',
        value: jitterWeight(76, 212),
        color: '#efc097',
        group: 'Series B',
      },
      {
        label: 'WXYZ',
        value: jitterWeight(145, 213),
        color: '#e6a66e',
        group: 'Series B',
      },
      {
        label: 'PQR',
        value: jitterWeight(98, 214),
        color: '#ebb484',
        group: 'Series B',
      },
      {
        label: 'MNO',
        value: jitterWeight(64, 215),
        color: '#ecc098',
        group: 'Series B',
      },
      {
        label: 'CDE',
        value: jitterWeight(92, 216),
        color: '#ebb688',
        group: 'Series B',
      },
    ],
    0.47,
    0,
    0.53,
    1,
  )

  const multiNodes = [...blueGroup, ...amberGroup]

  // 3. Color Range Chart
  const tickerItems = [
    { label: 'INTC', raw: 1.2, area: 68 },
    { label: 'GS', raw: 0.4, area: 34 },
    { label: 'CVX', raw: -1.4, area: 72 },
    { label: 'GE', raw: 2.7, area: 86 },
    { label: 'CAT', raw: -0.3, area: 28 },
    { label: 'RTX', raw: 5.1, area: 145 },
    { label: 'CSCO', raw: -2.3, area: 82 },
    { label: 'JNJ', raw: 2.1, area: 96 },
    { label: 'TRV', raw: -0.1, area: 18 },
    { label: 'MMM', raw: -2.31, area: 88 },
    { label: 'PG', raw: 0.3, area: 32 },
    { label: 'NKE', raw: 3.98, area: 118 },
    { label: 'IYT', raw: 1.67, area: 66 },
  ].map((ticker, idx): TreemapItem => {
    const jitteredRaw =
      seedOffset.value === 0
        ? ticker.raw
        : Number(
            (
              ticker.raw +
              (seededRand(300 + idx * 13 + seedOffset.value * 19) * 2 - 1) * 0.8
            ).toFixed(2),
          )

    const isPos = jitteredRaw >= 0
    const mag = Math.min(1, Math.abs(jitteredRaw) / 5)

    const color = isPos
      ? `rgba(232, 168, 112, ${(0.45 + mag * 0.48).toFixed(2)})`
      : `rgba(136, 62, 92, ${(0.52 + mag * 0.42).toFixed(2)})`

    return {
      label: ticker.label,
      value: jitterWeight(ticker.area, 350 + idx * 9),
      displayValue: `${jitteredRaw}`,
      color,
    }
  })

  const rangeNodes = layoutTreemap(tickerItems)

  // 4. Distributed Treemap Chart
  const distColors = [
    '#678ef0',
    '#7a4988',
    '#935cd1',
    '#9c4354',
    '#e4879b',
    '#34b08c',
    '#57b8e6',
    '#e59e56',
    '#4f5a68',
    '#9fa6b2',
    '#c8b6e2',
    '#4c7ef3',
    '#e69c54',
  ]

  const distNodes = layoutTreemap(
    citiesBase.map((city, idx) => ({
      label: city.label,
      value: jitterWeight(city.val, 400 + idx * 7),
      color: distColors[idx % distColors.length] ?? '#678ef0',
    })),
  )

  return [
    {
      id: 'basic-treemap',
      title: 'Basic Treemap Chart',
      subtitle: 'Proportional rectangular tiles sizing major city metrics',
      badge: '13 Cities · Single Hue',
      exportName: 'basic-treemap-chart',
      kind: 'basic',
      nodes: basicNodes,

      data: {
        labels: basicNodes.map((node) => node.label),
        datasets: [
          {
            label: 'Metric',
            data: basicNodes.map((node) => node.value),
            backgroundColor: 'transparent',
            borderWidth: 0,
          },
        ],
      },

      options: buildTreemapOptions({
        titleText: 'Basic Treemap',
        nodes: basicNodes,
      }),

      plugins: [treemapRendererPlugin],
    },

    {
      id: 'multiple-series-treemap',
      title: 'Multiple Series Chart',
      subtitle: 'Side-by-side grouped series comparing blue and warm amber blocks',
      badge: '2 Series · 9 Tiles',
      exportName: 'multiple-series-treemap-chart',
      kind: 'multiple',
      nodes: multiNodes,

      data: {
        labels: multiNodes.map((node) => node.label),
        datasets: [
          {
            label: 'Multi-Dimensional',
            data: multiNodes.map((node) => node.value),
            backgroundColor: 'transparent',
            borderWidth: 0,
          },
        ],
      },

      options: buildTreemapOptions({
        titleText: 'Multi-dimensional Treemap',
        nodes: multiNodes,
      }),

      plugins: [treemapRendererPlugin],
    },

    {
      id: 'color-range-treemap',
      title: 'Color Range Chart',
      subtitle: 'Diverging warm amber and plum-crimson tiles encoding positive/negative values',
      badge: '13 Tickers · Diverging',
      exportName: 'color-range-treemap-chart',
      kind: 'range',
      nodes: rangeNodes,

      data: {
        labels: rangeNodes.map((node) => node.label),
        datasets: [
          {
            label: 'Change',
            data: rangeNodes.map((node) => node.value),
            backgroundColor: 'transparent',
            borderWidth: 0,
          },
        ],
      },

      options: buildTreemapOptions({
        titleText: 'Treemap with Color scale',
        nodes: rangeNodes,
        showNumeric: true,
      }),

      plugins: [treemapRendererPlugin],
    },

    {
      id: 'distributed-treemap',
      title: 'Distributed Treemap Charts (Different Color for each Cell)',
      subtitle: 'Individually colored city tiles for high-contrast categorical scanability',
      badge: '13 Cities · Distributed',
      exportName: 'distributed-treemap-chart',
      kind: 'distributed',
      nodes: distNodes,

      data: {
        labels: distNodes.map((node) => node.label),
        datasets: [
          {
            label: 'Distributed',
            data: distNodes.map((node) => node.value),
            backgroundColor: 'transparent',
            borderWidth: 0,
          },
        ],
      },

      options: buildTreemapOptions({
        titleText: 'Distributed Treemap (different color for each cell)',
        nodes: distNodes,
      }),

      plugins: [treemapRendererPlugin],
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
        <UBadge color="primary" variant="soft" size="sm">4 Treemap Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Multi-Series & Color Scale</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Distributed Tiles</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="rad in ['sharp', 'rounded'] as const"
            :key="rad"
            size="xs"
            :variant="cornerRadius === rad ? 'soft' : 'ghost'"
            :color="cornerRadius === rad ? 'primary' : 'neutral'"
            @click="cornerRadius = rad"
          >
            {{ rad.toUpperCase() }}
          </UButton>
        </div>

        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="gap in ['tight', 'normal', 'wide'] as const"
            :key="gap"
            size="xs"
            :variant="tileGap === gap ? 'soft' : 'ghost'"
            :color="tileGap === gap ? 'primary' : 'neutral'"
            @click="tileGap = gap"
          >
            {{ gap.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="showValues ? 'soft' : 'outline'"
          :color="showValues ? 'primary' : 'neutral'"
          icon="i-lucide-tag"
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
              :key="`${card.id}-${showValues}-${tileGap}-${cornerRadius}-${seedOffset}-${isDark}`"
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
