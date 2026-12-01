<script setup lang="ts">
import {
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import { Scatter } from 'vue-chartjs'

ChartJS.register(LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

interface ScatterPoint {
  x: number
  y: number
}

interface ScatterCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  data: ChartData<'scatter'>
  options: ChartOptions<'scatter'>
}

const colorMode = useColorMode()
const { activePalette } = useThemeEngine()

const isDark = computed(() => colorMode.value === 'dark')
const primaryColor = computed(() => activePalette.value?.hex || '#ea580c')
const gridColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'))
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const showGrid = ref(true)
const pointSize = ref<'sm' | 'md' | 'lg'>('md')
const seedOffset = ref(0)

const pointRadiusValue = computed(() => {
  if (pointSize.value === 'sm') return 4
  if (pointSize.value === 'lg') return 8
  return 6
})

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

// Deterministic pseudo-random generator for reproducible & shuffleable dummy data
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

function generateCluster(
  count: number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  seedBase: number,
): ScatterPoint[] {
  const pts: ScatterPoint[] = []
  for (let i = 0; i < count; i++) {
    const rx = seededRandom(seedBase + seedOffset.value * 31 + i * 2)
    const ry = seededRandom(seedBase + seedOffset.value * 31 + i * 2 + 1)
    pts.push({
      x: Number((xMin + rx * (xMax - xMin)).toFixed(1)),
      y: Number((yMin + ry * (yMax - yMin)).toFixed(1)),
    })
  }
  return pts
}

function formatDayOffset(dayOffset: number): string {
  const base = new Date(2017, 1, 11) // 11 Feb 2017
  const d = new Date(base.getTime() + dayOffset * 86400000)
  const day = String(d.getDate()).padStart(2, '0')
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ]
  if (d.getMonth() === 2 && d.getDate() === 1) return "Mar '17"
  return `${day} ${months[d.getMonth()]}`
}

// Custom canvas markers for the Images Scatter Chart
const userMarkerCanvas = ref<HTMLCanvasElement | null>(null)
const instagramMarkerCanvas = ref<HTMLCanvasElement | null>(null)

function createUserAvatarMarker(): HTMLCanvasElement | null {
  if (import.meta.server) return null
  const size = 28
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  // Outer circle
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2)
  ctx.fillStyle = '#3b82f6'
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = '#ffffff'
  ctx.stroke()

  // Head
  ctx.beginPath()
  ctx.arc(size / 2, size / 2 - 3, 4.2, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.fill()

  // Shoulders
  ctx.beginPath()
  ctx.arc(size / 2, size / 2 + 9, 7, Math.PI, 0, false)
  ctx.fillStyle = '#ffffff'
  ctx.fill()

  return canvas
}

function createInstagramBadgeMarker(): HTMLCanvasElement | null {
  if (import.meta.server) return null
  const size = 28
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const grad = ctx.createLinearGradient(0, size, size, 0)
  grad.addColorStop(0, '#f59e0b')
  grad.addColorStop(0.5, '#ec4899')
  grad.addColorStop(1, '#8b5cf6')

  // Outer circle
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2)
  ctx.fillStyle = grad
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = '#ffffff'
  ctx.stroke()

  // Camera rounded rect outline
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.roundRect(7.5, 7.5, 13, 13, 3.5)
  ctx.stroke()

  // Lens circle
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, 3.2, 0, Math.PI * 2)
  ctx.stroke()

  // Flash dot
  ctx.beginPath()
  ctx.arc(17.5, 10.5, 1, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.fill()

  return canvas
}

onMounted(() => {
  userMarkerCanvas.value = createUserAvatarMarker()
  instagramMarkerCanvas.value = createInstagramBadgeMarker()
})

function buildBaseOptions(overrides: {
  xMin?: number
  xMax?: number
  yMin?: number
  yMax?: number
  xStep?: number
  yStep?: number
  xFormatter?: (val: number) => string
  tooltipLabel?: (ctx: { dataset: { label?: string }; parsed: { x: number; y: number } }) => string
}): ChartOptions<'scatter'> {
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
            const x = context.parsed.x ?? 0
            const y = context.parsed.y ?? 0
            if (overrides.tooltipLabel) {
              return overrides.tooltipLabel({
                dataset: context.dataset,
                parsed: { x, y },
              })
            }
            return `${context.dataset.label}: (${x}, ${y})`
          },
        },
      },
    },
    scales: {
      x: {
        type: 'linear',
        min: overrides.xMin,
        max: overrides.xMax,
        grid: {
          display: showGrid.value,
          color: gridColor.value,
        },
        border: { display: false },
        ticks: {
          color: tickColor.value,
          stepSize: overrides.xStep,
          font: { size: 11 },
          callback(value) {
            const num = Number(value)
            return overrides.xFormatter ? overrides.xFormatter(num) : String(num)
          },
        },
      },
      y: {
        type: 'linear',
        min: overrides.yMin,
        max: overrides.yMax,
        grid: {
          display: showGrid.value,
          color: gridColor.value,
        },
        border: { display: false },
        ticks: {
          color: tickColor.value,
          stepSize: overrides.yStep,
          font: { size: 11 },
        },
      },
    },
  }
}

const chartCards = computed<ScatterCardConfig[]>(() => {
  const r = pointRadiusValue.value

  // 1. Basic Scatter Chart (Sample A, Sample B, Sample C)
  const basicData: ChartData<'scatter'> = {
    datasets: [
      {
        label: 'SAMPLE A',
        data: generateCluster(22, 1.5, 31, 0.5, 11.5, 11),
        backgroundColor: 'rgba(59, 130, 246, 0.85)',
        borderColor: '#3b82f6',
        borderWidth: 1,
        pointRadius: r,
        pointHoverRadius: r + 2.5,
      },
      {
        label: 'SAMPLE B',
        data: generateCluster(28, 0.5, 36, 2.5, 18.5, 101),
        backgroundColor: 'rgba(139, 92, 246, 0.85)',
        borderColor: '#8b5cf6',
        borderWidth: 1,
        pointRadius: r,
        pointHoverRadius: r + 2.5,
      },
      {
        label: 'SAMPLE C',
        data: generateCluster(24, 11, 33, 0.2, 21.5, 211),
        backgroundColor: 'rgba(245, 158, 11, 0.85)',
        borderColor: '#f59e0b',
        borderWidth: 1,
        pointRadius: r,
        pointHoverRadius: r + 2.5,
      },
    ],
  }

  // 2. Datetime Scatter Chart (Team 1..5 over Feb-Mar dates)
  const datetimeData: ChartData<'scatter'> = {
    datasets: [
      {
        label: 'TEAM 1',
        data: generateCluster(24, 0, 30, 12, 60, 311),
        backgroundColor: 'rgba(59, 130, 246, 0.85)',
        borderColor: '#3b82f6',
        pointRadius: r,
        pointHoverRadius: r + 2.5,
      },
      {
        label: 'TEAM 2',
        data: generateCluster(18, 1, 24, 18, 60, 411),
        backgroundColor: 'rgba(139, 92, 246, 0.85)',
        borderColor: '#8b5cf6',
        pointRadius: r,
        pointHoverRadius: r + 2.5,
      },
      {
        label: 'TEAM 3',
        data: generateCluster(20, 2, 30, 10, 56, 511),
        backgroundColor: 'rgba(16, 185, 129, 0.85)',
        borderColor: '#10b981',
        pointRadius: r,
        pointHoverRadius: r + 2.5,
      },
      {
        label: 'TEAM 4',
        data: generateCluster(10, 0, 16, 12, 58, 611),
        backgroundColor: 'rgba(245, 158, 11, 0.85)',
        borderColor: '#f59e0b',
        pointRadius: r,
        pointHoverRadius: r + 2.5,
      },
      {
        label: 'TEAM 5',
        data: generateCluster(14, 4, 29, 14, 59, 711),
        backgroundColor: 'rgba(14, 165, 233, 0.85)',
        borderColor: '#0ea5e9',
        pointRadius: r,
        pointHoverRadius: r + 2.5,
      },
    ],
  }

  // 3. Images Scatter Chart (User vs Instagram custom markers)
  const imagesData: ChartData<'scatter'> = {
    datasets: [
      {
        label: 'User',
        data: generateCluster(10, 6, 22, 2, 14, 811),
        backgroundColor: '#3b82f6',
        borderColor: '#ffffff',
        pointStyle: userMarkerCanvas.value ?? 'circle',
        pointRadius: r + 5,
        pointHoverRadius: r + 7,
      },
      {
        label: 'Instagram',
        data: generateCluster(20, 8, 31, 1.5, 12.5, 911),
        backgroundColor: '#ec4899',
        borderColor: '#ffffff',
        pointStyle: instagramMarkerCanvas.value ?? 'rectRounded',
        pointRadius: r + 5,
        pointHoverRadius: r + 7,
      },
    ],
  }

  // 4. Performance Quadrant Scatter Chart
  const quadrantData: ChartData<'scatter'> = {
    datasets: [
      {
        label: 'API Endpoints',
        data: generateCluster(18, 15, 88, 20, 92, 1011),
        backgroundColor: primaryColor.value,
        borderColor: primaryColor.value,
        pointRadius: r,
        pointHoverRadius: r + 2.5,
      },
      {
        label: 'Edge Workers',
        data: generateCluster(16, 5, 48, 55, 98, 1111),
        backgroundColor: 'rgba(16, 185, 129, 0.85)',
        borderColor: '#10b981',
        pointRadius: r,
        pointHoverRadius: r + 2.5,
      },
      {
        label: 'Batch Jobs',
        data: generateCluster(14, 45, 95, 10, 60, 1211),
        backgroundColor: 'rgba(244, 63, 94, 0.85)',
        borderColor: '#f43f5e',
        pointRadius: r,
        pointHoverRadius: r + 2.5,
      },
    ],
  }

  return [
    {
      id: 'basic',
      title: 'Basic Scatter Chart',
      subtitle: 'Multi-sample numerical distribution across X/Y coordinates',
      badge: '3 Series · 74 pts',
      exportName: 'basic-scatter',
      data: basicData,
      options: buildBaseOptions({
        xMin: 0,
        xMax: 40,
        yMin: 0,
        yMax: 35,
        xStep: 4,
        yStep: 5,
      }),
    },
    {
      id: 'datetime',
      title: 'Datetime Scatter Chart',
      subtitle: 'Team activity velocity tracked over a 30-day sprint window',
      badge: '5 Teams · 86 pts',
      exportName: 'datetime-scatter',
      data: datetimeData,
      options: buildBaseOptions({
        xMin: 0,
        xMax: 30,
        yMin: 10,
        yMax: 70,
        xStep: 3,
        yStep: 10,
        xFormatter: (val) => formatDayOffset(Math.round(val)),
        tooltipLabel: ({ dataset, parsed }) =>
          `${dataset.label}: ${formatDayOffset(Math.round(parsed.x))} · Score ${parsed.y}`,
      }),
    },
    {
      id: 'images',
      title: 'Images Scatter Chart',
      subtitle: 'Custom avatar and social icon markers mapped by engagement',
      badge: 'Custom Markers · 30 pts',
      exportName: 'images-scatter',
      data: imagesData,
      options: buildBaseOptions({
        xMin: 0,
        xMax: 40,
        yMin: 0,
        yMax: 16,
        xStep: 4,
        yStep: 2,
      }),
    },
    {
      id: 'quadrant',
      title: 'Latency vs Throughput Scatter',
      subtitle: 'Service tier distribution comparing response time and success rate',
      badge: '3 Tiers · 48 pts',
      exportName: 'latency-throughput-scatter',
      data: quadrantData,
      options: buildBaseOptions({
        xMin: 0,
        xMax: 100,
        yMin: 0,
        yMax: 100,
        xStep: 20,
        yStep: 20,
        xFormatter: (val) => `${val}ms`,
        tooltipLabel: ({ dataset, parsed }) =>
          `${dataset.label}: ${parsed.x}ms latency · ${parsed.y}% SLA`,
      }),
    },
  ]
})

function triggerDownload(url: string, filename: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function getExportDataUrl(
  cardId: string,
): { dataUrl: string; width: number; height: number } | null {
  const container = cardRefs.value[cardId]
  const canvas = container?.querySelector('canvas')
  if (!canvas) return null

  const offscreen = document.createElement('canvas')
  offscreen.width = canvas.width
  offscreen.height = canvas.height
  const ctx = offscreen.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = isDark.value ? '#0a0a0a' : '#ffffff'
  ctx.fillRect(0, 0, offscreen.width, offscreen.height)
  ctx.drawImage(canvas, 0, 0)

  return {
    dataUrl: offscreen.toDataURL('image/png'),
    width: offscreen.width,
    height: offscreen.height,
  }
}

function downloadPng(card: ScatterCardConfig) {
  if (import.meta.server) return
  const exported = getExportDataUrl(card.id)
  if (!exported) return
  triggerDownload(exported.dataUrl, `viper-${card.exportName}.png`)
}

function downloadSvg(card: ScatterCardConfig) {
  if (import.meta.server) return
  const exported = getExportDataUrl(card.id)
  if (!exported) return

  const bg = isDark.value ? '#0a0a0a' : '#ffffff'
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${exported.width}" height="${exported.height}" viewBox="0 0 ${exported.width} ${exported.height}">`,
    `<rect width="100%" height="100%" fill="${bg}" />`,
    `<image href="${exported.dataUrl}" width="${exported.width}" height="${exported.height}" />`,
    '</svg>',
  ].join('')

  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  triggerDownload(url, `viper-${card.exportName}.svg`)
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Controls & Quick Stats Bar -->
    <div
      class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-(--border-default) bg-(--bg-surface) px-5 py-3.5"
    >
      <div class="flex flex-wrap items-center gap-2">
        <UBadge color="primary" variant="soft" size="sm">4 Scatter Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">14 Interactive Series</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">238 Data Points</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="size in ['sm', 'md', 'lg'] as const"
            :key="size"
            size="xs"
            :variant="pointSize === size ? 'soft' : 'ghost'"
            :color="pointSize === size ? 'primary' : 'neutral'"
            @click="pointSize = size"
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
              @click="downloadPng(card)"
            >
              PNG
            </UButton>
            <UButton
              size="xs"
              variant="ghost"
              color="neutral"
              icon="i-lucide-file-code"
              :aria-label="`Download ${card.title} as SVG`"
              @click="downloadSvg(card)"
            >
              SVG
            </UButton>
          </div>
        </div>

        <ClientOnly>
          <div class="relative h-72 w-full min-w-0 overflow-hidden">
            <Scatter :data="card.data" :options="card.options" />
          </div>
          <template #fallback>
            <AppLoadingSkeleton preset="chart" />
          </template>
        </ClientOnly>
      </div>
    </div>
  </div>
</template>
