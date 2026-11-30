<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const chartDirectory = [
  {
    slug: 'line',
    title: 'Line Chart',
    icon: 'i-lucide-trending-up',
    desc: 'Single & multi-series trend lines',
  },
  {
    slug: 'area',
    title: 'Area Chart',
    icon: 'i-lucide-area-chart',
    desc: 'Gradient-filled trend regions',
  },
  {
    slug: 'column',
    title: 'Column Chart',
    icon: 'i-lucide-bar-chart-2',
    desc: 'Vertical category comparisons',
  },
  {
    slug: 'bar',
    title: 'Bar Chart',
    icon: 'i-lucide-bar-chart-horizontal',
    desc: 'Horizontal ranked bars',
  },
  {
    slug: 'mixed',
    title: 'Mixed Chart',
    icon: 'i-lucide-combine',
    desc: 'Combined column + line dual axis',
  },
  {
    slug: 'timeline',
    title: 'Timeline Chart',
    icon: 'i-lucide-gantt-chart',
    desc: 'Horizontal schedule & range bars',
  },
  {
    slug: 'range-area',
    title: 'Range Area Chart',
    icon: 'i-lucide-activity',
    desc: 'Min/max confidence interval bands',
  },
  {
    slug: 'funnel',
    title: 'Funnel Chart',
    icon: 'i-lucide-filter',
    desc: 'Stage-by-stage conversion funnel',
  },
  {
    slug: 'candlestick',
    title: 'Candlestick Chart',
    icon: 'i-lucide-candlestick-chart',
    desc: 'Financial OHLC intervals',
  },
  {
    slug: 'boxplot',
    title: 'Boxplot Chart',
    icon: 'i-lucide-box-select',
    desc: 'Median, quartiles & outliers',
  },
  {
    slug: 'bubble',
    title: 'Bubble Chart',
    icon: 'i-lucide-circle-dot',
    desc: '3D scatter with sized bubbles',
  },
  {
    slug: 'scatter',
    title: 'Scatter Chart',
    icon: 'i-lucide-scatter-chart',
    desc: 'Two-axis correlation points',
  },
  {
    slug: 'heatmap',
    title: 'Heatmap Chart',
    icon: 'i-lucide-grid-3x3',
    desc: 'Matrix intensity color density',
  },
  {
    slug: 'treemap',
    title: 'Treemap Chart',
    icon: 'i-lucide-layout-dashboard',
    desc: 'Proportional nested rectangles',
  },
  {
    slug: 'pie',
    title: 'Pie Chart',
    icon: 'i-lucide-pie-chart',
    desc: 'Part-to-whole pie & donut views',
  },
  {
    slug: 'radialbar',
    title: 'Radialbar Chart',
    icon: 'i-lucide-circle-dashed',
    desc: 'Circular multi-metric gauges',
  },
  {
    slug: 'radar',
    title: 'Radar Chart',
    icon: 'i-lucide-hexagon',
    desc: 'Multivariate spider comparison',
  },
  {
    slug: 'polar',
    title: 'Polar Chart',
    icon: 'i-lucide-compass',
    desc: 'Equal-angle radial sectors',
  },
]

const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
const barData = [{ label: 'Signups', data: [120, 190, 170, 240, 280, 340] }]
const lineData = [
  { label: 'Active Users', data: [420, 510, 590, 640, 720, 840] },
  { label: 'Sessions', data: [310, 390, 420, 480, 530, 610], color: '#0ea5e9' },
]
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader
      title="Charts Gallery"
      subtitle="18 library-agnostic interactive chart pages with theme gradients and SVG/PNG export."
    />

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <NuxtLink
        v-for="item in chartDirectory"
        :key="item.slug"
        :to="`/general/charts/${item.slug}`"
        class="group rounded-xl border border-(--border-default) bg-(--bg-surface) p-4 transition-colors hover:border-primary/60 hover:bg-(--bg-elevated)"
      >
        <div class="flex items-center justify-between">
          <UIcon :name="item.icon" class="size-4 text-primary" />
          <UIcon
            name="i-lucide-arrow-up-right"
            class="size-3.5 text-(--fg-muted) group-hover:text-primary"
          />
        </div>
        <h2 class="mt-2.5 text-xs font-semibold text-(--fg-primary)">{{ item.title }}</h2>
        <p class="mt-0.5 text-[11px] text-(--fg-muted)">{{ item.desc }}</p>
      </NuxtLink>
    </div>

    <div class="grid gap-5 lg:grid-cols-2">
      <div
        class="min-w-0 overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) p-4 sm:p-5"
      >
        <AppChart
          variant="line"
          title="Line Chart Preview"
          subtitle="Multi-series comparison"
          :labels="labels"
          :datasets="lineData"
          export-filename="demo-line"
        />
      </div>

      <div
        class="min-w-0 overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) p-4 sm:p-5"
      >
        <AppChart
          variant="bar"
          title="Column Chart Preview"
          subtitle="Monthly signups"
          :labels="labels"
          :datasets="barData"
          export-filename="demo-bar"
        />
      </div>
    </div>
  </div>
</template>
