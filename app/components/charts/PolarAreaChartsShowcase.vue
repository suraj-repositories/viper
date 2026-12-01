<script setup lang="ts">
import {
  ArcElement,
  Chart as ChartJS,
  Legend,
  RadialLinearScale,
  Title,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import { PolarArea } from 'vue-chartjs'

ChartJS.register(RadialLinearScale, ArcElement, Title, Tooltip, Legend)

interface PolarCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  data: ChartData<'polarArea'>
  options: ChartOptions<'polarArea'>
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const gridColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.08)'))
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const showGrid = ref(true)
const showBorder = ref(true)
const fillTone = ref<'soft' | 'medium' | 'solid'>('medium')
const seedOffset = ref(0)

const alphaValue = computed(() => {
  if (fillTone.value === 'soft') return 0.45
  if (fillTone.value === 'solid') return 0.92
  return 0.72
})

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function jitter(values: number[], seedBase: number, min = 4, max = 24): number[] {
  if (seedOffset.value === 0) return values
  return values.map((v, idx) => {
    const x = Math.sin((seedBase + seedOffset.value * 23 + idx * 7) * 9301 + 49297) * 233280
    const rand = (x - Math.floor(x)) * 2 - 1
    return Math.max(min, Math.min(max, Math.round(v + rand * 5)))
  })
}

const chartCards = computed<PolarCardConfig[]>(() => {
  const alpha = alphaValue.value
  const borderW = showBorder.value ? 1.5 : 0

  // 1. Basic Polararea Chart (9 series around 360°, 0..25 scale)
  const basicSeries = [
    { label: 'series-1', base: 14, rgb: '91, 141, 239' },
    { label: 'series-2', base: 20, rgb: '139, 92, 246' },
    { label: 'series-3', base: 17, rgb: '157, 78, 122' },
    { label: 'series-4', base: 13, rgb: '230, 138, 62' },
    { label: 'series-5', base: 10, rgb: '45, 180, 140' },
    { label: 'series-6', base: 6, rgb: '91, 141, 239' },
    { label: 'series-7', base: 8, rgb: '139, 92, 246' },
    { label: 'series-8', base: 13, rgb: '157, 78, 122' },
    { label: 'series-9', base: 22, rgb: '230, 138, 62' },
  ]
  const basicValues = jitter(
    basicSeries.map((s) => s.base),
    11,
    4,
    24,
  )

  // 2. Monochrome Polararea Chart (Rose A - Rose E)
  const monoSeries = [
    { label: 'Rose A', value: 18, shade: '100, 116, 139' },
    { label: 'Rose B', value: 19, shade: '120, 132, 148' },
    { label: 'Rose C', value: 20, shade: '140, 150, 164' },
    { label: 'Rose D', value: 21, shade: '158, 167, 179' },
    { label: 'Rose E', value: 22, shade: '178, 186, 196' },
  ]
  const monoValues = jitter(
    monoSeries.map((m) => m.value),
    21,
    10,
    25,
  )

  return [
    {
      id: 'basic-polararea',
      title: 'Basic Polararea Chart',
      subtitle: 'Equal-angle radial sectors scaled by magnitude across nine series',
      badge: '9 Series · 0–25',
      exportName: 'basic-polararea-chart',
      data: {
        labels: basicSeries.map((s) => s.label),
        datasets: [
          {
            label: 'Value',
            data: basicValues,
            backgroundColor: basicSeries.map((s) => `rgba(${s.rgb}, ${alpha})`),
            borderColor: basicSeries.map((s) => `rgba(${s.rgb}, 0.95)`),
            borderWidth: borderW,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'nearest',
          intersect: true,
        },
        plugins: {
          title: {
            display: true,
            text: 'Basic Polararea Chart',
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
              padding: 10,
              usePointStyle: false,
              font: { size: 10, weight: 500 },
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
          r: {
            min: 0,
            max: 25,
            startAngle: 0,
            grid: {
              display: showGrid.value,
              color: gridColor.value,
              circular: true,
            },
            angleLines: {
              display: showGrid.value,
              color: gridColor.value,
            },
            pointLabels: {
              display: false,
            },
            ticks: {
              stepSize: 5,
              color: tickColor.value,
              backdropColor: 'transparent',
              showLabelBackdrop: false,
              font: { size: 9 },
            },
          },
        },
      },
    },
    {
      id: 'monochrome-polararea',
      title: 'Monochrome Polararea Chart',
      subtitle: 'Stepped slate-gray radial slices comparing five rose categories',
      badge: '5 Categories · Monochrome',
      exportName: 'monochrome-polararea-chart',
      data: {
        labels: monoSeries.map((m) => m.label),
        datasets: [
          {
            label: 'Share',
            data: monoValues,
            backgroundColor: monoSeries.map(
              (m) => `rgba(${m.shade}, ${Math.min(0.96, alpha + 0.14)})`,
            ),
            borderColor: isDark.value ? '#18181b' : '#ffffff',
            borderWidth: borderW,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'nearest',
          intersect: true,
        },
        plugins: {
          title: {
            display: true,
            text: 'Monochrome Polararea Chart',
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
          r: {
            min: 0,
            max: 25,
            startAngle: 0,
            grid: {
              display: false,
            },
            angleLines: {
              display: false,
            },
            pointLabels: {
              display: false,
            },
            ticks: {
              display: false,
            },
          },
        },
      },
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
        <UBadge color="primary" variant="soft" size="sm">2 Polar Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">14 Radial Sectors</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Multi-Color & Monochrome</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="tone in ['soft', 'medium', 'solid'] as const"
            :key="tone"
            size="xs"
            :variant="fillTone === tone ? 'soft' : 'ghost'"
            :color="fillTone === tone ? 'primary' : 'neutral'"
            @click="fillTone = tone"
          >
            {{ tone.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="showBorder ? 'soft' : 'outline'"
          :color="showBorder ? 'primary' : 'neutral'"
          icon="i-lucide-square"
          @click="showBorder = !showBorder"
        >
          Borders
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
            <PolarArea
              :key="`${card.id}-${showGrid}-${showBorder}-${fillTone}-${seedOffset}-${isDark}`"
              :data="card.data"
              :options="card.options"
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
