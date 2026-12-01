<script setup lang="ts">
import {
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  PointElement,
  RadialLinearScale,
  Title,
  Tooltip,
  type ChartData,
  type ChartOptions,
  type Plugin,
} from 'chart.js'
import { Radar } from 'vue-chartjs'

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Title, Tooltip, Legend)

type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly (infer U)[]
    ? readonly DeepPartial<U>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T

interface RadarEnhancementsOptions {
  concentricBands?: boolean
  valueBadges?: boolean
  datasetIndex?: number
}

declare module 'chart.js' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface PluginOptionsByType<TType> {
    radarEnhancements?: RadarEnhancementsOptions
  }
}

interface RadarCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  data: ChartData<'radar'>
  options: ChartOptions<'radar'>
  plugins?: Plugin<'radar'>[]
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const gridColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.08)'))
const angleLineColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'))
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))
const labelColor = computed(() => (isDark.value ? '#cbd5e1' : '#64748b'))

const showGrid = ref(true)
const showBadges = ref(true)
const fillOpacity = ref<'subtle' | 'medium' | 'bold'>('medium')
const seedOffset = ref(0)

const alphaMultiplier = computed(() => {
  if (fillOpacity.value === 'subtle') return 0.12
  if (fillOpacity.value === 'bold') return 0.36
  return 0.22
})

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function jitter(values: number[], seedBase: number, maxDelta = 12): number[] {
  if (seedOffset.value === 0) return values
  return values.map((v, idx) => {
    const x = Math.sin((seedBase + seedOffset.value * 29 + idx * 7) * 9301 + 49297) * 233280
    const rand = (x - Math.floor(x)) * 2 - 1
    return Math.max(0, Math.min(100, Math.round(v + rand * maxDelta)))
  })
}

// Draws concentric alternate ring shading (for Polygon Fill radar) & blue value pills on vertices
const radarEnhancementsPlugin: Plugin<'radar'> = {
  id: 'radarEnhancements',
  beforeDatasetsDraw(chart) {
    const cfg: DeepPartial<RadarEnhancementsOptions> | undefined =
      chart.options.plugins?.radarEnhancements
    if (!cfg?.concentricBands) return

    const rScale = chart.scales.r
    if (!rScale || !('drawingArea' in rScale)) return

    const radialScale = rScale as RadialLinearScale
    const { ctx } = chart
    const cx = radialScale.xCenter
    const cy = radialScale.yCenter
    const maxR = radialScale.drawingArea
    const labelsCount = chart.data.labels?.length || 7
    const rings = 5 // 0..20, 20..40, 40..60, 60..80, 80..100

    ctx.save()
    for (let ring = rings - 1; ring >= 0; ring--) {
      if (ring % 2 !== 0) continue
      const outerRadius = (maxR * (ring + 1)) / rings
      const innerRadius = (maxR * ring) / rings

      ctx.beginPath()
      for (let i = 0; i <= labelsCount; i++) {
        const angle = radialScale.getIndexAngle(i % labelsCount) - Math.PI / 2
        const px = cx + Math.cos(angle) * outerRadius
        const py = cy + Math.sin(angle) * outerRadius
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.closePath()

      for (let i = labelsCount; i >= 0; i--) {
        const angle = radialScale.getIndexAngle(i % labelsCount) - Math.PI / 2
        const px = cx + Math.cos(angle) * innerRadius
        const py = cy + Math.sin(angle) * innerRadius
        if (i === labelsCount) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.closePath()

      ctx.fillStyle = isDark.value ? 'rgba(255,255,255,0.035)' : 'rgba(241,245,249,0.85)'
      ctx.fill('evenodd')
    }
    ctx.restore()
  },

  afterDatasetsDraw(chart) {
    const cfg: DeepPartial<RadarEnhancementsOptions> | undefined =
      chart.options.plugins?.radarEnhancements
    if (!cfg?.valueBadges || !showBadges.value) return

    const datasetIndex = cfg.datasetIndex ?? 0
    const meta = chart.getDatasetMeta(datasetIndex)
    const ds = chart.data.datasets[datasetIndex]
    if (!meta || meta.hidden || !ds) return

    const rScale = chart.scales.r
    const radialScale = rScale && 'xCenter' in rScale ? (rScale as RadialLinearScale) : undefined

    const { ctx } = chart
    ctx.save()
    ctx.font = '700 10px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    meta.data.forEach((pt, idx) => {
      const val = ds.data[idx]
      if (val == null) return
      const text = `${String(val)}`
      const padX = 5
      const width = Math.max(18, ctx.measureText(text).width + padX * 2)
      const height = 15

      // Slight outward offset so pill doesn't cover vertex dot
      const cx = radialScale?.xCenter ?? pt.x
      const cy = radialScale?.yCenter ?? pt.y
      const dx = pt.x - cx
      const dy = pt.y - cy
      const dist = Math.hypot(dx, dy) || 1
      const badgeX = pt.x + (dx / dist) * 11
      const badgeY = pt.y + (dy / dist) * 11

      ctx.fillStyle = '#4f7df3'
      ctx.beginPath()
      ctx.roundRect(badgeX - width / 2, badgeY - height / 2, width, height, 3)
      ctx.fill()

      ctx.fillStyle = '#ffffff'
      ctx.fillText(text, badgeX, badgeY)
    })

    ctx.restore()
  },
}

function buildRadarOptions(params: {
  titleText: string
  showLegend?: boolean
  concentricBands?: boolean
  valueBadges?: boolean
  showPointMarkers?: boolean
}): ChartOptions<'radar'> {
  const {
    titleText,
    showLegend = false,
    concentricBands = false,
    valueBadges = false,
    showPointMarkers = true,
  } = params

  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'nearest',
      intersect: false,
    },
    plugins: {
      title: {
        display: true,
        text: titleText,
        align: 'start',
        color: tickColor.value,
        font: { size: 12, weight: 600 },
        padding: { bottom: 6 },
      },
      legend: {
        display: showLegend,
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
      radarEnhancements: {
        concentricBands,
        valueBadges,
        datasetIndex: 0,
      },
    },
    elements: {
      point: {
        radius: showPointMarkers ? 3 : 0,
        hoverRadius: 5,
      },
    },
    scales: {
      r: {
        min: 0,
        max: 100,
        startAngle: 0,
        grid: {
          display: showGrid.value,
          color: gridColor.value,
          circular: false,
        },
        angleLines: {
          display: showGrid.value,
          color: angleLineColor.value,
        },
        pointLabels: {
          color: labelColor.value,
          font: { size: 10, weight: 500 },
          padding: 6,
        },
        ticks: {
          stepSize: 20,
          color: tickColor.value,
          backdropColor: 'transparent',
          showLabelBackdrop: false,
          font: { size: 9 },
        },
      },
    },
  }
}

const chartCards = computed<RadarCardConfig[]>(() => {
  const alpha = alphaMultiplier.value

  // 1. Basic Radar Chart (6 months: January - June)
  const basicLabels = ['January', 'February', 'March', 'April', 'May', 'June']
  const basicData = jitter([80, 50, 30, 40, 100, 20], 11)

  // 2. Radar Chart - Multiple Series (2011 - 2016)
  const multiYears = ['2011', '2012', '2013', '2014', '2015', '2016']
  const series1 = jitter([80, 50, 30, 40, 100, 20], 21)
  const series2 = jitter([20, 30, 40, 80, 20, 80], 22)
  const series3 = jitter([44, 76, 78, 13, 43, 10], 23)

  // 3. Radar Chart - Polygon Fill (Sunday - Saturday)
  const weekLabels = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const polygonData = jitter([20, 100, 40, 30, 50, 80, 33], 31)

  return [
    {
      id: 'basic-radar',
      title: 'Basic Radar Chart',
      subtitle: 'Single-series hexagonal web comparing six monthly dimensions',
      badge: '6 Axes · 1 Series',
      exportName: 'basic-radar-chart',
      data: {
        labels: basicLabels,
        datasets: [
          {
            label: 'Series 1',
            data: basicData,
            borderColor: '#4f7df3',
            backgroundColor: `rgba(79, 125, 243, ${alpha})`,
            borderWidth: 2,
            pointBackgroundColor: '#4f7df3',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 1,
            fill: true,
          },
        ],
      },
      options: buildRadarOptions({
        titleText: 'Basic Radar Chart',
        showLegend: false,
        showPointMarkers: true,
      }),
      plugins: [radarEnhancementsPlugin],
    },
    {
      id: 'multiple-series-radar',
      title: 'Radar Chart - Multiple Series',
      subtitle: 'Three overlapping annual profiles across 2011–2016 benchmarks',
      badge: '3 Series · 6 Years',
      exportName: 'multiple-series-radar-chart',
      data: {
        labels: multiYears,
        datasets: [
          {
            label: 'Series 1',
            data: series1,
            borderColor: '#4f7df3',
            backgroundColor: `rgba(79, 125, 243, ${alpha})`,
            borderWidth: 2,
            pointRadius: 0,
            fill: true,
          },
          {
            label: 'Series 2',
            data: series2,
            borderColor: '#e5738a',
            backgroundColor: `rgba(229, 115, 138, ${alpha})`,
            borderWidth: 2,
            pointRadius: 0,
            fill: true,
          },
          {
            label: 'Series 3',
            data: series3,
            borderColor: '#34d399',
            backgroundColor: `rgba(52, 211, 153, ${alpha})`,
            borderWidth: 2,
            pointRadius: 0,
            fill: true,
          },
        ],
      },
      options: buildRadarOptions({
        titleText: 'Radar Chart - Multi Series',
        showLegend: true,
        showPointMarkers: false,
      }),
      plugins: [radarEnhancementsPlugin],
    },
    {
      id: 'polygon-fill-radar',
      title: 'Radar Chart - Polygon Fill',
      subtitle: 'Weekly heptagon distribution with concentric band shading & value badges',
      badge: '7 Days · Badges',
      exportName: 'polygon-fill-radar-chart',
      data: {
        labels: weekLabels,
        datasets: [
          {
            label: 'Weekly Score',
            data: polygonData,
            borderColor: '#4f7df3',
            backgroundColor: `rgba(79, 125, 243, ${Math.min(0.45, alpha + 0.08)})`,
            borderWidth: 2,
            pointBackgroundColor: '#4f7df3',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 1,
            fill: true,
          },
        ],
      },
      options: buildRadarOptions({
        titleText: 'Radar with Polygon Fill',
        showLegend: false,
        concentricBands: true,
        valueBadges: true,
        showPointMarkers: true,
      }),
      plugins: [radarEnhancementsPlugin],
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
        <UBadge color="primary" variant="soft" size="sm">3 Radar Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Single, Multi & Polygon Fill</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Vertex Badges</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="op in ['subtle', 'medium', 'bold'] as const"
            :key="op"
            size="xs"
            :variant="fillOpacity === op ? 'soft' : 'ghost'"
            :color="fillOpacity === op ? 'primary' : 'neutral'"
            @click="fillOpacity = op"
          >
            {{ op.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="showBadges ? 'soft' : 'outline'"
          :color="showBadges ? 'primary' : 'neutral'"
          icon="i-lucide-tag"
          @click="showBadges = !showBadges"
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
            <Radar
              :key="`${card.id}-${showGrid}-${showBadges}-${fillOpacity}-${seedOffset}-${isDark}`"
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
