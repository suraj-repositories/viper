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
  Title,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import { Bar, Doughnut, Line, Pie } from 'vue-chartjs'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
)

export type ChartVariant = 'line' | 'area' | 'bar' | 'donut' | 'pie' | 'sparkline'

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
    height?: number
    loading?: boolean
    showLegend?: boolean
  }>(),
  {
    variant: 'line',
    height: 260,
    loading: false,
    showLegend: true,
  },
)

const colorMode = useColorMode()

const palette = ['#2563eb', '#059669', '#7c3aed', '#ea580c', '#e11d48', '#0891b2']

const isDark = computed(() => colorMode.value === 'dark')
const gridColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'))
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const chartData = computed<ChartData<'line' | 'bar' | 'doughnut' | 'pie'>>(() => {
  const isCircular = props.variant === 'donut' || props.variant === 'pie'
  const isArea = props.variant === 'area' || props.variant === 'sparkline'

  return {
    labels: props.labels,
    datasets: props.datasets.map((ds, index) => {
      const baseColor = ds.color ?? palette[index % palette.length] ?? '#2563eb'
      if (isCircular) {
        return {
          label: ds.label,
          data: ds.data,
          backgroundColor: props.labels.map((_, i) => palette[i % palette.length] ?? baseColor),
          borderWidth: 0,
        }
      }

      return {
        label: ds.label,
        data: ds.data,
        borderColor: baseColor,
        backgroundColor: isArea ? `${baseColor}24` : baseColor,
        fill: isArea,
        tension: 0.35,
        borderWidth: props.variant === 'sparkline' ? 2 : 2,
        pointRadius: props.variant === 'sparkline' ? 0 : 2.5,
        pointHoverRadius: 4,
        borderRadius: props.variant === 'bar' ? 4 : 0,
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
</script>

<template>
  <AppLoadingSkeleton v-if="loading" preset="chart" />
  <ClientOnly v-else>
    <div class="relative w-full" :style="{ height: `${height}px` }">
      <Bar v-if="variant === 'bar'" :data="barData" :options="barOptions" />
      <Doughnut v-else-if="variant === 'donut'" :data="doughnutData" :options="doughnutOptions" />
      <Pie v-else-if="variant === 'pie'" :data="pieData" :options="pieOptions" />
      <Line v-else :data="lineData" :options="lineOptions" />
    </div>
    <template #fallback>
      <AppLoadingSkeleton preset="chart" />
    </template>
  </ClientOnly>
</template>
