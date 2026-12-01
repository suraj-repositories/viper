<script setup lang="ts">
import {
  ArcElement,
  Chart as ChartJS,
  Legend,
  Tooltip,
  type ChartData,
  type ChartDataset,
  type ChartOptions,
  type Color,
  type Plugin,
  type ScriptableContext,
} from 'chart.js'
import { Doughnut } from 'vue-chartjs'
import { computed, ref, type ComponentPublicInstance } from 'vue'
import { useColorMode } from '#imports'

ChartJS.register(ArcElement, Tooltip, Legend)

type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly (infer U)[]
    ? readonly DeepPartial<U>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T

type DoughnutColor = Color | ((ctx: ScriptableContext<'doughnut'>) => CanvasGradient | string)

interface RadialOverlayOptions {
  kind?: 'semi-gauge'
  strokedGauge?: boolean
  value?: number
  centerTitle?: string
  centerTitleColor?: string
  centerTitleFont?: string
  centerValue?: string
  centerValueColor?: string
  centerValueFont?: string
  centerSub?: string
  centerSubColor?: string
  centerSubFont?: string
}

interface RadialRingSpec {
  radius: string
  cutout: string
}

declare module 'chart.js' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface PluginOptionsByType<TType> {
    radialOverlay?: RadialOverlayOptions
  }

  interface ChartDatasetPropertiesByType<TType, TData, TLabel> {
    radius?: string | number
    cutout?: string | number
  }
}

interface RadialSegment {
  label: string
  value: number
  color: string
}

interface RadialCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  kind:
    'single' | 'multiple' | 'custom-angle' | 'gradient' | 'image' | 'stroked-gauge' | 'semi-gauge'
  compact?: boolean
  data: ChartData<'doughnut'>
  options: ChartOptions<'doughnut'>
  plugins?: Plugin<'doughnut'>[]
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))
const trackBaseColor = computed(() =>
  isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(228,228,231,0.75)',
)

const roundCaps = ref(true)
const ringThickness = ref<'thin' | 'md' | 'thick'>('md')
const seedOffset = ref(0)

const cutoutValue = computed(() => {
  if (ringThickness.value === 'thin') return '82%'
  if (ringThickness.value === 'thick') return '64%'
  return '74%'
})

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function jitterPct(val: number, seedBase: number, idx: number, min = 15, max = 96): number {
  if (seedOffset.value === 0) return val
  const x = Math.sin((seedBase + seedOffset.value * 23 + idx * 7) * 9301 + 49297) * 233280
  const rand = (x - Math.floor(x)) * 2 - 1
  return Math.max(min, Math.min(max, Math.round(val + rand * 10)))
}

function makeHorizontalGradient(
  ctx: ScriptableContext<'doughnut'>,
  stops: Array<{ offset: number; color: string }>,
  fallback: string,
): CanvasGradient | string {
  const { chart } = ctx
  const { ctx: c, chartArea } = chart
  if (!chartArea || chartArea.right <= chartArea.left) return fallback
  const grad = c.createLinearGradient(
    chartArea.left,
    chartArea.top,
    chartArea.right,
    chartArea.bottom,
  )
  for (const s of stops) {
    grad.addColorStop(s.offset, s.color)
  }
  return grad
}

const radialCenterPlugin: Plugin<'doughnut'> = {
  id: 'radialCenterPlugin',
  afterDraw(chart) {
    const cfg: DeepPartial<RadialOverlayOptions> | undefined = chart.options.plugins?.radialOverlay
    if (!cfg) return

    const { ctx, chartArea } = chart
    if (!chartArea) return

    const cx = (chartArea.left + chartArea.right) / 2
    const cy = (chartArea.top + chartArea.bottom) / 2
    const outerR = Math.min(chartArea.right - chartArea.left, chartArea.bottom - chartArea.top) / 2

    ctx.save()

    // Stroked Gauge segmented ticks
    if (cfg.strokedGauge) {
      const pct: number = cfg.value ?? 67
      const startAngle = (-215 * Math.PI) / 180
      const sweepAngle = (250 * Math.PI) / 180
      const activeEndAngle = startAngle + sweepAngle * (pct / 100)
      const totalTicks = 44
      const rInner = outerR * 0.72
      const rOuter = outerR * 0.94

      for (let i = 0; i < totalTicks; i++) {
        const t = i / (totalTicks - 1)
        const angle = startAngle + sweepAngle * t
        const isActive = angle <= activeEndAngle + 0.01

        ctx.strokeStyle = isActive
          ? i > totalTicks * 0.65
            ? '#4f7df3'
            : '#5b8def'
          : isDark.value
            ? 'rgba(255,255,255,0.1)'
            : 'rgba(228,228,231,0.85)'
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.moveTo(cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner)
        ctx.lineTo(cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter)
        ctx.stroke()
      }
    }

    // Center text
    if (cfg.centerTitle || cfg.centerValue || cfg.centerSub) {
      const isSemi = cfg.kind === 'semi-gauge'
      const baseY = isSemi ? cy + outerR * 0.22 : cy

      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      if (cfg.centerTitle) {
        ctx.fillStyle = cfg.centerTitleColor ?? tickColor.value
        ctx.font = cfg.centerTitleFont ?? '500 12px sans-serif'
        ctx.fillText(cfg.centerTitle, cx, isSemi ? baseY - 26 : baseY - 12)
      }

      if (cfg.centerValue) {
        ctx.fillStyle = cfg.centerValueColor ?? (isDark.value ? '#fafafa' : '#18181b')
        ctx.font = cfg.centerValueFont ?? '700 22px sans-serif'
        ctx.fillText(cfg.centerValue, cx, isSemi ? baseY : baseY + 12)
      }

      if (cfg.centerSub) {
        ctx.fillStyle = cfg.centerSubColor ?? '#4f7df3'
        ctx.font = cfg.centerSubFont ?? '600 11px sans-serif'
        ctx.fillText(cfg.centerSub, cx, baseY + 31)
      }
    }

    ctx.restore()
  },
}

function buildRingDataset(params: {
  label: string
  value: number
  max?: number
  color: DoughnutColor
  trackColor?: DoughnutColor
  cutout?: string
  rotation?: number
  circumference?: number
  borderRadius?: number
}): {
  data: ChartData<'doughnut'>
  options: ChartOptions<'doughnut'>
} {
  const {
    label,
    value,
    max = 100,
    color,
    trackColor = trackBaseColor.value,
    cutout = cutoutValue.value,
    rotation = 0,
    circumference = 360,
    borderRadius = roundCaps.value ? 999 : 0,
  } = params

  const clamped = Math.max(0, Math.min(max, value))
  const remainder = Math.max(0, max - clamped)

  const dataset: ChartDataset<'doughnut', number[]> = {
    label,
    data: [clamped, remainder],
    backgroundColor: [color, trackColor] as unknown as Color[],
    borderWidth: 0,
    borderRadius,
  }

  return {
    data: {
      labels: [label, 'Remaining'],
      datasets: [dataset],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout,
      rotation,
      circumference,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isDark.value ? '#18181b' : '#09090b',
          titleColor: '#fafafa',
          bodyColor: '#d4d4d8',
          padding: 10,
          cornerRadius: 8,
          filter(item) {
            return item.dataIndex === 0
          },
          callbacks: {
            label(ctx) {
              return `${label}: ${ctx.raw}${max === 100 ? '%' : ''}`
            },
          },
        },
      },
    },
  }
}

const customAngleItems = computed<RadialSegment[]>(() => [
  { label: 'Vimeo', value: jitterPct(76, 31, 0), color: '#5b8def' },
  { label: 'Messenger', value: jitterPct(67, 31, 1), color: '#8b5cf6' },
  { label: 'Facebook', value: jitterPct(61, 31, 2), color: '#f47296' },
  { label: 'LinkedIn', value: jitterPct(90, 31, 3), color: '#f59e0b' },
])

const chartCards = computed<RadialCardConfig[]>(() => {
  const cap = roundCaps.value ? 999 : 0
  const baseCutout = cutoutValue.value

  // 1. Simple Radialbar Chart
  const cricketPct = jitterPct(70, 11, 0)
  const simpleRing = buildRingDataset({
    label: 'Cricket',
    value: cricketPct,
    color: '#5b8def',
    cutout: baseCutout,
    borderRadius: cap,
  })
  simpleRing.options.plugins = {
    ...simpleRing.options.plugins,
    radialOverlay: {
      centerTitle: 'Cricket',
      centerTitleColor: '#4f7df3',
      centerTitleFont: '600 12px sans-serif',
      centerValue: `${cricketPct}%`,
      centerValueColor: tickColor.value,
      centerValueFont: '500 13px sans-serif',
    },
  }

  // 2. Multiple Radialbar Chart (distinct concentric ring sizes)
  const multiItems: RadialSegment[] = [
    { label: 'Apples', value: jitterPct(44, 21, 0), color: '#f45b69' },
    { label: 'Bananas', value: jitterPct(55, 21, 1), color: '#f59e0b' },
    { label: 'Berries', value: jitterPct(67, 21, 2), color: '#34d399' },
    { label: 'Donuts', value: jitterPct(83, 21, 3), color: '#38bdf8' },
  ]
  const multiTotal = multiItems.reduce((sum, item) => sum + item.value, 0)
  const multiRadii: RadialRingSpec[] = [
    { radius: '52%', cutout: '76%' },
    { radius: '66%', cutout: '80%' },
    { radius: '80%', cutout: '83%' },
    { radius: '94%', cutout: '86%' },
  ]

  // 3. Custom Angle Circle Radialbar Chart
  const angleItems = customAngleItems.value
  const angleRadii: RadialRingSpec[] = [
    { radius: '54%', cutout: '76%' },
    { radius: '68%', cutout: '80%' },
    { radius: '82%', cutout: '83%' },
    { radius: '96%', cutout: '86%' },
  ]

  // 4. Gradient Radialbar Chart
  const gradPct = jitterPct(64, 41, 0)
  const gradRing = buildRingDataset({
    label: 'Percent',
    value: gradPct,
    color: (ctx: ScriptableContext<'doughnut'>) =>
      makeHorizontalGradient(
        ctx,
        [
          { offset: 0, color: '#86efac' },
          { offset: 0.55, color: '#38bdf8' },
          { offset: 1, color: '#0284c7' },
        ],
        '#38bdf8',
      ),
    cutout: baseCutout,
    borderRadius: cap,
  })
  gradRing.options.plugins = {
    ...gradRing.options.plugins,
    radialOverlay: {
      centerTitle: 'Percent',
      centerTitleColor: tickColor.value,
      centerTitleFont: '500 13px sans-serif',
      centerValue: `${gradPct}`,
      centerValueFont: '700 26px sans-serif',
    },
  }

  // 5. Radialbars with Image Chart
  const rocketPct = jitterPct(67, 51, 0)
  const rocketRing = buildRingDataset({
    label: 'Progress',
    value: rocketPct,
    color: isDark.value ? '#a8a29e' : '#d6d3ce',
    cutout: baseCutout,
    borderRadius: cap,
  })
  rocketRing.options.plugins = {
    ...rocketRing.options.plugins,
    radialOverlay: {
      centerValue: `${rocketPct}%`,
      centerValueFont: '600 14px sans-serif',
      centerValueColor: tickColor.value,
    },
  }

  // 6. Stroked Gauge Chart
  const gaugePct = jitterPct(67, 61, 0)
  const strokedGaugeData: ChartData<'doughnut'> = {
    labels: ['Median Ratio', 'Remaining'],
    datasets: [
      {
        label: 'Median Ratio',
        data: [gaugePct, 100 - gaugePct],
        backgroundColor: ['transparent', 'transparent'],
        borderWidth: 0,
      },
    ],
  }
  const strokedGaugeOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '76%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: isDark.value ? '#18181b' : '#09090b',
        titleColor: '#fafafa',
        bodyColor: '#d4d4d8',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label() {
            return `Median Ratio: ${gaugePct}%`
          },
        },
      },
      radialOverlay: {
        strokedGauge: true,
        value: gaugePct,
        centerValue: `${gaugePct}%`,
        centerValueFont: '600 14px sans-serif',
        centerValueColor: tickColor.value,
        centerSub: 'Median Ratio',
        centerSubColor: '#4f7df3',
      },
    },
  }

  // 7. Semi Circle Gauge Chart
  const semiPct = jitterPct(76, 71, 0)
  const semiRing = buildRingDataset({
    label: 'Gauge',
    value: semiPct,
    color: (ctx: ScriptableContext<'doughnut'>) =>
      makeHorizontalGradient(
        ctx,
        [
          { offset: 0, color: '#9ca3af' },
          { offset: 0.5, color: '#4b5563' },
          { offset: 1, color: '#374151' },
        ],
        '#4b5563',
      ),
    cutout: '72%',
    rotation: -90,
    circumference: 180,
    borderRadius: 0,
  })
  semiRing.options.plugins = {
    ...semiRing.options.plugins,
    radialOverlay: {
      kind: 'semi-gauge',
      centerValue: `${semiPct}%`,
      centerValueFont: '600 15px sans-serif',
      centerValueColor: tickColor.value,
    },
  }

  const multiDatasets: ChartDataset<'doughnut', number[]>[] = multiItems.map((m, idx) => ({
    label: m.label,
    data: [m.value, Math.max(0, 100 - m.value)],
    backgroundColor: [m.color, trackBaseColor.value],
    borderWidth: 0,
    borderRadius: cap,
    radius: multiRadii[idx]?.radius,
    cutout: multiRadii[idx]?.cutout,
  }))

  const angleDatasets: ChartDataset<'doughnut', number[]>[] = angleItems.map((c, idx) => ({
    label: c.label,
    data: [c.value, Math.max(0, 100 - c.value)],
    backgroundColor: [c.color, trackBaseColor.value],
    borderWidth: 0,
    borderRadius: cap,
    radius: angleRadii[idx]?.radius,
    cutout: angleRadii[idx]?.cutout,
  }))

  return [
    {
      id: 'simple-radialbar',
      title: 'Simple Radialbar Chart',
      subtitle: 'Single-metric circular progress ring with centered category label',
      badge: '1 Metric',
      exportName: 'simple-radialbar-chart',
      kind: 'single',
      data: simpleRing.data,
      options: simpleRing.options,
      plugins: [radialCenterPlugin],
    },
    {
      id: 'multiple-radialbar',
      title: 'Multiple Radialbar Chart',
      subtitle: 'Concentric multi-ring progress tracks with summed center total',
      badge: '4 Rings · Total',
      exportName: 'multiple-radialbar-chart',
      kind: 'multiple',
      data: {
        labels: multiItems.map((m) => m.label),
        datasets: multiDatasets,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: isDark.value ? '#18181b' : '#09090b',
            titleColor: '#fafafa',
            bodyColor: '#d4d4d8',
            padding: 10,
            cornerRadius: 8,
            filter(item) {
              return item.dataIndex === 0
            },
            callbacks: {
              label(ctx) {
                return `${ctx.dataset.label ?? ''}: ${String(ctx.raw ?? '')}`
              },
            },
          },
          radialOverlay: {
            centerTitle: 'Total',
            centerTitleColor: isDark.value ? '#e4e4e7' : '#27272a',
            centerTitleFont: '600 12px sans-serif',
            centerValue: `${multiTotal}`,
            centerValueColor: tickColor.value,
            centerValueFont: '500 14px sans-serif',
          },
        },
      },
      plugins: [radialCenterPlugin],
    },
    {
      id: 'custom-angle-radialbar',
      title: 'Custom Angle Circle Radialbar Chart',
      subtitle: '270° swept arc tracks with inline channel legend callouts',
      badge: '4 Channels · 270°',
      exportName: 'custom-angle-radialbar-chart',
      kind: 'custom-angle',
      data: {
        labels: angleItems.map((c) => c.label),
        datasets: angleDatasets,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        rotation: 0,
        circumference: 270,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: isDark.value ? '#18181b' : '#09090b',
            titleColor: '#fafafa',
            bodyColor: '#d4d4d8',
            padding: 10,
            cornerRadius: 8,
            filter(item) {
              return item.dataIndex === 0
            },
            callbacks: {
              label(ctx) {
                return `${ctx.dataset.label ?? ''}: ${String(ctx.raw ?? '')}`
              },
            },
          },
        },
      },
    },
    {
      id: 'gradient-radialbar',
      title: 'Gradient Radialbar Chart',
      subtitle: 'Linear gradient arc progression with prominent percentage readout',
      badge: 'Gradient Arc',
      exportName: 'gradient-radialbar-chart',
      kind: 'gradient',
      data: gradRing.data,
      options: gradRing.options,
      plugins: [radialCenterPlugin],
    },
    {
      id: 'image-radialbar',
      title: 'Radialbars with Image Chart',
      subtitle: 'Circular completion gauge featuring a central launch icon badge',
      badge: 'Icon Centerpiece',
      exportName: 'image-radialbar-chart',
      kind: 'image',
      data: rocketRing.data,
      options: rocketRing.options,
      plugins: [radialCenterPlugin],
    },
    {
      id: 'stroked-gauge',
      title: 'Stroked Gauge Chart',
      subtitle: 'Tick-segmented gauge meter highlighting median ratio performance',
      badge: 'Segmented Gauge',
      exportName: 'stroked-gauge-chart',
      kind: 'stroked-gauge',
      data: strokedGaugeData,
      options: strokedGaugeOptions,
      plugins: [radialCenterPlugin],
    },
    {
      id: 'semi-circle-gauge',
      title: 'Semi Circle Gauge Chart',
      subtitle: '180° half-donut gauge with gradient fill and bottom-aligned value',
      badge: '180° Gauge',
      exportName: 'semi-circle-gauge-chart',
      kind: 'semi-gauge',
      compact: true,
      data: semiRing.data,
      options: semiRing.options,
      plugins: [radialCenterPlugin],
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
        <UBadge color="primary" variant="soft" size="sm">7 Radial Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Multi-Ring & Gauges</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Custom Angles & Gradients</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="thick in ['thin', 'md', 'thick'] as const"
            :key="thick"
            size="xs"
            :variant="ringThickness === thick ? 'soft' : 'ghost'"
            :color="ringThickness === thick ? 'primary' : 'neutral'"
            @click="ringThickness = thick"
          >
            {{ thick.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="roundCaps ? 'soft' : 'outline'"
          :color="roundCaps ? 'primary' : 'neutral'"
          icon="i-lucide-circle-dot"
          @click="roundCaps = !roundCaps"
        >
          Round Caps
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
            :class="card.compact ? 'h-60' : 'h-80'"
          >
            <Doughnut
              :key="`${card.id}-${roundCaps}-${ringThickness}-${seedOffset}-${isDark}`"
              :data="card.data"
              :options="card.options"
              :plugins="card.plugins"
            />

            <!-- Central icon overlay for Radialbars with Image Chart -->
            <div
              v-if="card.kind === 'image'"
              class="pointer-events-none absolute inset-0 flex items-center justify-center pb-7"
            >
              <span class="text-xl leading-none select-none" role="img" aria-label="Rocket"
                >🚀</span
              >
            </div>

            <!-- Inline channel callouts positioned cleanly beside top of 270° arcs -->
            <div
              v-if="card.kind === 'custom-angle'"
              class="pointer-events-none absolute top-7 right-[52%] whitespace-nowrap text-right text-[11px] leading-[1.35] font-medium select-none"
            >
              <div
                v-for="item in customAngleItems"
                :key="item.label"
                :style="{ color: item.color }"
              >
                {{ item.label }}: {{ item.value }}
              </div>
            </div>
          </div>
          <template #fallback>
            <AppLoadingSkeleton preset="chart" />
          </template>
        </ClientOnly>
      </div>
    </div>
  </div>
</template>
