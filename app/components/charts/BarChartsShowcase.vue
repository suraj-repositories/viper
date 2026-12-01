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

interface BarCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  tall?: boolean
  data: ChartData<'bar'>
  options: ChartOptions<'bar'>
  plugins?: Plugin<'bar'>[]
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const gridColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'))
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))
const labelOnBarColor = '#ffffff'

const showGrid = ref(true)
const showValues = ref(true)
const cornerRadius = ref<'none' | 'sm' | 'pill'>('sm')
const seedOffset = ref(0)

const borderRadiusPx = computed(() => {
  if (cornerRadius.value === 'none') return 0
  if (cornerRadius.value === 'pill') return 999
  return 5
})

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function jitter(values: number[], seedBase: number, spread = 0.18): number[] {
  if (seedOffset.value === 0) return values
  return values.map((v, idx) => {
    const x = Math.sin((seedBase + seedOffset.value * 19 + idx * 7) * 9301 + 49297) * 233280
    const rand = (x - Math.floor(x)) * 2 - 1 // -1..1
    const sign = v < 0 ? -1 : 1
    const next = Math.abs(v) * (1 + rand * spread)
    return Number(
      (sign * (Math.abs(v) >= 10 ? Math.round(next) : Number(next.toFixed(1)))).toFixed(1),
    )
  })
}

// Create canvas pattern fills for Patterned Chart
function createHatchPattern(
  bgColor: string,
  stripeColor: string,
  style: 'grid' | 'diagonal' | 'vertical' | 'horizontal',
): CanvasPattern | string {
  if (typeof document === 'undefined') return bgColor
  const size = 10
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return bgColor

  ctx.fillStyle = bgColor
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = stripeColor
  ctx.lineWidth = 1.5

  if (style === 'grid') {
    ctx.strokeRect(0.5, 0.5, size - 1, size - 1)
  } else if (style === 'diagonal') {
    ctx.beginPath()
    ctx.moveTo(-2, size + 2)
    ctx.lineTo(size + 2, -2)
    ctx.stroke()
  } else if (style === 'vertical') {
    ctx.beginPath()
    ctx.moveTo(size / 2, 0)
    ctx.lineTo(size / 2, size)
    ctx.stroke()
  } else {
    ctx.beginPath()
    ctx.moveTo(0, size / 2)
    ctx.lineTo(size, size / 2)
    ctx.stroke()
  }

  return ctx.createPattern(canvas, 'repeat') ?? bgColor
}

// Custom inline data-label plugin (values inside bars, totals, custom labels, markers, annotations)

export interface BarRangeAnnotationConfig {
  xThreshold: number
  yStartIdx: number
  yEndIdx: number
  xLabel: string
  yLabel: string
}

export interface BarEnhancementsConfig {
  annotation?: BarRangeAnnotationConfig
  targets?: Array<number | null | undefined>
  hideDataLabels?: boolean
  categoryInside?: boolean
  suffix?: string
  alignEnd?: boolean
  showRowTotals?: boolean
}

declare module 'chart.js' {
  interface PluginOptionsByType<TType extends import('chart.js').ChartType> {
    barEnhancements?: TType extends 'bar' ? BarEnhancementsConfig : never
  }
}

export interface HorizontalBarOptionsParams {
  stacked?: boolean
  showLegend?: boolean
  max?: number
  min?: number
  stepSize?: number
  reverseX?: boolean
  yPosition?: 'left' | 'right'
  hideYLabels?: boolean
  xSuffix?: string
  absTicks?: boolean
  enhancements?: BarEnhancementsConfig
}

const getBarBaseX = (bar: BarElement, fallbackX: number): number => {
  const parsed = bar.getProps(['base'], true) as { base?: number }
  return typeof parsed.base === 'number' ? parsed.base : fallbackX
}

const barEnhancementsPlugin: Plugin<'bar'> = {
  id: 'barEnhancements',
  afterDatasetsDraw(chart) {
    const cfg = chart.options.plugins?.barEnhancements
    if (!cfg) return
    const { ctx, chartArea, scales } = chart

    if (cfg.annotation && scales.x && scales.y) {
      const { xThreshold, yStartIdx, yEndIdx, xLabel, yLabel } = cfg.annotation
      if (xThreshold == null || yStartIdx == null || yEndIdx == null) return

      const xPos = scales.x.getPixelForValue(xThreshold)
      const yTop = scales.y.getPixelForTick(yStartIdx) - 18
      const yBottom = scales.y.getPixelForTick(yEndIdx) + 18

      ctx.save()
      ctx.fillStyle = isDark.value ? 'rgba(255,255,255,0.06)' : 'rgba(113,113,122,0.12)'
      ctx.fillRect(chartArea.left, yTop, chartArea.right - chartArea.left, yBottom - yTop)

      ctx.strokeStyle = '#10b981'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(xPos, chartArea.top)
      ctx.lineTo(xPos, chartArea.bottom)
      ctx.stroke()

      // X annotation badge
      ctx.fillStyle = '#10b981'
      ctx.fillRect(xPos - 28, chartArea.top + 8, 56, 16)
      ctx.fillStyle = '#ffffff'
      ctx.font = '600 9px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(xLabel ?? '', xPos, chartArea.top + 16)

      // Y annotation badge
      ctx.fillStyle = isDark.value ? '#27272a' : '#ffffff'
      ctx.strokeStyle = isDark.value ? '#3f3f46' : '#d4d4d8'
      ctx.lineWidth = 1
      ctx.fillRect(chartArea.right - 74, yTop - 8, 68, 16)
      ctx.strokeRect(chartArea.right - 74, yTop - 8, 68, 16)
      ctx.fillStyle = isDark.value ? '#e4e4e7' : '#3f3f46'
      ctx.fillText(yLabel ?? '', chartArea.right - 40, yTop)
      ctx.restore()
    }

    // 2. Target markers for "Bar with Markers"
    if (cfg.targets && scales.x) {
      const xScale = scales.x
      const meta = chart.getDatasetMeta(0)
      ctx.save()
      meta.data.forEach((element, i) => {
        const bar = element as BarElement
        const targetVal = cfg.targets?.[i]
        if (targetVal == null) return
        const tx = xScale.getPixelForValue(targetVal)
        const ty = bar.y
        ctx.strokeStyle = '#7c3aed'
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.moveTo(tx, ty - 11)
        ctx.lineTo(tx, ty + 11)
        ctx.stroke()
      })
      ctx.restore()
    }

    if (!showValues.value || cfg.hideDataLabels) return

    ctx.save()
    ctx.font = '600 10px sans-serif'
    ctx.textBaseline = 'middle'

    // 3. Custom "Category: Value" inside left-aligned bars
    if (cfg.categoryInside) {
      const ds = chart.data.datasets[0]
      if (!ds) {
        ctx.restore()
        return
      }
      const meta = chart.getDatasetMeta(0)
      meta.data.forEach((element, i) => {
        const bar = element as BarElement
        const label = chart.data.labels?.[i] ?? ''
        const val = ds.data[i] ?? ''
        ctx.fillStyle = labelOnBarColor
        ctx.textAlign = 'left'
        ctx.fillText(`${label}: ${val}`, chartArea.left + 8, bar.y)
      })
      ctx.restore()
      return
    }

    const baselineX = scales.x?.getPixelForValue(0) ?? chartArea.left

    // 4. Actual / Expected text inside marker bars
    if (cfg.targets) {
      const ds = chart.data.datasets[0]
      if (!ds) {
        ctx.restore()
        return
      }
      const meta = chart.getDatasetMeta(0)
      meta.data.forEach((element, i) => {
        const bar = element as BarElement
        const val = ds.data[i] ?? ''
        const target = cfg.targets?.[i] ?? ''
        const base = getBarBaseX(bar, baselineX)
        const barLeft = Math.min(bar.x, base)
        const barRight = Math.max(bar.x, base)
        ctx.fillStyle = labelOnBarColor
        ctx.textAlign = 'center'
        ctx.fillText(`${val} / ${target}`, (barLeft + barRight) / 2, bar.y)
      })
      ctx.restore()
      return
    }

    // 5. Standard values inside horizontal bars (+ optional row totals)
    const rowTotals: number[] = []
    const rowRightX: number[] = []

    chart.data.datasets.forEach((ds, dsIdx) => {
      const meta = chart.getDatasetMeta(dsIdx)
      if (meta.hidden) return

      meta.data.forEach((element, i) => {
        const bar = element as BarElement
        const rawVal = Number(ds.data[i] ?? 0)
        if (!rawVal) return

        const base = getBarBaseX(bar, baselineX)
        const left = Math.min(bar.x, base)
        const right = Math.max(bar.x, base)
        const width = right - left

        rowTotals[i] = (rowTotals[i] ?? 0) + rawVal
        rowRightX[i] = Math.max(rowRightX[i] ?? 0, right)

        if (width < 22) return

        const formatted = cfg.suffix ? `${rawVal}${cfg.suffix}` : `${rawVal}`
        ctx.fillStyle = labelOnBarColor
        ctx.textAlign = cfg.alignEnd ? 'right' : 'center'
        const textX = cfg.alignEnd ? right - 6 : (left + right) / 2
        ctx.fillText(formatted, textX, bar.y)
      })
    })

    if (cfg.showRowTotals) {
      const firstMeta = chart.getDatasetMeta(0)
      ctx.fillStyle = isDark.value ? '#e4e4e7' : '#27272a'
      ctx.font = '700 10px sans-serif'
      ctx.textAlign = 'left'
      firstMeta.data.forEach((element, i) => {
        const bar = element as BarElement
        if (rowTotals[i] != null) {
          ctx.fillText(`${rowTotals[i]}`, (rowRightX[i] ?? chartArea.left) + 6, bar.y)
        }
      })
    }

    ctx.restore()
  },
}

function baseHorizontalOptions(params?: HorizontalBarOptionsParams): ChartOptions<'bar'> {
  const {
    stacked = false,
    showLegend = true,
    max,
    min = 0,
    stepSize,
    reverseX = false,
    yPosition = 'left',
    hideYLabels = false,
    xSuffix = '',
    absTicks = false,
    enhancements = {},
  } = params ?? {}

  return {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      axis: 'y',
      intersect: false,
    },
    plugins: {
      legend: {
        display: showLegend,
        position: 'bottom',
        labels: {
          color: tickColor.value,
          boxWidth: 10,
          boxHeight: 10,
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
          label(ctx: TooltipItem<'bar'>) {
            const val = Number(ctx.raw ?? 0)
            const displayVal = absTicks ? `${Math.abs(val)}%` : `${val}${xSuffix}`
            const seriesLabel = ctx.dataset.label ?? ''
            return seriesLabel ? `${seriesLabel}: ${displayVal}` : displayVal
          },
        },
      },
      barEnhancements: enhancements,
    },
    scales: {
      x: {
        stacked,
        min,
        max,
        reverse: reverseX,
        grid: {
          display: showGrid.value,
          color: gridColor.value,
        },
        border: { display: false },
        ticks: {
          color: tickColor.value,
          stepSize,
          font: { size: 11 },
          callback(value) {
            const num = Number(value)
            if (absTicks) return `${Math.abs(num)}%`
            return `${num}${xSuffix}`
          },
        },
      },
      y: {
        stacked,
        position: yPosition,
        grid: {
          display: false,
        },
        border: { display: false },
        ticks: {
          display: !hideYLabels,
          color: tickColor.value,
          font: { size: 11 },
        },
      },
    },
  }
}
const chartCards = computed<BarCardConfig[]>(() => {
  const radius = borderRadiusPx.value

  // 1. Basic Bar Chart
  const basicCountries = [
    'South Korea',
    'Canada',
    'United Kingdom',
    'Netherlands',
    'Italy',
    'France',
    'Japan',
    'United States',
    'China',
    'Germany',
  ]
  const basicValues = jitter([400, 430, 448, 470, 540, 580, 690, 1100, 1200, 1380], 11)

  // 2. Grouped Bar Chart
  const groupedYears = ['2001', '2002', '2003', '2004', '2005', '2006', '2007']
  const groupedS1 = jitter([44, 55, 41, 64, 22, 43, 21], 21)
  const groupedS2 = jitter([53, 32, 33, 52, 13, 44, 32], 22)

  // 3 & 4. Stacked & 100% Stacked Books Sales
  const bookYears = ['2008', '2009', '2010', '2011', '2012', '2013', '2014']
  const bookSeriesRaw = [
    { label: 'Marine Sprite', color: '#4f7df3', data: jitter([44, 55, 41, 37, 22, 43, 21], 31) },
    { label: 'Striking Calf', color: '#8f3965', data: jitter([53, 32, 33, 52, 13, 43, 32], 32) },
    { label: 'Tank Picture', color: '#e68a3e', data: jitter([12, 17, 11, 9, 15, 11, 20], 33) },
    { label: 'Bucket Slope', color: '#45b7d1', data: jitter([9, 7, 5, 8, 6, 9, 4], 34) },
    { label: 'Reborn Kid', color: '#1b9e6b', data: jitter([25, 12, 19, 32, 25, 24, 10], 35) },
  ]

  const bookRowSums = bookYears.map((_, i) =>
    bookSeriesRaw.reduce((acc, s) => acc + (s.data[i] ?? 0), 0),
  )
  const bookSeries100Colors = ['#4f7df3', '#6b7280', '#10b981', '#8b5cf6', '#16a34a']
  const bookSeries100 = bookSeriesRaw.map((s, idx) => ({
    label: s.label,
    color: bookSeries100Colors[idx],
    data: s.data.map((v, i) => Math.round((v / (bookRowSums[i] || 1)) * 100)),
  }))

  // 5. Grouped Stacked Bars Chart
  const budgetCategories = [
    'Online advertising',
    'Sales Training',
    'Print advertising',
    'Catalogs',
    'Meetings',
  ]

  // 6. Bar with Negative Values (Population Pyramid)
  const ageGroups = [
    '85+',
    '80-84',
    '75-79',
    '70-74',
    '65-69',
    '60-64',
    '55-59',
    '50-54',
    '45-49',
    '40-44',
    '35-39',
    '30-34',
    '25-29',
    '20-24',
    '15-19',
    '10-14',
    '5-9',
    '0-4',
  ]
  const males = jitter(
    [0.4, 0.8, 1.0, 1.2, 1.5, 2.1, 2.9, 3.8, 3.9, 4.2, 4.1, 4.3, 4.1, 4.2, 4.5, 3.9, 3.4, 3.0],
    61,
    0.1,
  )
  const females = jitter(
    [
      -0.8, -1.1, -1.3, -1.2, -1.4, -2.2, -3.1, -3.7, -4.0, -4.3, -4.3, -4.4, -4.1, -4.0, -4.1,
      -3.4, -3.1, -2.8,
    ],
    62,
    0.1,
  )

  // 7. Bar with Markers
  const markerYears = ['2011', '2012', '2013', '2014', '2015', '2016']
  const markerActual = jitter([12, 44, 54, 66, 81, 67], 71)
  const markerExpected = jitter([14, 54, 52, 61, 66, 70], 72)

  // 8. Reversed Bar Chart
  const reversedMonths = ['June', 'July', 'August', 'September', 'October', 'November', 'December']
  const reversedValues = jitter([400, 430, 448, 470, 540, 580, 690], 81)

  // 9. Custom DataLabels Bar
  const customColors = [
    '#4f7df3',
    '#4c1d95',
    '#7c3aed',
    '#9d174d',
    '#e11d48',
    '#10b981',
    '#38bdf8',
    '#34d399',
    '#9f1239',
    '#f59e0b',
  ]

  // 10. Patterned Chart
  const patternConfigs = [
    {
      label: 'Marine Sprite',
      bg: '#4f7df3',
      style: 'grid' as const,
      data: bookSeriesRaw[0]?.data ?? [],
    },
    {
      label: 'Striking Calf',
      bg: '#7c3aed',
      style: 'diagonal' as const,
      data: bookSeriesRaw[1]?.data ?? [],
    },
    {
      label: 'Tank Picture',
      bg: '#10b981',
      style: 'vertical' as const,
      data: bookSeriesRaw[2]?.data ?? [],
    },
    {
      label: 'Bucket Slope',
      bg: '#e11d48',
      style: 'horizontal' as const,
      data: bookSeriesRaw[3]?.data ?? [],
    },
  ]

  // 11. Bar with Gradient / Visual Fill
  const weightLabels = Array.from({ length: 22 }, (_, i) => `${i + 1}`)
  const weightValues = jitter(
    [2, 3, 2, 4, 5, 4, 6, 5, 4, 8, 7, 7, 9, 10, 11, 13, 12, 14, 16, 15, 18, 21],
    111,
    0.12,
  )

  return [
    {
      id: 'basic-bar',
      title: 'Basic Bar Chart',
      subtitle: 'Single-series horizontal ranking across top global markets',
      badge: '10 Countries',
      exportName: 'basic-bar-chart',
      data: {
        labels: basicCountries,
        datasets: [
          {
            label: 'Volume',
            data: basicValues,
            backgroundColor: '#5b8def',
            borderRadius: radius,
            barPercentage: 0.72,
          },
        ],
      },
      options: baseHorizontalOptions({
        showLegend: false,
        max: 1500,
        stepSize: 200,
        enhancements: { hideDataLabels: true },
      }),
    },
    {
      id: 'grouped-bar',
      title: 'Grouped Bar Chart',
      subtitle: 'Side-by-side yearly series comparison with inline end labels',
      badge: '2 Series · 7 yrs',
      exportName: 'grouped-bar-chart',
      data: {
        labels: groupedYears,
        datasets: [
          {
            label: 'Series 1',
            data: groupedS1,
            backgroundColor: '#5b8def',
            borderRadius: radius,
            barPercentage: 0.82,
            categoryPercentage: 0.72,
          },
          {
            label: 'Series 2',
            data: groupedS2,
            backgroundColor: '#3f3f46',
            borderRadius: radius,
            barPercentage: 0.82,
            categoryPercentage: 0.72,
          },
        ],
      },
      options: baseHorizontalOptions({
        max: 70,
        stepSize: 10,
        enhancements: { alignEnd: true },
      }),
    },
    {
      id: 'stacked-bar',
      title: 'Stacked Bar Chart',
      subtitle: 'Fiction books sales breakdown by title with cumulative totals',
      badge: '5 Titles · Stacked',
      exportName: 'stacked-bar-chart',
      data: {
        labels: bookYears,
        datasets: bookSeriesRaw.map((s) => ({
          label: s.label,
          data: s.data,
          backgroundColor: s.color,
          borderRadius: 2,
          barPercentage: 0.72,
        })),
      },
      options: baseHorizontalOptions({
        stacked: true,
        max: 160,
        stepSize: 20,
        xSuffix: 'K',
        enhancements: { showRowTotals: true },
      }),
    },
    {
      id: 'stacked-bar-100',
      title: 'Stacked Bars 100%',
      subtitle: 'Normalized 100% proportional market share across book titles',
      badge: '100% Normalized',
      exportName: 'stacked-bars-100',
      data: {
        labels: bookYears,
        datasets: bookSeries100.map((s) => ({
          label: s.label,
          data: s.data,
          backgroundColor: s.color,
          borderRadius: 2,
          barPercentage: 0.72,
        })),
      },
      options: baseHorizontalOptions({
        stacked: true,
        max: 100,
        stepSize: 10,
        enhancements: { suffix: '%' },
      }),
    },
    {
      id: 'grouped-stacked-bar',
      title: 'Grouped Stacked Bars Chart',
      subtitle: 'Q1 vs Q2 budget and actual spend grouped by marketing channel',
      badge: '4 Quarters · Grouped',
      exportName: 'grouped-stacked-bars',
      data: {
        labels: budgetCategories,
        datasets: [
          {
            label: 'Q1 Budget',
            data: jitter([44, 55, 41, 67, 22], 51),
            backgroundColor: '#4f7df3',
            stack: 'Q1',
            borderRadius: 2,
            barPercentage: 0.85,
            categoryPercentage: 0.72,
          },
          {
            label: 'Q2 Budget',
            data: jitter([13, 23, 20, 8, 13], 52),
            backgroundColor: '#e68a3e',
            stack: 'Q1',
            borderRadius: 2,
            barPercentage: 0.85,
            categoryPercentage: 0.72,
          },
          {
            label: 'Q1 Actual',
            data: jitter([48, 50, 40, 65, 25], 53),
            backgroundColor: '#34d399',
            stack: 'Q2',
            borderRadius: 2,
            barPercentage: 0.85,
            categoryPercentage: 0.72,
          },
          {
            label: 'Q2 Actual',
            data: jitter([20, 40, 25, 10, 12], 54),
            backgroundColor: '#8b5cf6',
            stack: 'Q2',
            borderRadius: 2,
            barPercentage: 0.85,
            categoryPercentage: 0.72,
          },
        ],
      },
      options: baseHorizontalOptions({
        stacked: true,
        max: 100,
        stepSize: 10,
        xSuffix: 'K',
        enhancements: { suffix: 'K' },
      }),
    },
    {
      id: 'negative-bar-pyramid',
      title: 'Bar with Negative Values',
      subtitle: 'Diverging population pyramid comparing age distribution by gender',
      badge: '18 Age Bands',
      exportName: 'population-pyramid-bar',
      tall: true,
      data: {
        labels: ageGroups,
        datasets: [
          {
            label: 'Males',
            data: males,
            backgroundColor: '#4f7df3',
            borderRadius: 999,
            barPercentage: 0.75,
          },
          {
            label: 'Females',
            data: females,
            backgroundColor: '#9333ea',
            borderRadius: 999,
            barPercentage: 0.75,
          },
        ],
      },
      options: baseHorizontalOptions({
        stacked: true,
        min: -5,
        max: 5,
        stepSize: 1,
        absTicks: true,
        enhancements: { hideDataLabels: true },
      }),
    },
    {
      id: 'bar-with-markers',
      title: 'Bar with Markers',
      subtitle: 'Actual performance bars benchmarked against expected target markers',
      badge: 'Actual vs Expected',
      exportName: 'bar-with-markers',
      data: {
        labels: markerYears,
        datasets: [
          {
            label: 'Actual / Expected',
            data: markerActual,
            backgroundColor: '#525b68',
            borderRadius: radius,
            barPercentage: 0.68,
          },
        ],
      },
      options: baseHorizontalOptions({
        max: 90,
        stepSize: 10,
        enhancements: { targets: markerExpected },
      }),
    },
    {
      id: 'reversed-bar',
      title: 'Reversed Bar Chart',
      subtitle: 'Right-to-left axis orientation with threshold & range annotations',
      badge: 'Annotated · Reversed',
      exportName: 'reversed-bar-chart',
      data: {
        labels: reversedMonths,
        datasets: [
          {
            label: 'Monthly Metric',
            data: reversedValues,
            backgroundColor: '#5b8def',
            borderRadius: radius,
            barPercentage: 0.7,
          },
        ],
      },
      options: baseHorizontalOptions({
        showLegend: false,
        max: 700,
        stepSize: 100,
        reverseX: true,
        yPosition: 'right',
        enhancements: {
          annotation: {
            xThreshold: 500,
            yStartIdx: 1,
            yEndIdx: 3,
            xLabel: 'X annotation',
            yLabel: 'Y annotation',
          },
        },
      }),
    },
    {
      id: 'custom-datalabels-bar',
      title: 'Custom DataLabels Bar',
      subtitle: 'Multi-colored bars embedding both category name and exact value inside',
      badge: '10 Categories',
      exportName: 'custom-datalabels-bar',
      data: {
        labels: basicCountries,
        datasets: [
          {
            label: 'Country Score',
            data: basicValues,
            backgroundColor: customColors,
            borderRadius: radius,
            barPercentage: 0.82,
          },
        ],
      },
      options: baseHorizontalOptions({
        showLegend: false,
        max: 1400,
        stepSize: 200,
        hideYLabels: true,
        enhancements: { categoryInside: true },
      }),
    },
    {
      id: 'patterned-bar',
      title: 'Patterned Chart',
      subtitle: 'Canvas hatch-patterned stacked series for accessible print differentiation',
      badge: '4 Patterns · Stacked',
      exportName: 'patterned-bar-chart',
      data: {
        labels: bookYears,
        datasets: patternConfigs.map((p) => ({
          label: p.label,
          data: p.data,
          backgroundColor: createHatchPattern(p.bg, 'rgba(255,255,255,0.55)', p.style),
          borderColor: p.bg,
          borderWidth: 1.5,
          borderRadius: 2,
          barPercentage: 0.7,
        })),
      },
      options: baseHorizontalOptions({
        stacked: true,
        max: 120,
        stepSize: 20,
        enhancements: { hideDataLabels: true },
      }),
    },
    {
      id: 'gradient-visual-bar',
      title: 'Split-Tone Weight Distribution',
      subtitle: 'High-density 22-tier progression with dual-tone threshold highlight',
      badge: '22 Tiers',
      exportName: 'split-tone-bar-chart',
      data: {
        labels: weightLabels,
        datasets: [
          {
            label: 'Weight Index',
            data: weightValues,
            backgroundColor: weightValues.map((v) =>
              v >= 11 ? 'rgba(94, 189, 174, 0.75)' : 'rgba(244, 132, 132, 0.75)',
            ),
            borderRadius: 2,
            barPercentage: 0.92,
            categoryPercentage: 0.92,
          },
        ],
      },
      options: baseHorizontalOptions({
        showLegend: false,
        max: 25,
        stepSize: 5,
        hideYLabels: true,
        enhancements: { hideDataLabels: true },
      }),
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
        <UBadge color="primary" variant="soft" size="sm">11 Bar Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Grouped, Stacked & Diverging</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Custom Annotations</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="shape in ['none', 'sm', 'pill'] as const"
            :key="shape"
            size="xs"
            :variant="cornerRadius === shape ? 'soft' : 'ghost'"
            :color="cornerRadius === shape ? 'primary' : 'neutral'"
            @click="cornerRadius = shape"
          >
            {{ shape.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="showValues ? 'soft' : 'outline'"
          :color="showValues ? 'primary' : 'neutral'"
          icon="i-lucide-hash"
          @click="showValues = !showValues"
        >
          Labels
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
          <div class="relative w-full min-w-0 overflow-hidden" :class="card.tall ? 'h-96' : 'h-80'">
            <Bar :data="card.data" :options="card.options" :plugins="[barEnhancementsPlugin]" />
          </div>
          <template #fallback>
            <AppLoadingSkeleton preset="chart" />
          </template>
        </ClientOnly>
      </div>
    </div>
  </div>
</template>
