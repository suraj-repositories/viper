<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const route = useRoute()
const slug = computed(() => String(route.params.slug || 'line'))
const { activePalette } = useThemeEngine()
const primaryColor = computed(() => activePalette.value?.hex || '#ea580c')

const svgRef = ref<SVGSVGElement | null>(null)
const hoveredLabel = ref<string | null>(null)

const chartMeta: Record<string, { title: string; subtitle: string }> = {
  line: {
    title: 'Line Chart',
    subtitle: 'Multi-series trend lines with tooltips and responsive scaling.',
  },
  area: { title: 'Area Chart', subtitle: 'Filled gradient regions beneath trend lines.' },
  column: { title: 'Column Chart', subtitle: 'Vertical column comparisons across time intervals.' },
  bar: {
    title: 'Bar Chart',
    subtitle: 'Horizontal bar chart suited for rankings and long labels.',
  },
  mixed: { title: 'Mixed Chart', subtitle: 'Combined column and line series on a shared axis.' },
  timeline: {
    title: 'Timeline Chart',
    subtitle: 'Horizontal range and schedule bars along a time axis.',
  },
  'range-area': {
    title: 'Range Area Chart',
    subtitle: 'Min/max interval band with upper and lower bounds.',
  },
  funnel: {
    title: 'Funnel Chart',
    subtitle: 'Stage-by-stage conversion funnel with drop-off rates.',
  },
  candlestick: {
    title: 'Candlestick Chart',
    subtitle: 'OHLC (open, high, low, close) financial interval chart.',
  },
  boxplot: {
    title: 'Boxplot Chart',
    subtitle: 'Box-and-whisker distribution showing median and quartiles.',
  },
  bubble: {
    title: 'Bubble Chart',
    subtitle: 'Three-dimensional scatter where radius represents magnitude.',
  },
  scatter: {
    title: 'Scatter Chart',
    subtitle: 'Correlation distribution across two numerical axes.',
  },
  heatmap: {
    title: 'Heatmap Chart',
    subtitle: 'Matrix heatmap using color intensity for value density.',
  },
  treemap: {
    title: 'Treemap Chart',
    subtitle: 'Nested proportional rectangles by category share.',
  },
  pie: {
    title: 'Pie & Donut Chart',
    subtitle: 'Part-to-whole distribution with legends and percentages.',
  },
  radialbar: {
    title: 'Radialbar Chart',
    subtitle: 'Circular radial progress gauges for multi-metric KPIs.',
  },
  radar: {
    title: 'Radar Chart',
    subtitle: 'Multi-axis spider chart for multivariate comparisons.',
  },
  polar: { title: 'Polar Chart', subtitle: 'Equal-angle sectors with radial magnitude.' },
}

const currentMeta = computed(
  () => chartMeta[slug.value] ?? { title: 'Chart', subtitle: 'Interactive visualization.' },
)

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']

// Horizontal Bar data
const horizontalBars = [
  { label: 'United States', value: 86 },
  { label: 'Germany', value: 68 },
  { label: 'India', value: 79 },
  { label: 'United Kingdom', value: 58 },
  { label: 'Canada', value: 47 },
]

// Mixed Chart data
const mixedData = [
  { label: 'Q1', bar: 42, line: 34 },
  { label: 'Q2', bar: 58, line: 48 },
  { label: 'Q3', bar: 52, line: 61 },
  { label: 'Q4', bar: 76, line: 74 },
]

// Timeline data
const timelineBars = [
  { label: 'Discovery & Spec', start: 5, width: 22, color: '#0ea5e9' },
  { label: 'API Architecture', start: 20, width: 32, color: '#ea580c' },
  { label: 'UI Components', start: 42, width: 35, color: '#059669' },
  { label: 'QA & Release', start: 70, width: 25, color: '#8b5cf6' },
]

// Range Area points
const rangePoints = [
  { label: 'Mon', min: 18, max: 32 },
  { label: 'Tue', min: 22, max: 38 },
  { label: 'Wed', min: 20, max: 35 },
  { label: 'Thu', min: 26, max: 44 },
  { label: 'Fri', min: 29, max: 48 },
  { label: 'Sat', min: 24, max: 40 },
]

// Funnel stages
const funnelStages = [
  { label: 'Visitors', value: 12400, pct: 100 },
  { label: 'Signups', value: 6200, pct: 50 },
  { label: 'Activated', value: 3840, pct: 31 },
  { label: 'Subscribed', value: 1620, pct: 13 },
]

// Candlestick OHLC
const candles = [
  { label: 'D1', o: 120, h: 145, l: 112, c: 138 },
  { label: 'D2', o: 138, h: 152, l: 128, c: 132 },
  { label: 'D3', o: 132, h: 160, l: 130, c: 156 },
  { label: 'D4', o: 156, h: 168, l: 142, c: 148 },
  { label: 'D5', o: 148, h: 175, l: 146, c: 170 },
  { label: 'D6', o: 170, h: 182, l: 160, c: 178 },
]

// Boxplot data
const boxplots = [
  { label: 'API v1', min: 20, q1: 35, med: 52, q3: 70, max: 90 },
  { label: 'API v2', min: 12, q1: 24, med: 36, q3: 50, max: 68 },
  { label: 'Edge', min: 8, q1: 15, med: 22, q3: 32, max: 45 },
]

// Bubble & Scatter
const bubbles = [
  { label: 'Auth', x: 80, y: 170, r: 18, val: '$18k' },
  { label: 'Billing', x: 180, y: 120, r: 26, val: '$42k' },
  { label: 'Analytics', x: 290, y: 90, r: 22, val: '$31k' },
  { label: 'Storage', x: 390, y: 150, r: 14, val: '$12k' },
  { label: 'Webhooks', x: 470, y: 70, r: 20, val: '$27k' },
]

const scatterPts = [
  { x: 50, y: 185 },
  { x: 90, y: 160 },
  { x: 130, y: 145 },
  { x: 175, y: 125 },
  { x: 220, y: 135 },
  { x: 270, y: 105 },
  { x: 320, y: 90 },
  { x: 380, y: 75 },
  { x: 430, y: 65 },
  { x: 480, y: 45 },
]

// Heatmap 5x7
const heatmapRows = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const heatmapCols = ['9a', '11a', '1p', '3p', '5p', '7p', '9p']
const heatmapValues = [
  [20, 45, 72, 65, 48, 30, 15],
  [35, 62, 85, 78, 55, 25, 18],
  [28, 58, 92, 88, 64, 38, 22],
  [40, 74, 80, 70, 58, 42, 20],
  [30, 52, 68, 55, 36, 22, 12],
]

// Treemap blocks
const treemapBlocks = [
  { label: 'Compute (42%)', x: 0, y: 0, w: 260, h: 160, opacity: 0.9 },
  { label: 'Database (26%)', x: 264, y: 0, w: 170, h: 110, opacity: 0.72 },
  { label: 'Storage (18%)', x: 264, y: 114, w: 170, h: 106, opacity: 0.56 },
  { label: 'CDN (14%)', x: 0, y: 164, w: 260, h: 56, opacity: 0.42 },
]

// Radialbar
const radialMetrics = [
  { label: 'Uptime', value: 99, r: 85, color: '#ea580c' },
  { label: 'Cache Hit', value: 84, r: 65, color: '#059669' },
  { label: 'Quota', value: 68, r: 45, color: '#0ea5e9' },
]

// Radar
const radarAxes = ['Speed', 'Security', 'Scale', 'UX', 'Docs', 'Cost']
const radarValuesA = [88, 92, 80, 95, 78, 84]
const radarValuesB = [70, 78, 88, 72, 85, 68]
function radarPolygon(values: number[]): string {
  return values
    .map((v, i) => {
      const angle = (Math.PI * 2 * i) / values.length - Math.PI / 2
      const r = (v / 100) * 85
      return `${140 + Math.cos(angle) * r},${120 + Math.sin(angle) * r}`
    })
    .join(' ')
}

// Polar
const polarSectors = [
  { label: 'Direct', value: 85, color: '#ea580c' },
  { label: 'Organic', value: 72, color: '#059669' },
  { label: 'Social', value: 54, color: '#0ea5e9' },
  { label: 'Referral', value: 64, color: '#8b5cf6' },
  { label: 'Email', value: 42, color: '#f59e0b' },
]

function polarPath(idx: number, total: number, radius: number): string {
  const startAngle = (Math.PI * 2 * idx) / total - Math.PI / 2
  const endAngle = (Math.PI * 2 * (idx + 1)) / total - Math.PI / 2
  const cx = 140
  const cy = 120
  const x1 = cx + Math.cos(startAngle) * radius
  const y1 = cy + Math.sin(startAngle) * radius
  const x2 = cx + Math.cos(endAngle) * radius
  const y2 = cy + Math.sin(endAngle) * radius
  return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} Z`
}

function downloadCustomSvg() {
  if (import.meta.server || !svgRef.value) return
  const serializer = new XMLSerializer()
  const source = serializer.serializeToString(svgRef.value)
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `viper-${slug.value}-chart.svg`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader :title="currentMeta.title" :subtitle="currentMeta.subtitle">
      <template #primary>
        <UButton to="/general/charts" variant="outline" color="neutral" icon="i-lucide-arrow-left">
          Charts Gallery
        </UButton>
      </template>
    </AppPageHeader>

    <!-- Chart.js powered pages: Line, Area, Column, Pie -->
    <div
      v-if="slug === 'line'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5"
    >
      <AppChart
        variant="line"
        title="Multi-Series Line Chart"
        subtitle="Monthly active users vs sessions"
        export-filename="line-chart"
        :labels="months"
        :datasets="[
          { label: 'Active Users', data: [420, 510, 590, 640, 720, 840, 910, 980] },
          { label: 'Sessions', data: [310, 390, 420, 480, 530, 610, 660, 720], color: '#0ea5e9' },
        ]"
      />
    </div>

    <div
      v-else-if="slug === 'area'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5"
    >
      <AppChart
        variant="area"
        title="Gradient Area Chart"
        subtitle="API throughput over time"
        export-filename="area-chart"
        :labels="months"
        :datasets="[{ label: 'Requests (k)', data: [45, 62, 58, 79, 92, 114, 128, 146] }]"
      />
    </div>

    <div
      v-else-if="slug === 'column'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5"
    >
      <AppChart
        variant="bar"
        title="Vertical Column Chart"
        subtitle="Monthly signups vs upgrades"
        export-filename="column-chart"
        :labels="months"
        :datasets="[
          { label: 'Signups', data: [120, 190, 170, 240, 280, 340, 390, 420] },
          { label: 'Upgrades', data: [45, 68, 72, 95, 110, 138, 152, 176], color: '#059669' },
        ]"
      />
    </div>

    <div v-else-if="slug === 'pie'" class="grid gap-6 lg:grid-cols-2">
      <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <AppChart
          variant="pie"
          title="Pie Chart"
          subtitle="Traffic acquisition share"
          export-filename="pie-chart"
          :labels="['Direct', 'Organic', 'Referral', 'Social']"
          :datasets="[{ label: 'Share', data: [44, 28, 18, 10] }]"
        />
      </div>
      <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <AppChart
          variant="donut"
          title="Donut Chart"
          subtitle="Plan distribution"
          export-filename="donut-chart"
          :labels="['Free', 'Pro', 'Business', 'Enterprise']"
          :datasets="[{ label: 'Plans', data: [40, 32, 18, 10] }]"
        />
      </div>
    </div>

    <!-- Library-agnostic SVG Charts -->
    <div v-else class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
      <div class="flex items-center justify-between gap-2">
        <div>
          <h2 class="text-sm font-semibold text-(--fg-primary)">{{ currentMeta.title }}</h2>
          <p class="text-xs text-(--fg-muted)">
            {{ hoveredLabel ? `Focused: ${hoveredLabel}` : 'Hover elements to inspect values' }}
          </p>
        </div>
        <UButton
          size="xs"
          variant="ghost"
          color="neutral"
          icon="i-lucide-file-code"
          @click="downloadCustomSvg"
        >
          SVG
        </UButton>
      </div>

      <!-- Horizontal Bar -->
      <svg v-if="slug === 'bar'" ref="svgRef" viewBox="0 0 560 220" class="w-full max-h-72">
        <g v-for="(item, idx) in horizontalBars" :key="item.label">
          <text x="10" :y="30 + idx * 38" class="fill-current text-[11px] text-(--fg-muted)">
            {{ item.label }}
          </text>
          <rect
            x="120"
            :y="16 + idx * 38"
            :width="item.value * 4"
            height="22"
            rx="6"
            :fill="primaryColor"
            fill-opacity="0.85"
            class="cursor-pointer transition-opacity hover:opacity-100"
            @mouseenter="hoveredLabel = `${item.label}: ${item.value}%`"
          />
          <text
            :x="128 + item.value * 4"
            :y="31 + idx * 38"
            class="fill-current text-[11px] font-medium text-(--fg-primary)"
          >
            {{ item.value }}%
          </text>
        </g>
      </svg>

      <!-- Mixed Chart (Column + Line) -->
      <svg v-else-if="slug === 'mixed'" ref="svgRef" viewBox="0 0 520 240" class="w-full max-h-72">
        <g v-for="(item, idx) in mixedData" :key="item.label">
          <rect
            :x="60 + idx * 110"
            :y="200 - item.bar * 2"
            width="44"
            :height="item.bar * 2"
            rx="6"
            :fill="primaryColor"
            fill-opacity="0.75"
            @mouseenter="hoveredLabel = `${item.label} — Volume: ${item.bar}, Trend: ${item.line}`"
          />
          <text :x="74 + idx * 110" y="222" class="fill-current text-[11px] text-(--fg-muted)">
            {{ item.label }}
          </text>
        </g>
        <polyline
          fill="none"
          stroke="#0ea5e9"
          stroke-width="3"
          :points="mixedData.map((d, i) => `${82 + i * 110},${200 - d.line * 2}`).join(' ')"
        />
        <circle
          v-for="(item, idx) in mixedData"
          :key="`pt-${item.label}`"
          :cx="82 + idx * 110"
          :cy="200 - item.line * 2"
          r="5"
          fill="#0ea5e9"
        />
      </svg>

      <!-- Timeline Chart -->
      <svg
        v-else-if="slug === 'timeline'"
        ref="svgRef"
        viewBox="0 0 560 200"
        class="w-full max-h-72"
      >
        <g v-for="(bar, idx) in timelineBars" :key="bar.label">
          <text x="10" :y="34 + idx * 42" class="fill-current text-[11px] text-(--fg-muted)">
            {{ bar.label }}
          </text>
          <rect
            :x="140 + bar.start * 3.8"
            :y="18 + idx * 42"
            :width="bar.width * 3.8"
            height="24"
            rx="6"
            :fill="bar.color"
            fill-opacity="0.88"
            @mouseenter="
              hoveredLabel = `${bar.label}: Week ${Math.round(bar.start / 10) + 1}–${Math.round((bar.start + bar.width) / 10) + 1}`
            "
          />
        </g>
      </svg>

      <!-- Range Area Chart -->
      <svg
        v-else-if="slug === 'range-area'"
        ref="svgRef"
        viewBox="0 0 540 230"
        class="w-full max-h-72"
      >
        <polygon
          :fill="primaryColor"
          fill-opacity="0.24"
          :points="
            [
              ...rangePoints.map((p, i) => `${50 + i * 88},${200 - p.max * 3}`),
              ...[...rangePoints]
                .reverse()
                .map((p, i) => `${50 + (rangePoints.length - 1 - i) * 88},${200 - p.min * 3}`),
            ].join(' ')
          "
        />
        <polyline
          fill="none"
          :stroke="primaryColor"
          stroke-width="2"
          :points="rangePoints.map((p, i) => `${50 + i * 88},${200 - p.max * 3}`).join(' ')"
        />
        <polyline
          fill="none"
          stroke="#0ea5e9"
          stroke-width="2"
          stroke-dasharray="4 4"
          :points="rangePoints.map((p, i) => `${50 + i * 88},${200 - p.min * 3}`).join(' ')"
        />
        <text
          v-for="(p, i) in rangePoints"
          :key="p.label"
          :x="42 + i * 88"
          y="220"
          class="fill-current text-[11px] text-(--fg-muted)"
          @mouseenter="hoveredLabel = `${p.label}: ${p.min}–${p.max}`"
        >
          {{ p.label }}
        </text>
      </svg>

      <!-- Funnel Chart -->
      <svg v-else-if="slug === 'funnel'" ref="svgRef" viewBox="0 0 540 220" class="w-full max-h-72">
        <g v-for="(stage, idx) in funnelStages" :key="stage.label">
          <rect
            :x="270 - stage.pct * 2.2"
            :y="16 + idx * 48"
            :width="stage.pct * 4.4"
            height="36"
            rx="8"
            :fill="primaryColor"
            :fill-opacity="1 - idx * 0.2"
            @mouseenter="
              hoveredLabel = `${stage.label}: ${stage.value.toLocaleString()} (${stage.pct}%)`
            "
          />
          <text
            x="270"
            :y="38 + idx * 48"
            text-anchor="middle"
            class="fill-white text-[11px] font-semibold"
          >
            {{ stage.label }} · {{ stage.value.toLocaleString() }} ({{ stage.pct }}%)
          </text>
        </g>
      </svg>

      <!-- Candlestick Chart -->
      <svg
        v-else-if="slug === 'candlestick'"
        ref="svgRef"
        viewBox="0 0 540 230"
        class="w-full max-h-72"
      >
        <g v-for="(c, idx) in candles" :key="c.label">
          <line
            :x1="70 + idx * 80"
            :y1="220 - c.h"
            :x2="70 + idx * 80"
            :y2="220 - c.l"
            stroke="currentColor"
            stroke-width="2"
            class="text-(--fg-muted)"
          />
          <rect
            :x="56 + idx * 80"
            :y="220 - Math.max(c.o, c.c)"
            width="28"
            :height="Math.max(4, Math.abs(c.c - c.o))"
            rx="3"
            :fill="c.c >= c.o ? '#059669' : '#e11d48'"
            @mouseenter="hoveredLabel = `${c.label}: O ${c.o} / H ${c.h} / L ${c.l} / C ${c.c}`"
          />
          <text :x="63 + idx * 80" y="216" class="fill-current text-[11px] text-(--fg-muted)">
            {{ c.label }}
          </text>
        </g>
      </svg>

      <!-- Boxplot Chart -->
      <svg
        v-else-if="slug === 'boxplot'"
        ref="svgRef"
        viewBox="0 0 500 220"
        class="w-full max-h-72"
      >
        <g v-for="(b, idx) in boxplots" :key="b.label">
          <line
            :x1="100 + idx * 140"
            :y1="200 - b.max * 1.8"
            :x2="100 + idx * 140"
            :y2="200 - b.min * 1.8"
            stroke="currentColor"
            stroke-width="2"
            class="text-(--fg-muted)"
          />
          <rect
            :x="75 + idx * 140"
            :y="200 - b.q3 * 1.8"
            width="50"
            :height="(b.q3 - b.q1) * 1.8"
            rx="4"
            :fill="primaryColor"
            fill-opacity="0.35"
            :stroke="primaryColor"
            stroke-width="2"
            @mouseenter="hoveredLabel = `${b.label}: Median ${b.med}ms (IQR ${b.q1}–${b.q3}ms)`"
          />
          <line
            :x1="75 + idx * 140"
            :y1="200 - b.med * 1.8"
            :x2="125 + idx * 140"
            :y2="200 - b.med * 1.8"
            :stroke="primaryColor"
            stroke-width="3"
          />
          <text :x="85 + idx * 140" y="214" class="fill-current text-[11px] text-(--fg-muted)">
            {{ b.label }}
          </text>
        </g>
      </svg>

      <!-- Bubble Chart -->
      <svg v-else-if="slug === 'bubble'" ref="svgRef" viewBox="0 0 540 230" class="w-full max-h-72">
        <g v-for="b in bubbles" :key="b.label">
          <circle
            :cx="b.x"
            :cy="b.y"
            :r="b.r"
            :fill="primaryColor"
            fill-opacity="0.55"
            :stroke="primaryColor"
            stroke-width="2"
            @mouseenter="hoveredLabel = `${b.label}: ${b.val}`"
          />
          <text
            :x="b.x"
            :y="b.y + 4"
            text-anchor="middle"
            class="fill-current text-[10px] font-semibold text-(--fg-primary)"
          >
            {{ b.label }}
          </text>
        </g>
      </svg>

      <!-- Scatter Chart -->
      <svg
        v-else-if="slug === 'scatter'"
        ref="svgRef"
        viewBox="0 0 540 230"
        class="w-full max-h-72"
      >
        <line
          x1="30"
          y1="200"
          x2="510"
          y2="200"
          stroke="currentColor"
          class="text-(--border-default)"
        />
        <line
          x1="30"
          y1="20"
          x2="30"
          y2="200"
          stroke="currentColor"
          class="text-(--border-default)"
        />
        <circle
          v-for="(pt, idx) in scatterPts"
          :key="idx"
          :cx="pt.x"
          :cy="pt.y"
          r="6"
          :fill="primaryColor"
          fill-opacity="0.85"
          @mouseenter="hoveredLabel = `Point #${idx + 1}: (${pt.x}, ${200 - pt.y})`"
        />
      </svg>

      <!-- Heatmap Chart -->
      <svg
        v-else-if="slug === 'heatmap'"
        ref="svgRef"
        viewBox="0 0 520 220"
        class="w-full max-h-72"
      >
        <g v-for="(row, rIdx) in heatmapValues" :key="heatmapRows[rIdx]">
          <text x="10" :y="34 + rIdx * 36" class="fill-current text-[11px] text-(--fg-muted)">
            {{ heatmapRows[rIdx] }}
          </text>
          <rect
            v-for="(val, cIdx) in row"
            :key="`${rIdx}-${cIdx}`"
            :x="55 + cIdx * 62"
            :y="14 + rIdx * 36"
            width="54"
            height="28"
            rx="5"
            :fill="primaryColor"
            :fill-opacity="Math.max(0.12, val / 100)"
            @mouseenter="hoveredLabel = `${heatmapRows[rIdx]} ${heatmapCols[cIdx]}: ${val}% load`"
          />
        </g>
      </svg>

      <!-- Treemap Chart -->
      <svg
        v-else-if="slug === 'treemap'"
        ref="svgRef"
        viewBox="0 0 440 224"
        class="w-full max-h-72"
      >
        <g v-for="blk in treemapBlocks" :key="blk.label">
          <rect
            :x="blk.x"
            :y="blk.y"
            :width="blk.w"
            :height="blk.h"
            rx="8"
            :fill="primaryColor"
            :fill-opacity="blk.opacity"
            @mouseenter="hoveredLabel = blk.label"
          />
          <text :x="blk.x + 12" :y="blk.y + 24" class="fill-white text-xs font-semibold">
            {{ blk.label }}
          </text>
        </g>
      </svg>

      <!-- Radialbar Chart -->
      <svg
        v-else-if="slug === 'radialbar'"
        ref="svgRef"
        viewBox="0 0 280 240"
        class="mx-auto max-h-72"
      >
        <g v-for="m in radialMetrics" :key="m.label">
          <circle
            cx="140"
            cy="120"
            :r="m.r"
            fill="none"
            stroke="currentColor"
            stroke-width="10"
            class="text-(--bg-subtle)"
          />
          <circle
            cx="140"
            cy="120"
            :r="m.r"
            fill="none"
            :stroke="m.color"
            stroke-width="10"
            stroke-linecap="round"
            :stroke-dasharray="`${(m.value / 100) * 2 * Math.PI * m.r} ${2 * Math.PI * m.r}`"
            transform="rotate(-90 140 120)"
            @mouseenter="hoveredLabel = `${m.label}: ${m.value}%`"
          />
        </g>
      </svg>

      <!-- Radar Chart -->
      <svg v-else-if="slug === 'radar'" ref="svgRef" viewBox="0 0 280 240" class="mx-auto max-h-72">
        <polygon
          v-for="scale in [0.33, 0.66, 1]"
          :key="scale"
          fill="none"
          stroke="currentColor"
          class="text-(--border-default)"
          :points="radarPolygon(radarAxes.map(() => scale * 100))"
        />
        <polygon
          :points="radarPolygon(radarValuesA)"
          :fill="primaryColor"
          fill-opacity="0.3"
          :stroke="primaryColor"
          stroke-width="2"
        />
        <polygon
          :points="radarPolygon(radarValuesB)"
          fill="#0ea5e9"
          fill-opacity="0.22"
          stroke="#0ea5e9"
          stroke-width="2"
        />
      </svg>

      <!-- Polar Chart -->
      <svg v-else-if="slug === 'polar'" ref="svgRef" viewBox="0 0 280 240" class="mx-auto max-h-72">
        <path
          v-for="(sec, idx) in polarSectors"
          :key="sec.label"
          :d="polarPath(idx, polarSectors.length, sec.value)"
          :fill="sec.color"
          fill-opacity="0.78"
          stroke="var(--bg-surface)"
          stroke-width="2"
          @mouseenter="hoveredLabel = `${sec.label}: ${sec.value}`"
        />
      </svg>
    </div>
  </div>
</template>
