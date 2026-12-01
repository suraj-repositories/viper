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

interface FunnelStage {
  label: string
  value: number
  color: string
  connectorColor?: string
  sideShadeColor?: string
}

interface FunnelCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  kind: 'funnel' | 'pyramid'
  stages: FunnelStage[]
  data: ChartData<'bar'>
  options: ChartOptions<'bar'>
  plugins?: Plugin<'bar'>[]
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const showValues = ref(true)
const funnelStyle = ref<'tapered' | 'flat' | 'stepped'>('tapered')
const labelFormat = ref<'value' | 'percent'>('value')
const seedOffset = ref(0)

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function jitterDescending(values: number[], seedBase: number, isAscending = false): number[] {
  if (seedOffset.value === 0) return values
  return values.map((v, idx) => {
    const x = Math.sin((seedBase + seedOffset.value * 29 + idx * 11) * 9301 + 49297) * 233280
    const rand = (x - Math.floor(x)) * 2 - 1
    const pct = 1 + rand * 0.12
    const next = Math.max(20, Math.round(v * pct))
    return isAscending ? next : next
  })
}

type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly (infer U)[]
    ? readonly DeepPartial<U>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T

interface FunnelStage {
  label: string
  value: number
  color: string
  connectorColor?: string
  sideShadeColor?: string
}

interface FunnelOptions {
  stages: FunnelStage[]
  kind?: 'funnel' | 'pyramid'
}

declare module 'chart.js' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface PluginOptionsByType<TType> {
    funnel?: FunnelOptions
  }
}

// Custom Canvas renderer for centered horizontal Funnel & Pyramid bars + tapered trapezoids + inline labels
const funnelRendererPlugin: Plugin<'bar'> = {
  id: 'funnelRenderer',
  beforeDatasetsDraw(chart) {
    const cfg: DeepPartial<FunnelOptions> | undefined = chart.options.plugins?.funnel
    if (!cfg?.stages?.length) return

    const stages: FunnelStage[] = []
    for (const item of cfg.stages) {
      if (
        item &&
        typeof item.label === 'string' &&
        typeof item.value === 'number' &&
        typeof item.color === 'string'
      ) {
        stages.push({
          label: item.label,
          value: item.value,
          color: item.color,
          connectorColor: item.connectorColor,
          sideShadeColor: item.sideShadeColor,
        })
      }
    }
    if (!stages.length) return

    const mode: 'funnel' | 'pyramid' = cfg.kind === 'pyramid' ? 'pyramid' : 'funnel'
    const style: 'tapered' | 'flat' | 'stepped' = funnelStyle.value
    const { ctx, chartArea, scales } = chart
    const yScale = scales.y
    if (!yScale || !chartArea) return

    const maxVal = Math.max(...stages.map((s) => s.value), 1)
    const totalTopVal = stages[0]?.value || maxVal
    const maxBarWidth = Math.min(chartArea.right - chartArea.left - 24, 520)
    const minBarWidth = mode === 'funnel' ? 84 : 96
    const centerX = (chartArea.left + chartArea.right) / 2

    const stepH =
      stages.length > 1
        ? Math.abs(yScale.getPixelForValue(1) - yScale.getPixelForValue(0))
        : (chartArea.bottom - chartArea.top) / Math.max(1, stages.length)

    const gapY = style === 'stepped' ? 6 : 2
    const barH = Math.max(16, stepH - gapY)

    const barRects = stages.map((st, i) => {
      const ratio = Math.max(0.14, st.value / maxVal)
      const w = minBarWidth + (maxBarWidth - minBarWidth) * ratio
      const cy = yScale.getPixelForValue(i)
      const top = cy - barH / 2
      const left = centerX - w / 2
      return { st, i, w, left, top, cy, barH }
    })

    ctx.save()

    // Tapered connecting trapezoids between consecutive rows (Funnel Area Chart)
    if (style === 'tapered' && barRects.length > 1) {
      for (let i = 0; i < barRects.length - 1; i++) {
        const curr = barRects[i]
        const next = barRects[i + 1]
        if (!curr || !next) continue

        const currBottom = curr.top + curr.barH
        const nextTop = next.top

        ctx.beginPath()
        ctx.moveTo(curr.left, currBottom)
        ctx.lineTo(curr.left + curr.w, currBottom)
        ctx.lineTo(next.left + next.w, nextTop)
        ctx.lineTo(next.left, nextTop)
        ctx.closePath()

        ctx.fillStyle =
          curr.st.connectorColor ??
          (isDark.value ? 'rgba(99, 102, 241, 0.32)' : 'rgba(130, 162, 244, 0.58)')
        ctx.fill()
      }
    }

    // Draw each horizontal tier & optional 3D top/side highlight for Pyramid
    barRects.forEach((b) => {
      // Subtle 3D top bevel on Pyramid tiers
      if (mode === 'pyramid') {
        const bevelH = 3
        ctx.fillStyle = b.st.sideShadeColor ?? 'rgba(255, 255, 255, 0.28)'
        ctx.fillRect(b.left, b.top, b.w, bevelH)
      }

      ctx.fillStyle = b.st.color
      ctx.fillRect(b.left, b.top, b.w, b.barH)

      if (showValues.value) {
        const pct = Math.round((b.st.value / totalTopVal) * 100)
        const text =
          mode === 'funnel'
            ? labelFormat.value === 'percent'
              ? `${b.st.label}: ${pct}%`
              : `${b.st.label}: ${b.st.value}`
            : labelFormat.value === 'percent'
              ? `${b.st.label} (${pct}%)`
              : b.st.label

        ctx.fillStyle = '#ffffff'
        ctx.font = '700 10.5px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(text, centerX, b.cy + 0.5)
      }
    })

    ctx.restore()
  },
}

function buildFunnelOptions(params: {
  titleText: string
  stages: FunnelStage[]
  kind: 'funnel' | 'pyramid'
}): ChartOptions<'bar'> {
  const { titleText, stages, kind } = params
  const totalTopVal = stages[0]?.value || 1

  return {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'nearest',
      axis: 'y',
      intersect: false,
    },
    plugins: {
      title: {
        display: true,
        text: titleText,
        align: 'center',
        color: tickColor.value,
        font: { size: 12, weight: 600 },
        padding: { bottom: 12 },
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
          label(ctx: TooltipItem<'bar'>) {
            const st = stages[ctx.dataIndex]
            if (!st) return ''
            const pct = ((st.value / totalTopVal) * 100).toFixed(1)
            return `${st.label}: ${st.value} (${pct}% of top)`
          },
        },
      },
      funnel: {
        stages,
        kind,
      },
    },
    scales: {
      x: {
        display: false,
        min: 0,
        max: Math.max(...stages.map((s) => s.value), 100) * 1.05,
      },
      y: {
        type: 'category',
        labels: stages.map((s) => s.label),
        display: false,
        grid: { display: false },
      },
    },
  }
}

const chartCards = computed<FunnelCardConfig[]>(() => {
  // 1. Funnel Area Chart (Recruitment Funnel)
  const funnelBase = [
    {
      label: 'Sourced',
      value: 1380,
      color: '#6b92f2',
      connectorColor: 'rgba(130, 162, 244, 0.58)',
    },
    {
      label: 'Screened',
      value: 1100,
      color: '#6b92f2',
      connectorColor: 'rgba(130, 162, 244, 0.58)',
    },
    {
      label: 'Assessed',
      value: 990,
      color: '#6b92f2',
      connectorColor: 'rgba(130, 162, 244, 0.58)',
    },
    {
      label: 'HR Interview',
      value: 880,
      color: '#6b92f2',
      connectorColor: 'rgba(130, 162, 244, 0.58)',
    },
    {
      label: 'Technical',
      value: 740,
      color: '#6b92f2',
      connectorColor: 'rgba(130, 162, 244, 0.58)',
    },
    { label: 'Verify', value: 548, color: '#6b92f2', connectorColor: 'rgba(130, 162, 244, 0.58)' },
    { label: 'Offered', value: 330, color: '#6b92f2', connectorColor: 'rgba(130, 162, 244, 0.58)' },
    { label: 'Hired', value: 200, color: '#6b92f2' },
  ]
  const jitteredFunnelVals = jitterDescending(
    funnelBase.map((f) => f.value),
    11,
  )
  const funnelStages: FunnelStage[] = funnelBase.map((f, idx) => ({
    ...f,
    value: jitteredFunnelVals[idx] ?? f.value,
    connectorColor: isDark.value ? 'rgba(107, 146, 242, 0.34)' : 'rgba(130, 162, 244, 0.58)',
  }))

  // 2. Pyramid Funnel Chart (Food pyramid from Sweets at top to Grains at base)
  const pyramidBase = [
    { label: 'Sweets', value: 140, color: '#39b68c', sideShadeColor: 'rgba(167, 243, 208, 0.35)' },
    {
      label: 'Processed Foods',
      value: 240,
      color: '#f0b27a',
      sideShadeColor: 'rgba(254, 243, 199, 0.35)',
    },
    {
      label: 'Healthy Fats',
      value: 360,
      color: '#eb984e',
      sideShadeColor: 'rgba(254, 215, 170, 0.3)',
    },
    { label: 'Meat', value: 480, color: '#ec8d9f', sideShadeColor: 'rgba(251, 207, 232, 0.32)' },
    {
      label: 'Beans & Legumes',
      value: 600,
      color: '#9d5378',
      sideShadeColor: 'rgba(244, 114, 182, 0.25)',
    },
    { label: 'Dairy', value: 720, color: '#9c6ade', sideShadeColor: 'rgba(221, 214, 254, 0.3)' },
    {
      label: 'Fruits & Vegetables',
      value: 840,
      color: '#6f489e',
      sideShadeColor: 'rgba(196, 181, 253, 0.25)',
    },
    { label: 'Grains', value: 960, color: '#6b92f2', sideShadeColor: 'rgba(191, 219, 254, 0.32)' },
  ]
  const jitteredPyramidVals = jitterDescending(
    pyramidBase.map((p) => p.value),
    21,
    true,
  )
  const pyramidStages: FunnelStage[] = pyramidBase.map((p, idx) => ({
    ...p,
    value: jitteredPyramidVals[idx] ?? p.value,
  }))

  return [
    {
      id: 'funnel-area',
      title: 'Funnel Area Chart',
      subtitle: 'Stage-by-stage candidate conversion across recruitment pipeline',
      badge: '8 Stages · Funnel',
      exportName: 'funnel-area-chart',
      kind: 'funnel',
      stages: funnelStages,
      data: {
        labels: funnelStages.map((s) => s.label),
        datasets: [
          {
            label: 'Candidates',
            data: funnelStages.map((s) => s.value),
            backgroundColor: 'transparent',
            borderWidth: 0,
          },
        ],
      },
      options: buildFunnelOptions({
        titleText: 'Recruitment Funnel',
        stages: funnelStages,
        kind: 'funnel',
      }),
      plugins: [funnelRendererPlugin],
    },
    {
      id: 'pyramid-funnel',
      title: 'Pyramid Funnel Chart',
      subtitle: 'Ascending tiered pyramid ordering nutritional categories from top to base',
      badge: '8 Tiers · Pyramid',
      exportName: 'pyramid-funnel-chart',
      kind: 'pyramid',
      stages: pyramidStages,
      data: {
        labels: pyramidStages.map((s) => s.label),
        datasets: [
          {
            label: 'Tier Weight',
            data: pyramidStages.map((s) => s.value),
            backgroundColor: 'transparent',
            borderWidth: 0,
          },
        ],
      },
      options: buildFunnelOptions({
        titleText: 'Pyramid Chart',
        stages: pyramidStages,
        kind: 'pyramid',
      }),
      plugins: [funnelRendererPlugin],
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
        <UBadge color="primary" variant="soft" size="sm">2 Funnel Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Recruitment & Pyramid</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">16 Stages</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="style in ['tapered', 'flat', 'stepped'] as const"
            :key="style"
            size="xs"
            :variant="funnelStyle === style ? 'soft' : 'ghost'"
            :color="funnelStyle === style ? 'primary' : 'neutral'"
            @click="funnelStyle = style"
          >
            {{ style.toUpperCase() }}
          </UButton>
        </div>

        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="fmt in ['value', 'percent'] as const"
            :key="fmt"
            size="xs"
            :variant="labelFormat === fmt ? 'soft' : 'ghost'"
            :color="labelFormat === fmt ? 'primary' : 'neutral'"
            @click="labelFormat = fmt"
          >
            {{ fmt.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="showValues ? 'soft' : 'outline'"
          :color="showValues ? 'primary' : 'neutral'"
          icon="i-lucide-tag"
          @click="showValues = !showValues"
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
          <div class="relative h-80 w-full min-w-0 overflow-hidden">
            <Bar
              :key="`${card.id}-${showValues}-${funnelStyle}-${labelFormat}-${seedOffset}-${isDark}`"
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
