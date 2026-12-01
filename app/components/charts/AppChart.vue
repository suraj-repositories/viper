<script setup lang="ts">
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  ScatterController,
  Title,
  Tooltip,
  type ChartData,
  type ChartOptions,
  type ScriptableContext,
} from 'chart.js'
import { Bar, Doughnut, Line, Pie, Scatter } from 'vue-chartjs'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  ScatterController,
  Title,
  Tooltip,
  Legend,
  Filler,
)

export type ChartVariant = 'line' | 'area' | 'bar' | 'donut' | 'pie' | 'sparkline' | 'scatter'

export interface ChartDatasetInput {
  label: string
  data: number[]
  color?: string
}

const props = withDefaults(
  defineProps<{
    variant?: ChartVariant
    labels: string[]
    datasets: ChartDatasetInput[]
    title?: string
    subtitle?: string
    height?: number
    loading?: boolean
    showLegend?: boolean
    exportable?: boolean
    exportFilename?: string
  }>(),
  {
    variant: 'line',
    title: undefined,
    subtitle: undefined,
    height: 260,
    loading: false,
    showLegend: true,
    exportable: true,
    exportFilename: 'viper-chart',
  },
)

const colorMode = useColorMode()
const { activePalette } = useThemeEngine()
const containerRef = ref<HTMLElement | null>(null)

const palette = computed(() => {
  const primary = activePalette.value?.hex || '#ea580c'
  return [primary, '#f59e0b', '#059669', '#0ea5e9', '#8b5cf6', '#e11d48']
})

const isDark = computed(() => colorMode.value === 'dark')
const gridColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'))
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return hex
  const r = Number.parseInt(clean.slice(0, 2), 16)
  const g = Number.parseInt(clean.slice(2, 4), 16)
  const b = Number.parseInt(clean.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function createVerticalGradient(
  context: {
    chart: { ctx: CanvasRenderingContext2D; chartArea?: { top: number; bottom: number } }
  },
  topColor: string,
  bottomColor: string,
) {
  const { ctx, chartArea } = context.chart
  if (!chartArea) return topColor
  const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
  gradient.addColorStop(0, topColor)
  gradient.addColorStop(1, bottomColor)
  return gradient
}

const chartData = computed<ChartData<'line' | 'bar' | 'doughnut' | 'pie' | 'scatter'>>(() => {
  const isCircular = props.variant === 'donut' || props.variant === 'pie'
  const isArea = props.variant === 'area' || props.variant === 'sparkline'
  const isBar = props.variant === 'bar'
  const isScatter = props.variant === 'scatter'
  const activeColors = palette.value

  if (isScatter) {
    return {
      datasets: props.datasets.map((ds, index) => {
        const baseColor = ds.color ?? activeColors[index % activeColors.length] ?? '#ea580c'
        return {
          label: ds.label,
          data: ds.data as unknown as { x: number; y: number }[],
          backgroundColor: hexToRgba(baseColor, 0.7),
          borderColor: baseColor,
          borderWidth: 1.5,
          pointRadius: 5,
          pointHoverRadius: 7,
          pointStyle: 'circle' as const,
        }
      }),
    } as ChartData<'scatter'>
  }

  return {
    labels: props.labels,
    datasets: props.datasets.map((ds, index) => {
      const baseColor = ds.color ?? activeColors[index % activeColors.length] ?? '#ea580c'
      if (isCircular) {
        return {
          label: ds.label,
          data: ds.data,
          backgroundColor: props.labels.map(
            (_, i) => activeColors[i % activeColors.length] ?? baseColor,
          ),
          borderWidth: 0,
        }
      }

      if (isBar) {
        return {
          label: ds.label,
          data: ds.data,
          borderColor: baseColor,
          backgroundColor: (ctx: ScriptableContext<'bar'>) =>
            createVerticalGradient(ctx, hexToRgba(baseColor, 0.9), hexToRgba(baseColor, 0.38)),
          borderWidth: 1,
          borderRadius: 6,
          borderSkipped: false,
        }
      }

      return {
        label: ds.label,
        data: ds.data,
        borderColor: baseColor,
        backgroundColor: (ctx: ScriptableContext<'line'>) =>
          createVerticalGradient(
            ctx,
            hexToRgba(baseColor, isArea ? 0.34 : 0.16),
            hexToRgba(baseColor, 0.01),
          ),
        fill: isArea || props.variant === 'line',
        tension: 0.38,
        borderWidth: 2,
        pointRadius: props.variant === 'sparkline' ? 0 : 2.5,
        pointHoverRadius: 4,
      }
    }),
  }
})

const chartOptions = computed<ChartOptions<'line' | 'bar' | 'doughnut' | 'pie'>>(() => {
  const isCircular = props.variant === 'donut' || props.variant === 'pie'
  const isSparkline = props.variant === 'sparkline'

  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: !isSparkline && props.showLegend,
        position: 'bottom',
        labels: {
          color: tickColor.value,
          boxWidth: 10,
          usePointStyle: true,
        },
      },
      tooltip: {
        enabled: !isSparkline,
        backgroundColor: isDark.value ? '#18181b' : '#09090b',
        titleColor: '#fafafa',
        bodyColor: '#d4d4d8',
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales:
      isCircular || isSparkline
        ? isSparkline
          ? { x: { display: false }, y: { display: false } }
          : undefined
        : {
            x: {
              grid: { display: false },
              ticks: { color: tickColor.value, font: { size: 11 } },
            },
            y: {
              grid: { color: gridColor.value },
              ticks: { color: tickColor.value, font: { size: 11 } },
              border: { display: false },
            },
          },
  }
})

const lineData = computed(() => chartData.value as ChartData<'line'>)
const barData = computed(() => chartData.value as ChartData<'bar'>)
const doughnutData = computed(() => chartData.value as ChartData<'doughnut'>)
const pieData = computed(() => chartData.value as ChartData<'pie'>)

const lineOptions = computed(() => chartOptions.value as ChartOptions<'line'>)
const barOptions = computed(() => chartOptions.value as ChartOptions<'bar'>)
const doughnutOptions = computed(() => chartOptions.value as ChartOptions<'doughnut'>)
const pieOptions = computed(() => chartOptions.value as ChartOptions<'pie'>)

function triggerDownload(url: string, filename: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function getExportDataUrl(): { dataUrl: string; width: number; height: number } | null {
  const canvas = containerRef.value?.querySelector('canvas')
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

function downloadPng() {
  if (import.meta.server) return
  const exported = getExportDataUrl()
  if (!exported) return
  triggerDownload(exported.dataUrl, `${props.exportFilename}-${props.variant}.png`)
}

function downloadSvg() {
  if (import.meta.server) return
  const exported = getExportDataUrl()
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
  triggerDownload(url, `${props.exportFilename}-${props.variant}.svg`)
  URL.revokeObjectURL(url)
}
</script>

<template>
  <AppLoadingSkeleton v-if="loading" preset="chart" />
  <ClientOnly v-else>
    <div ref="containerRef" class="w-full min-w-0 space-y-3">
      <div
        v-if="title || (exportable && variant !== 'sparkline')"
        class="flex items-start justify-between gap-3"
      >
        <div v-if="title" class="min-w-0">
          <h2 class="text-sm font-semibold text-(--fg-primary)">{{ title }}</h2>
          <p v-if="subtitle" class="text-xs text-(--fg-muted)">{{ subtitle }}</p>
        </div>
        <div v-else />
        <div v-if="exportable && variant !== 'sparkline'" class="flex shrink-0 items-center gap-1">
          <UButton
            size="xs"
            variant="ghost"
            color="neutral"
            icon="i-lucide-image"
            aria-label="Download chart as PNG"
            @click="downloadPng"
          >
            PNG
          </UButton>
          <UButton
            size="xs"
            variant="ghost"
            color="neutral"
            icon="i-lucide-file-code"
            aria-label="Download chart as SVG"
            @click="downloadSvg"
          >
            SVG
          </UButton>
        </div>
      </div>
      <div class="relative w-full min-w-0 overflow-hidden" :style="{ height: `${height}px` }">
        <Bar v-if="variant === 'bar'" :data="barData" :options="barOptions" />
        <Doughnut v-else-if="variant === 'donut'" :data="doughnutData" :options="doughnutOptions" />
        <Pie v-else-if="variant === 'pie'" :data="pieData" :options="pieOptions" />
        <Line v-else :data="lineData" :options="lineOptions" />
      </div>
    </div>
    <template #fallback>
      <AppLoadingSkeleton preset="chart" />
    </template>
  </ClientOnly>
</template>
