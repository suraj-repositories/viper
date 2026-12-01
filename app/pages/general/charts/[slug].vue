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
  area: {
    title: 'Area Chart',
    subtitle: 'Filled gradient regions beneath trend lines.',
  },
  column: {
    title: 'Column Chart',
    subtitle: 'Vertical column comparisons across time intervals.',
  },
  bar: {
    title: 'Bar Chart',
    subtitle: 'Horizontal bar chart suited for rankings and long labels.',
  },
  mixed: {
    title: 'Mixed Chart',
    subtitle: 'Combined column and line series on a shared axis.',
  },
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
  polar: {
    title: 'Polar Chart',
    subtitle: 'Equal-angle sectors with radial magnitude.',
  },
}

const currentMeta = computed(
  () => chartMeta[slug.value] ?? { title: 'Chart', subtitle: 'Interactive visualization.' },
)

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']

const showcaseSlugs = new Set([
  'line',
  'scatter',
  'bubble',
  'timeline',
  'bar',
  'mixed',
  'boxplot',
  'candlestick',
  'radialbar',
  'radar',
  'polar',
  'area',
  'heatmap',
  'range-area',
  'funnel',
  'treemap',
  'pie',
])

const isShowcaseSlug = computed(() => showcaseSlugs.has(slug.value))

// Fallback data for remaining custom SVG slugs (e.g. boxplot)
const boxplots = [
  { label: 'API v1', min: 20, q1: 35, med: 52, q3: 70, max: 90 },
  { label: 'API v2', min: 12, q1: 24, med: 36, q3: 50, max: 68 },
  { label: 'Edge', min: 8, q1: 15, med: 22, q3: 32, max: 45 },
]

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

    <!-- Chart.js powered page: Column -->
    <div
      v-if="slug === 'column'"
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

    <!-- Multi-Chart Showcases -->
    <template v-else-if="isShowcaseSlug">
      <LineChartsShowcase v-if="slug === 'line'" />
      <ScatterChartsShowcase v-else-if="slug === 'scatter'" />
      <BubbleChartsShowcase v-else-if="slug === 'bubble'" />
      <TimelineChartsShowcase v-else-if="slug === 'timeline'" />
      <BarChartsShowcase v-else-if="slug === 'bar'" />
      <MixedChartsShowcase v-else-if="slug === 'mixed'" />
      <BoxplotChartsShowcase v-else-if="slug === 'boxplot'" />
      <CandlestickChartsShowcase v-else-if="slug === 'candlestick'" />
      <RadialbarChartsShowcase v-else-if="slug === 'radialbar'" />
      <RadarChartsShowcase v-else-if="slug === 'radar'" />
      <PolarAreaChartsShowcase v-else-if="slug === 'polar'" />
      <AreaChartsShowcase v-else-if="slug === 'area'" />
      <HeatmapChartsShowcase v-else-if="slug === 'heatmap'" />
      <RangeAreaChartsShowcase v-else-if="slug === 'range-area'" />
      <FunnelChartsShowcase v-else-if="slug === 'funnel'" />
      <TreemapChartsShowcase v-else-if="slug === 'treemap'" />
      <PieChartsShowcase v-else-if="slug === 'pie'" />
    </template>

    <!-- Fallback SVG for any remaining non-showcase slug -->
    <div v-else class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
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

      <svg ref="svgRef" viewBox="0 0 540 220" class="max-h-72 w-full">
        <g v-for="(b, idx) in boxplots" :key="b.label">
          <line
            :x1="110 + idx * 150"
            :y1="190 - b.max * 1.6"
            :x2="110 + idx * 150"
            :y2="190 - b.min * 1.6"
            stroke="currentColor"
            stroke-width="1.5"
            class="text-(--fg-muted)"
          />
          <rect
            :x="85 + idx * 150"
            :y="190 - b.q3 * 1.6"
            width="50"
            :height="Math.max(8, (b.q3 - b.q1) * 1.6)"
            rx="4"
            :fill="primaryColor"
            fill-opacity="0.35"
            :stroke="primaryColor"
            stroke-width="2"
            @mouseenter="
              hoveredLabel = `${b.label}: min ${b.min}, q1 ${b.q1}, med ${b.med}, q3 ${b.q3}, max ${b.max}`
            "
          />
          <line
            :x1="85 + idx * 150"
            :y1="190 - b.med * 1.6"
            :x2="135 + idx * 150"
            :y2="190 - b.med * 1.6"
            stroke="currentColor"
            stroke-width="2"
            class="text-(--fg-primary)"
          />
          <text :x="95 + idx * 150" y="210" class="fill-current text-[11px] text-(--fg-muted)">
            {{ b.label }}
          </text>
        </g>
      </svg>
    </div>
  </div>
</template>
