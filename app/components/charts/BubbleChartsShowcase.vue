<script setup lang="ts">
import {
  Chart as ChartJS,
  Legend,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
  type ChartData,
  type ChartOptions,
  type ScriptableContext,
} from 'chart.js'
import { Bubble } from 'vue-chartjs'

ChartJS.register(LinearScale, PointElement, Title, Tooltip, Legend)

interface BubblePoint {
  x: number
  y: number
  r: number
}

interface BubbleCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  data: ChartData<'bubble'>
  options: ChartOptions<'bubble'>
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const gridColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'))
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const showGrid = ref(true)
const bubbleScale = ref<'sm' | 'md' | 'lg'>('md')
const seedOffset = ref(0)

const scaleMultiplier = computed(() => {
  if (bubbleScale.value === 'sm') return 0.75
  if (bubbleScale.value === 'lg') return 1.25
  return 1
})

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

function generateBubbles(count: number, seedBase: number, mult: number): BubblePoint[] {
  const pts: BubblePoint[] = []
  for (let i = 0; i < count; i++) {
    const rx = seededRandom(seedBase + seedOffset.value * 37 + i * 3)
    const ry = seededRandom(seedBase + seedOffset.value * 37 + i * 3 + 1)
    const rr = seededRandom(seedBase + seedOffset.value * 37 + i * 3 + 2)
    pts.push({
      x: Math.round(15 + rx * 710),
      y: Math.round(10 + ry * 52),
      r: Number(((5 + rr * 14) * mult).toFixed(1)),
    })
  }
  return pts
}

function create3DSphereGradient(
  ctx: ScriptableContext<'bubble'>,
  highlightColor: string,
  midColor: string,
  edgeColor: string,
) {
  const chart = ctx.chart
  const { chartArea, ctx: canvasCtx } = chart
  const raw = ctx.raw as BubblePoint | undefined
  const element = chart.getDatasetMeta(ctx.datasetIndex)?.data[ctx.dataIndex]
  if (!chartArea || !raw || !element) return midColor

  const cx = element.x ?? 0
  const cy = element.y ?? 0
  const radius = Math.max(4, raw.r ?? 10)

  const grad = canvasCtx.createRadialGradient(
    cx - radius * 0.32,
    cy - radius * 0.32,
    radius * 0.08,
    cx,
    cy,
    radius,
  )
  grad.addColorStop(0, highlightColor)
  grad.addColorStop(0.55, midColor)
  grad.addColorStop(1, edgeColor)
  return grad
}

function buildOptions(is3D: boolean): ChartOptions<'bubble'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'nearest',
      intersect: true,
    },
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: {
          color: tickColor.value,
          boxWidth: 10,
          padding: 16,
          usePointStyle: true,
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
          label(context) {
            const raw = context.raw as BubblePoint
            return `${context.dataset.label}: (x: ${raw.x}, y: ${raw.y}, size: ${Math.round(raw.r)})`
          },
        },
      },
    },
    scales: {
      x: {
        type: 'linear',
        min: 0,
        max: 750,
        grid: {
          display: false,
        },
        border: { display: false },
        ticks: {
          display: !is3D,
          color: tickColor.value,
          stepSize: 60,
          font: { size: 11 },
        },
      },
      y: {
        type: 'linear',
        min: 0,
        max: 70,
        grid: {
          display: showGrid.value,
          color: gridColor.value,
        },
        border: { display: false },
        ticks: {
          color: tickColor.value,
          stepSize: 10,
          font: { size: 11 },
        },
      },
    },
  }
}

const chartCards = computed<BubbleCardConfig[]>(() => {
  const mult = scaleMultiplier.value

  const simpleSeries = [
    { label: 'Bubble1', color: 'rgba(59, 130, 246, 0.78)', seed: 11 },
    { label: 'Bubble2', color: 'rgba(139, 92, 246, 0.78)', seed: 111 },
    { label: 'Bubble3', color: 'rgba(244, 114, 130, 0.78)', seed: 211 },
    { label: 'Bubble4', color: 'rgba(16, 185, 129, 0.78)', seed: 311 },
  ]

  const sphereSeries = [
    {
      label: 'Product1',
      highlight: '#dbeafe',
      mid: 'rgba(59, 130, 246, 0.85)',
      edge: 'rgba(29, 78, 216, 0.92)',
      seed: 411,
    },
    {
      label: 'Product2',
      highlight: '#fce7f3',
      mid: 'rgba(157, 78, 122, 0.85)',
      edge: 'rgba(109, 40, 82, 0.92)',
      seed: 511,
    },
    {
      label: 'Product3',
      highlight: '#fef3c7',
      mid: 'rgba(245, 158, 11, 0.85)',
      edge: 'rgba(180, 83, 9, 0.92)',
      seed: 611,
    },
    {
      label: 'Product4',
      highlight: '#e0f2fe',
      mid: 'rgba(56, 189, 248, 0.85)',
      edge: 'rgba(2, 132, 199, 0.92)',
      seed: 711,
    },
  ]

  return [
    {
      id: 'simple-bubble',
      title: 'Simple Bubble Chart',
      subtitle: 'Four-series 2D distribution with magnitude-scaled translucent bubbles',
      badge: '4 Series · 80 pts',
      exportName: 'simple-bubble-chart',
      data: {
        datasets: simpleSeries.map((s) => ({
          label: s.label,
          data: generateBubbles(20, s.seed, mult),
          backgroundColor: s.color,
          borderColor: '#ffffff',
          borderWidth: 1.5,
          hoverBorderWidth: 2.5,
        })),
      },
      options: buildOptions(false),
    },
    {
      id: '3d-bubble',
      title: '3D Bubble Chart',
      subtitle: 'Radial-gradient shaded spheres illustrating product volume & reach',
      badge: '4 Products · 80 pts',
      exportName: '3d-bubble-chart',
      data: {
        datasets: sphereSeries.map((s) => ({
          label: s.label,
          data: generateBubbles(20, s.seed, mult),
          backgroundColor: (ctx: ScriptableContext<'bubble'>) =>
            create3DSphereGradient(ctx, s.highlight, s.mid, s.edge),
          borderColor: 'rgba(255,255,255,0.65)',
          borderWidth: 1,
          hoverBorderWidth: 2,
        })),
      },
      options: buildOptions(true),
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
        <UBadge color="primary" variant="soft" size="sm">2 Bubble Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">8 Interactive Series</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">160 Bubbles</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="size in ['sm', 'md', 'lg'] as const"
            :key="size"
            size="xs"
            :variant="bubbleScale === size ? 'soft' : 'ghost'"
            :color="bubbleScale === size ? 'primary' : 'neutral'"
            @click="bubbleScale = size"
          >
            {{ size.toUpperCase() }}
          </UButton>
        </div>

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
            <Bubble :data="card.data" :options="card.options" />
          </div>
          <template #fallback>
            <AppLoadingSkeleton preset="chart" />
          </template>
        </ClientOnly>
      </div>
    </div>
  </div>
</template>
