<script setup lang="ts">
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
  type ChartData,
  type ChartOptions,
  type Plugin,
} from 'chart.js'
import { Bar, Scatter } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, Title, Tooltip, Legend)

interface TimelineBarCard {
  id: string
  kind: 'bar'
  title: string
  subtitle: string
  badge: string
  exportName: string
  data: ChartData<'bar'>
  options: ChartOptions<'bar'>
  plugins?: Plugin<'bar'>[]
}

interface TimelineDumbbellCard {
  id: string
  kind: 'scatter'
  title: string
  subtitle: string
  badge: string
  exportName: string
  data: ChartData<'scatter'>
  options: ChartOptions<'scatter'>
  plugins?: Plugin<'scatter'>[]
}

type TimelineCardConfig = TimelineBarCard | TimelineDumbbellCard

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const gridColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'))
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const showGrid = ref(true)
const showInlineLabels = ref(true)

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function formatMarDay(dayOffset: number): string {
  const base = new Date(2019, 2, 1) // Mar 1, 2019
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
  if (d.getMonth() === 2 && d.getDate() === 1) return "Mar '19"
  return `${day} ${months[d.getMonth()]}`
}

// Inline bar label plugin for Distributed & Multi-Series timelines
const inlineBarLabelPlugin = computed<Plugin<'bar'>>(() => ({
  id: 'inlineTimelineLabels',
  afterDatasetsDraw(chart) {
    if (!showInlineLabels.value) return
    const { ctx } = chart
    ctx.save()
    ctx.font = '600 11px ui-sans-serif, system-ui, sans-serif'
    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    chart.data.datasets.forEach((dataset, dsIndex) => {
      const meta = chart.getDatasetMeta(dsIndex)
      if (meta.hidden) return
      const customLabels = (dataset as { barLabels?: string[] }).barLabels
      meta.data.forEach((element, idx) => {
        const props = element.getProps(['x', 'y', 'base'], true)
        const xStart = Math.min(props.base, props.x)
        const xEnd = Math.max(props.base, props.x)
        const width = xEnd - xStart
        if (width < 46) return

        const raw = dataset.data[idx] as [number, number] | { x: [number, number] } | undefined
        let text = customLabels?.[idx]
        if (!text && Array.isArray(raw)) {
          text = `${raw[1] - raw[0]} days`
        }
        if (text) {
          ctx.fillText(text, xStart + width / 2, props.y)
        }
      })
    })
    ctx.restore()
  },
}))

// Dumbbell horizontal connector plugin
const dumbbellConnectorPlugin: Plugin<'scatter'> = {
  id: 'dumbbellConnectors',
  beforeDatasetsDraw(chart) {
    const ds0 = chart.data.datasets[0]?.data as Array<{ x: number; y: number }> | undefined
    const ds1 = chart.data.datasets[1]?.data as Array<{ x: number; y: number }> | undefined
    if (!ds0 || !ds1) return

    const meta0 = chart.getDatasetMeta(0)
    const meta1 = chart.getDatasetMeta(1)
    if (meta0.hidden || meta1.hidden) return

    const { ctx } = chart
    ctx.save()
    ctx.strokeStyle = isDark.value ? 'rgba(148, 163, 184, 0.55)' : 'rgba(100, 116, 139, 0.55)'
    ctx.lineWidth = 2

    const count = Math.min(meta0.data.length, meta1.data.length)
    for (let i = 0; i < count; i++) {
      const p0 = meta0.data[i]
      const p1 = meta1.data[i]
      if (!p0 || !p1) continue
      ctx.beginPath()
      ctx.moveTo(p0.x, p0.y)
      ctx.lineTo(p1.x, p1.y)
      ctx.stroke()
    }
    ctx.restore()
  },
}

function buildBarTimelineOptions(opts: {
  xMin: number
  xMax: number
  xStep: number
  showLegend?: boolean
  legendPos?: 'top' | 'bottom' | 'right'
  grouped?: boolean
  xFormatter?: (val: number) => string
  tooltipFormatter?: (dsLabel: string, range: [number, number], catLabel: string) => string
}): ChartOptions<'bar'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    datasets: {
      bar: {
        grouped: opts.grouped ?? true,
      },
    },
    interaction: {
      mode: 'nearest',
      intersect: true,
    },
    plugins: {
      legend: {
        display: opts.showLegend ?? false,
        position: opts.legendPos ?? 'top',
        labels: {
          color: tickColor.value,
          boxWidth: 10,
          padding: 12,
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
            const raw = context.raw as [number, number] | { x: [number, number]; y: string }
            const range: [number, number] = Array.isArray(raw) ? raw : raw.x
            const dsLabel = context.dataset.label || ''
            if (opts.tooltipFormatter) {
              return opts.tooltipFormatter(dsLabel, range, context.label)
            }
            return `${dsLabel || context.label}: ${formatMarDay(range[0])} – ${formatMarDay(range[1])}`
          },
        },
      },
    },
    scales: {
      x: {
        type: 'linear',
        min: opts.xMin,
        max: opts.xMax,
        grid: {
          display: showGrid.value,
          color: gridColor.value,
        },
        border: { display: false },
        ticks: {
          color: tickColor.value,
          stepSize: opts.xStep,
          font: { size: 11 },
          callback(value) {
            const num = Number(value)
            return opts.xFormatter ? opts.xFormatter(num) : String(num)
          },
        },
      },
      y: {
        grid: {
          display: showGrid.value,
          color: gridColor.value,
        },
        border: { display: false },
        ticks: {
          color: tickColor.value,
          font: { size: 11 },
        },
      },
    },
  }
}

const dumbbellCategories = [
  'Operations',
  'Customer Success',
  'Engineering',
  'Marketing',
  'Product',
  'Data Science',
  'Sales',
]

const chartCards = computed<TimelineCardConfig[]>(() => {
  // 1. Basic Timeline Chart
  const basicCard: TimelineBarCard = {
    id: 'basic-timeline',
    kind: 'bar',
    title: 'Basic Timeline Chart',
    subtitle: 'Sequential delivery phases mapped along a March sprint calendar',
    badge: '4 Phases',
    exportName: 'basic-timeline',
    data: {
      labels: ['Code', 'Test', 'Validation', 'Deployment'],
      datasets: [
        {
          label: 'Phase',
          data: [
            [1, 3],
            [3, 7],
            [7, 11],
            [11, 17],
          ] as unknown as number[],
          backgroundColor: 'rgba(139, 92, 246, 0.85)',
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.6,
        },
      ],
    },
    options: buildBarTimelineOptions({
      xMin: 0,
      xMax: 18,
      xStep: 2,
      xFormatter: (v) => formatMarDay(v),
    }),
  }

  // 2. Distributed Timeline
  const distributedCard: TimelineBarCard = {
    id: 'distributed-timeline',
    kind: 'bar',
    title: 'Distributed Timeline',
    subtitle: 'Color-coded stages with inline day duration badges',
    badge: '5 Stages',
    exportName: 'distributed-timeline',
    plugins: [inlineBarLabelPlugin.value],
    data: {
      labels: ['Analysis', 'Design', 'Coding', 'Testing', 'Deployment'],
      datasets: [
        {
          label: 'Duration',
          data: [
            [-2, 3],
            [3, 7],
            [6, 9],
            [7, 11],
            [11, 16],
          ] as unknown as number[],
          barLabels: [
            'Analysis: 5 days',
            'Design: 4 days',
            'Coding: 3 days',
            'Testing: 4 days',
            'Deployment: 5 days',
          ],
          backgroundColor: ['#3b82f6', '#475569', '#10b981', '#f59e0b', '#7c3aed'],
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.62,
        } as ChartData<'bar'>['datasets'][number],
      ],
    },
    options: buildBarTimelineOptions({
      xMin: -3,
      xMax: 17,
      xStep: 2,
      xFormatter: (v) => formatMarDay(v),
    }),
  }

  // 3. Multi Series Timeline
  const multiSeriesCard: TimelineBarCard = {
    id: 'multi-series-timeline',
    kind: 'bar',
    title: 'Multi Series Timeline',
    subtitle: 'Side-by-side contributor schedules across shared milestones',
    badge: '2 Contributors',
    exportName: 'multi-series-timeline',
    plugins: [inlineBarLabelPlugin.value],
    data: {
      labels: ['Design', 'Code', 'Test'],
      datasets: [
        {
          label: 'Bob',
          data: [
            [4, 7],
            [7, 10],
            [10, 15],
          ] as unknown as number[],
          backgroundColor: '#3b82f6',
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.72,
        },
        {
          label: 'Joe',
          data: [
            [1, 4],
            [5, 8],
            [9, 18],
          ] as unknown as number[],
          backgroundColor: '#64748b',
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.72,
        },
      ],
    },
    options: buildBarTimelineOptions({
      xMin: 0,
      xMax: 19,
      xStep: 2,
      showLegend: true,
      legendPos: 'top',
      xFormatter: (v) => formatMarDay(v),
    }),
  }

  // 4. Advanced Timeline
  const advancedCard: TimelineBarCard = {
    id: 'advanced-timeline',
    kind: 'bar',
    title: 'Advanced Timeline',
    subtitle: 'Overlapping multi-sprint allocations per contributor',
    badge: '3 Contributors · 9 Tasks',
    exportName: 'advanced-timeline',
    data: {
      labels: ['Design', 'Code', 'Test', 'Validation', 'Deployment'],
      datasets: [
        {
          label: 'Bob',
          data: [
            { x: [1, 3], y: 'Design' },
            { x: [5, 8], y: 'Design' },
            { x: [2, 7], y: 'Code' },
            { x: [3, 11], y: 'Test' },
            { x: [11, 16], y: 'Validation' },
          ] as unknown as number[],
          backgroundColor: 'rgba(59, 130, 246, 0.85)',
          borderRadius: 4,
          borderSkipped: false,
          barThickness: 12,
        },
        {
          label: 'Joe',
          data: [
            { x: [2, 5], y: 'Design' },
            { x: [10, 16], y: 'Design' },
            { x: [3, 7], y: 'Code' },
            { x: [6, 16], y: 'Test' },
            { x: [20, 22], y: 'Deployment' },
          ] as unknown as number[],
          backgroundColor: 'rgba(51, 65, 85, 0.9)',
          borderRadius: 4,
          borderSkipped: false,
          barThickness: 12,
        },
        {
          label: 'Dan',
          data: [
            { x: [10, 17], y: 'Code' },
            { x: [5, 9], y: 'Validation' },
          ] as unknown as number[],
          backgroundColor: 'rgba(244, 63, 94, 0.55)',
          borderRadius: 4,
          borderSkipped: false,
          barThickness: 12,
        },
      ],
    },
    options: buildBarTimelineOptions({
      xMin: 0,
      xMax: 23,
      xStep: 3,
      showLegend: true,
      legendPos: 'top',
      grouped: false,
      xFormatter: (v) => formatMarDay(v),
    }),
  }

  // 5. Multiple Series Group Rows Timeline
  const groupRowsCard: TimelineBarCard = {
    id: 'group-rows-timeline',
    kind: 'bar',
    title: 'Multiple Series Group Rows Timeline',
    subtitle: 'Executive terms grouped by office from 1789 to 1809',
    badge: '12 Officials',
    exportName: 'group-rows-timeline',
    data: {
      labels: ['President', 'Vice President', 'Secretary of State'],
      datasets: [
        {
          label: 'George Washington',
          data: [{ x: [1789, 1797], y: 'President' }] as unknown as number[],
          backgroundColor: '#3b82f6',
          barThickness: 26,
        },
        {
          label: 'John Adams',
          data: [
            { x: [1797, 1801], y: 'President' },
            { x: [1789, 1797], y: 'Vice President' },
          ] as unknown as number[],
          backgroundColor: '#334155',
          barThickness: 26,
        },
        {
          label: 'Thomas Jefferson',
          data: [
            { x: [1801, 1809], y: 'President' },
            { x: [1797, 1801], y: 'Vice President' },
            { x: [1790, 1794], y: 'Secretary of State' },
          ] as unknown as number[],
          backgroundColor: '#f59e0b',
          barThickness: 26,
        },
        {
          label: 'Aaron Burr',
          data: [{ x: [1801, 1805], y: 'Vice President' }] as unknown as number[],
          backgroundColor: '#6d28d9',
          barThickness: 26,
        },
        {
          label: 'George Clinton',
          data: [{ x: [1805, 1812], y: 'Vice President' }] as unknown as number[],
          backgroundColor: '#eab308',
          barThickness: 26,
        },
        {
          label: 'John Jay',
          data: [{ x: [1789, 1790], y: 'Secretary of State' }] as unknown as number[],
          backgroundColor: '#0ea5e9',
          barThickness: 26,
        },
        {
          label: 'Edmund Randolph',
          data: [{ x: [1794, 1795], y: 'Secretary of State' }] as unknown as number[],
          backgroundColor: '#92400e',
          barThickness: 26,
        },
        {
          label: 'Timothy Pickering',
          data: [{ x: [1795, 1800], y: 'Secretary of State' }] as unknown as number[],
          backgroundColor: '#94a3b8',
          barThickness: 26,
        },
        {
          label: 'John Marshall',
          data: [{ x: [1800, 1801], y: 'Secretary of State' }] as unknown as number[],
          backgroundColor: '#8b5cf6',
          barThickness: 26,
        },
        {
          label: 'James Madison',
          data: [{ x: [1801, 1809], y: 'Secretary of State' }] as unknown as number[],
          backgroundColor: '#10b981',
          barThickness: 26,
        },
      ],
    },
    options: buildBarTimelineOptions({
      xMin: 1787,
      xMax: 1813,
      xStep: 4,
      showLegend: true,
      legendPos: 'right',
      grouped: false,
      xFormatter: (v) => String(Math.round(v)),
      tooltipFormatter: (dsLabel, range, cat) => `${dsLabel} (${cat}): ${range[0]}–${range[1]}`,
    }),
  }

  // 6. Dumbbell Horizontal Timeline
  const dumbbellCard: TimelineDumbbellCard = {
    id: 'dumbbell-timeline',
    kind: 'scatter',
    title: 'Dumbbell Horizontal Timeline',
    subtitle: 'Paygap disparity comparison across 7 departments',
    badge: '7 Departments',
    exportName: 'dumbbell-timeline',
    plugins: [dumbbellConnectorPlugin],
    data: {
      datasets: [
        {
          label: 'Female',
          data: [
            { x: 2800, y: 0 },
            { x: 3200, y: 1 },
            { x: 2950, y: 2 },
            { x: 3000, y: 3 },
            { x: 3500, y: 4 },
            { x: 4500, y: 5 },
            { x: 4100, y: 6 },
          ],
          backgroundColor: '#3b82f6',
          borderColor: '#ffffff',
          borderWidth: 1.5,
          pointRadius: 5.5,
          pointHoverRadius: 7.5,
        },
        {
          label: 'Male',
          data: [
            { x: 4500, y: 0 },
            { x: 4100, y: 1 },
            { x: 7800, y: 2 },
            { x: 4600, y: 3 },
            { x: 4100, y: 4 },
            { x: 6500, y: 5 },
            { x: 5600, y: 6 },
          ],
          backgroundColor: '#0f172a',
          borderColor: '#ffffff',
          borderWidth: 1.5,
          pointRadius: 5.5,
          pointHoverRadius: 7.5,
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
        legend: {
          display: true,
          position: 'top',
          labels: {
            color: tickColor.value,
            boxWidth: 10,
            padding: 14,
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
              const dept = dumbbellCategories[context.parsed.y ?? 0] ?? ''
              return `${context.dataset.label} (${dept}): $${(context.parsed.x ?? 0).toLocaleString()}`
            },
          },
        },
      },
      scales: {
        x: {
          type: 'linear',
          min: 2500,
          max: 8000,
          grid: {
            display: showGrid.value,
            color: gridColor.value,
          },
          border: { display: false },
          ticks: {
            color: tickColor.value,
            stepSize: 500,
            font: { size: 11 },
          },
        },
        y: {
          type: 'linear',
          min: -0.5,
          max: 6.5,
          reverse: true,
          grid: {
            display: false,
          },
          border: { display: false },
          ticks: {
            color: tickColor.value,
            stepSize: 1,
            font: { size: 11 },
            callback(value) {
              return dumbbellCategories[Number(value)] ?? ''
            },
          },
        },
      },
    },
  }

  return [basicCard, distributedCard, multiSeriesCard, advancedCard, groupRowsCard, dumbbellCard]
})
</script>

<template>
  <div class="space-y-6">
    <!-- Controls & Quick Stats Bar -->
    <div
      class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-(--border-default) bg-(--bg-surface) px-5 py-3.5"
    >
      <div class="flex flex-wrap items-center gap-2">
        <UBadge color="primary" variant="soft" size="sm">6 Timeline Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Gantt & Dumbbell</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Interactive Legends</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UButton
          size="xs"
          :variant="showInlineLabels ? 'soft' : 'outline'"
          :color="showInlineLabels ? 'primary' : 'neutral'"
          icon="i-lucide-tag"
          @click="showInlineLabels = !showInlineLabels"
        >
          Bar Labels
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
          <div class="relative h-76 w-full min-w-0 overflow-hidden">
            <Bar
              v-if="card.kind === 'bar'"
              :data="card.data"
              :options="card.options"
              :plugins="card.plugins"
            />
            <Scatter v-else :data="card.data" :options="card.options" :plugins="card.plugins" />
          </div>
          <template #fallback>
            <AppLoadingSkeleton preset="chart" />
          </template>
        </ClientOnly>
      </div>
    </div>
  </div>
</template>
