<script setup lang="ts">
import {
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  type ChartConfiguration,
  type ChartData,
  type ChartOptions,
  type Plugin,
  type ScriptableContext,
} from 'chart.js'
import { Line } from 'vue-chartjs'

ChartJS.register(LinearScale, PointElement, LineElement, Filler, Title, Tooltip, Legend)

interface AreaCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  kind:
    | 'basic'
    | 'spline'
    | 'datetime'
    | 'negative'
    | 'github'
    | 'stacked'
    | 'irregular'
    | 'null-values'
  data: ChartData<'line'>
  options: ChartOptions<'line'>
  plugins?: Plugin<'line'>[]
}
export interface AreaAnnotationsConfig {
  supportValue?: number
  supportLabel?: string
  rallyIndex?: number | string | Date
  rallyLabel?: string
}

export type AreaChartKind =
  'basic' | 'spline' | 'datetime' | 'negative' | 'github' | 'stacked' | 'irregular' | 'null-values'

export interface AreaChartItem {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  kind: AreaChartKind
  data: ChartData<'line'>
  options: ChartOptions<'line'>
  plugins?: ChartConfiguration<'line'>['plugins']
}

declare module 'chart.js' {
  interface PluginOptionsByType<TType extends import('chart.js').ChartType> {
    areaAnnotations?: TType extends 'line' ? AreaAnnotationsConfig : never
  }
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const gridColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'))
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const showGrid = ref(true)
const fillArea = ref(true)
const curveStyle = ref<'smooth' | 'linear'>('smooth')
const seedOffset = ref(0)

// GitHub Style Area Chart range brush state (24 buckets across 2013..2018)
const ghStartIdx = ref(5)
const ghEndIdx = ref(10)
const ghDragging = ref<'start' | 'end' | null>(null)
const ghBrushEl = ref<HTMLElement | null>(null)

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function jitterSeries(
  values: Array<number | null>,
  seedBase: number,
  spread = 0.08,
  minVal?: number,
  maxVal?: number,
): Array<number | null> {
  if (seedOffset.value === 0) return values
  return values.map((v, idx) => {
    if (v == null) return null
    const x = Math.sin((seedBase + seedOffset.value * 29 + idx * 7) * 9301 + 49297) * 233280
    const rand = (x - Math.floor(x)) * 2 - 1
    let next = v * (1 + rand * spread)
    if (minVal != null) next = Math.max(minVal, next)
    if (maxVal != null) next = Math.min(maxVal, next)
    return Number(next.toFixed(2))
  })
}

function makeVerticalGradient(
  ctx: ScriptableContext<'line'>,
  topColor: string,
  bottomColor: string,
  fallback: string,
): CanvasGradient | string {
  if (!fillArea.value) return 'transparent'
  const { chart } = ctx
  const { ctx: c, chartArea } = chart
  if (!chartArea || chartArea.bottom <= chartArea.top) return fallback
  const grad = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
  grad.addColorStop(0, topColor)
  grad.addColorStop(1, bottomColor)
  return grad
}

function makeHatchPattern(
  strokeColor = 'rgba(79, 125, 243, 0.55)',
  bgColor = 'rgba(79, 125, 243, 0.08)',
): CanvasPattern | string {
  if (typeof document === 'undefined') return bgColor
  const size = 8
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return bgColor

  ctx.fillStyle = bgColor
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = strokeColor
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(0, size)
  ctx.lineTo(size, 0)
  ctx.stroke()

  return ctx.createPattern(canvas, 'repeat') ?? bgColor
}

// Custom annotations for Datetime X-Axis Area Chart ("Rally" vertical line + "Support" horizontal line)
const areaAnnotationsPlugin: Plugin<'line'> = {
  id: 'areaAnnotations',
  afterDatasetsDraw(chart) {
    const cfg = chart.options.plugins?.areaAnnotations
    if (!cfg) return

    const { ctx, chartArea, scales } = chart
    const xScale = scales.x
    const yScale = scales.y
    if (!xScale || !yScale || !chartArea) return

    ctx.save()

    // Support horizontal threshold line
    if (cfg.supportValue != null) {
      const sy = yScale.getPixelForValue(cfg.supportValue)
      ctx.strokeStyle = '#10b981'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(chartArea.left, sy)
      ctx.lineTo(chartArea.right, sy)
      ctx.stroke()

      ctx.fillStyle = '#10b981'
      ctx.beginPath()
      ctx.roundRect(chartArea.right - 48, sy - 16, 46, 15, 2)
      ctx.fill()

      ctx.fillStyle = '#ffffff'
      ctx.font = '600 9px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(cfg.supportLabel ?? 'Support', chartArea.right - 25, sy - 8.5)
    }

    // Rally vertical marker
    if (cfg.rallyIndex != null) {
      const rawRally =
        cfg.rallyIndex instanceof Date
          ? cfg.rallyIndex.getTime()
          : typeof cfg.rallyIndex === 'string'
            ? Number.isFinite(Number(cfg.rallyIndex))
              ? Number(cfg.rallyIndex)
              : Date.parse(cfg.rallyIndex)
            : Number(cfg.rallyIndex)

      if (Number.isNaN(rawRally)) return

      const rx = xScale.getPixelForValue(rawRally)
      ctx.strokeStyle = '#9ca3af'
      ctx.setLineDash([3, 3])
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(rx, chartArea.top)
      ctx.lineTo(rx, chartArea.bottom)
      ctx.stroke()
      ctx.setLineDash([])

      ctx.fillStyle = '#f59e0b'
      ctx.beginPath()
      ctx.roundRect(rx - 7, chartArea.top + 8, 14, 32, 2)
      ctx.fill()

      ctx.save()
      ctx.translate(rx, chartArea.top + 24)
      ctx.rotate(-Math.PI / 2)
      ctx.fillStyle = '#ffffff'
      ctx.font = '700 8px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(cfg.rallyLabel ?? 'Rally', 0, 0)
      ctx.restore()
    }

    ctx.restore()
  },
}

function startGhDrag(handle: 'start' | 'end', event: MouseEvent) {
  event.preventDefault()
  ghDragging.value = handle
  window.addEventListener('mousemove', onGhDrag)
  window.addEventListener('mouseup', stopGhDrag)
}

function onGhDrag(event: MouseEvent) {
  if (!ghDragging.value || !ghBrushEl.value) return
  const rect = ghBrushEl.value.getBoundingClientRect()
  const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width)))
  const idx = Math.round(ratio * 23)

  if (ghDragging.value === 'start') {
    ghStartIdx.value = Math.min(idx, ghEndIdx.value - 2)
  } else {
    ghEndIdx.value = Math.max(idx, ghStartIdx.value + 2)
  }
}

function stopGhDrag() {
  ghDragging.value = null
  window.removeEventListener('mousemove', onGhDrag)
  window.removeEventListener('mouseup', stopGhDrag)
}

onBeforeUnmount(() => {
  stopGhDrag()
})

const chartCards = computed<AreaCardConfig[]>(() => {
  const tension = curveStyle.value === 'smooth' ? 0.38 : 0
  const fillEnabled = fillArea.value

  // 1. Basic Area Chart (Fundamental Analysis of Stocks)
  const basicLabels = [
    '',
    '16 Nov',
    '',
    '',
    '19 Nov',
    '',
    '',
    '22 Nov',
    '',
    '',
    '25 Nov',
    '',
    '',
    '28 Nov',
    '',
    '',
    "Dec '17",
    '',
    '',
    '04 Dec',
    '',
    '',
    '07 Dec',
    '',
  ]
  const basicValues = jitterSeries(
    [
      8107.85, 8128.0, 8122.9, 8165.5, 8340.7, 8423.7, 8423.5, 8514.3, 8481.85, 8487.7, 8506.9,
      8626.2, 8668.95, 8602.3, 8607.55, 8512.9, 8496.25, 8604.0, 8844.9, 8998.0, 9132.6, 9320.4,
      9290.1, 9310.5,
    ],
    11,
    0.015,
    8000,
    9450,
  )

  // 2. Spline Area Chart (00:00 .. 06:00, series1 & series2)
  const splineLabels = [
    '00:00',
    '',
    '01:00',
    '',
    '02:00',
    '',
    '03:00',
    '',
    '04:00',
    '',
    '05:00',
    '',
    '06:00',
    '',
  ]
  const splineS1 = jitterSeries(
    [31, 34, 40, 38, 29, 34, 50, 46, 42, 68, 108, 102, 99, 100],
    21,
    0.08,
    10,
    112,
  )
  const splineS2 = jitterSeries(
    [11, 23, 32, 42, 45, 34, 32, 33, 34, 38, 52, 46, 41, 40],
    22,
    0.08,
    8,
    65,
  )

  // 3. Datetime X-Axis Area Chart (Mar '12 .. Feb '13)
  const dtLabels = Array.from({ length: 72 }, (_, i) => {
    const map: Record<number, string> = {
      2: "Mar '12",
      18: "May '12",
      32: "Jul '12",
      39: "Aug '12",
      51: "Oct '12",
      58: "Nov '12",
      65: '2013',
      69: "Feb '13",
    }
    return map[i] ?? ''
  })
  const baseDtPrices = [
    32.8, 33.6, 32.1, 33.9, 34.4, 33.4, 34.2, 34.6, 33.2, 33.8, 32.4, 31.8, 32.6, 31.9, 32.5, 31.4,
    32.2, 31.8, 29.8, 30.6, 31.4, 31.2, 32.0, 31.6, 30.4, 30.9, 31.5, 30.3, 30.6, 31.8, 32.4, 33.2,
    32.8, 33.6, 32.1, 31.6, 32.2, 31.4, 32.8, 32.5, 33.2, 32.7, 32.1, 31.9, 32.6, 33.4, 32.8, 31.4,
    31.9, 32.5, 33.1, 32.4, 32.8, 33.5, 32.9, 32.6, 33.8, 32.4, 34.2, 35.6, 36.2, 37.9, 37.2, 37.5,
    36.8, 38.4, 37.9, 38.2, 38.8, 38.5, 38.1, 39.2,
  ]
  const dtValues = jitterSeries(baseDtPrices, 31, 0.025, 29.2, 39.8)

  // 4. Negative Values Area Chart (north vs south)
  const negLabels = Array.from({ length: 16 }, (_, i) => `P${i + 1}`)
  const northValues = jitterSeries(
    [295, 298, 300, 315, 325, 310, 302, 296, 298, 325, 340, 315, 338, 355, 320, 362],
    41,
    0.05,
    240,
    420,
  )
  const southValues = jitterSeries(
    [135, 65, 25, 52, 8, -75, -125, -182, -142, -105, -82, -62, -92, -158, -185, -208],
    42,
    0.1,
    -230,
    180,
  )

  // 5. Github Style Area Chart (commits burst)
  const ghLabels = Array.from({ length: 24 }, (_, i) => `W${i + 1}`)
  const ghCommits = jitterSeries(
    [0, 0, 1, 0, 0, 8, 1, 0, 31, 14, 2, 0, 0, 0, 0, 0, 0, 0, 0, 7, 1, 4, 1, 3],
    51,
    0.15,
    0,
    36,
  )

  // 6. Stacked Area Chart (South, North, Central)
  const stackLabels = [
    '11 Feb',
    '',
    '13 Feb',
    '',
    '15 Feb',
    '',
    '17 Feb',
    '',
    '19 Feb',
    '',
    '21 Feb',
    '',
    '23 Feb',
    '',
    '25 Feb',
    '',
    '27 Feb',
    '',
    "Mar '17",
    '',
  ]
  const stackSouth = jitterSeries(
    [52, 39, 34, 31, 28, 12, 37, 15, 58, 25, 18, 50, 25, 12, 49, 32, 41, 42, 24, 60],
    61,
    0.1,
    8,
    62,
  )
  const stackNorth = jitterSeries(
    [12, 14, 17, 19, 14, 17, 11, 12, 17, 12, 15, 16, 16, 15, 15, 19, 20, 19, 16, 18],
    62,
    0.1,
    6,
    24,
  )
  const stackCentral = jitterSeries(
    [12, 14, 16, 17, 17, 13, 10, 13, 15, 11, 15, 10, 13, 12, 11, 16, 13, 13, 14, 12],
    63,
    0.1,
    6,
    22,
  )

  // 7. Irregular Timeseries Chart (PRODUCT A, PRODUCT B, PRODUCT C)
  const irrLabels = [
    '01 Jan 2014',
    '',
    '03 Jan 2014',
    '',
    '05 Jan 2014',
    '',
    '08 Jan 2014',
    '',
    '10 Jan 2014',
    '',
    '12 Jan 2014',
    '',
    '15 Jan 2014',
    '',
    '17 Jan 2014',
    '',
    '20 Jan 2014',
  ]
  const prodA = jitterSeries(
    [null, null, 50, 62, 40, 56, 62, 60, 60, 82, 102, 84, 54, 64, null, null, null],
    71,
    0.08,
    25,
    115,
  )
  const prodB = jitterSeries(
    [null, null, null, 148, 156, 168, 158, 162, 158, 152, 138, 142, 158, 172, 188, 208, 204],
    72,
    0.05,
    120,
    218,
  )
  const prodC = jitterSeries(
    [null, null, null, null, null, null, 18, 6, 32, 8, 34, 8, 10, 12, 14, 12, 10],
    73,
    0.12,
    2,
    45,
  )

  // 8. Area Chart With Null Values Chart (Network Monitoring with hatched fill & gaps)
  const nullLabels = [
    '23 Dec',
    '',
    '25 Dec',
    '',
    '27 Dec',
    '',
    '29 Dec',
    '',
    '31 Dec',
    '',
    '02 Jan',
    '',
    '04 Jan',
    '',
    '06 Jan',
    '',
    '08 Jan',
    '',
    '10 Jan',
    '',
    '12 Jan',
    '',
  ]
  const netBytes = jitterSeries(
    [
      43,
      31,
      37,
      null,
      32,
      54,
      50,
      67,
      22,
      33,
      null,
      null,
      11,
      4,
      15,
      null,
      9,
      33,
      null,
      null,
      12,
      null,
    ],
    81,
    0.1,
    2,
    69,
  )

  const areaCharts: AreaChartItem[] = [
    {
      id: 'basic-area',
      title: 'Basic Area Chart',
      subtitle: 'Fundamental stock price progression with smooth gradient fill',
      badge: 'Stocks · 24 pts',
      exportName: 'basic-area-chart',
      kind: 'basic',
      data: {
        labels: basicLabels,
        datasets: [
          {
            label: 'Price Movements',
            data: basicValues,
            borderColor: '#4f7df3',
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension,
            fill: fillEnabled ? 'start' : false,
            backgroundColor: (ctx: ScriptableContext<'line'>) =>
              makeVerticalGradient(
                ctx,
                'rgba(79, 125, 243, 0.28)',
                'rgba(79, 125, 243, 0.02)',
                'rgba(79, 125, 243, 0.14)',
              ),
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          title: {
            display: true,
            text: 'Fundamental Analysis of Stocks',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 2 },
          },
          subtitle: {
            display: true,
            text: 'Price Movements',
            align: 'start',
            color: tickColor.value,
            font: { size: 10 },
            padding: { bottom: 8 },
          },
          legend: { display: false },
          tooltip: {
            backgroundColor: isDark.value ? '#18181b' : '#09090b',
            titleColor: '#fafafa',
            bodyColor: '#d4d4d8',
            padding: 10,
            cornerRadius: 8,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: {
              color: tickColor.value,
              autoSkip: false,
              maxRotation: 0,
              font: { size: 10 },
            },
          },
          y: {
            position: 'right',
            min: 8000,
            max: 9400,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 200,
              font: { size: 10 },
              callback: (v) => Number(v).toFixed(2),
            },
          },
        },
      },
    },
    {
      id: 'spline-area',
      title: 'Spline Area Chart',
      subtitle: 'Overlapping curved series comparing hourly momentum across two tracks',
      badge: '2 Series · Spline',
      exportName: 'spline-area-chart',
      kind: 'spline',
      data: {
        labels: splineLabels,
        datasets: [
          {
            label: 'series1',
            data: splineS1,
            borderColor: '#4f7df3',
            borderWidth: 2.2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension: curveStyle.value === 'smooth' ? 0.45 : 0,
            fill: fillEnabled ? 'origin' : false,
            backgroundColor: (ctx: ScriptableContext<'line'>) =>
              makeVerticalGradient(
                ctx,
                'rgba(79, 125, 243, 0.34)',
                'rgba(79, 125, 243, 0.04)',
                'rgba(79, 125, 243, 0.18)',
              ),
          },
          {
            label: 'series2',
            data: splineS2,
            borderColor: isDark.value ? '#e4e4e7' : '#27272a',
            borderWidth: 2.2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension: curveStyle.value === 'smooth' ? 0.45 : 0,
            fill: fillEnabled ? 'origin' : false,
            backgroundColor: (ctx: ScriptableContext<'line'>) =>
              makeVerticalGradient(
                ctx,
                isDark.value ? 'rgba(228, 228, 231, 0.25)' : 'rgba(63, 63, 70, 0.32)',
                isDark.value ? 'rgba(228, 228, 231, 0.02)' : 'rgba(63, 63, 70, 0.04)',
                'rgba(63, 63, 70, 0.16)',
              ),
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: {
              color: tickColor.value,
              boxWidth: 12,
              boxHeight: 3,
              padding: 16,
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
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: {
              color: tickColor.value,
              autoSkip: false,
              maxRotation: 0,
              font: { size: 10 },
            },
          },
          y: {
            min: 10,
            max: 110,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 10,
              font: { size: 10 },
            },
          },
        },
      },
    },
    {
      id: 'datetime-area',
      title: 'Datetime X-Axis Area Chart',
      subtitle: 'Multi-month time series annotated with Rally and Support markers',
      badge: 'Annotated · Timeseries',
      exportName: 'datetime-xaxis-area-chart',
      kind: 'datetime',
      data: {
        labels: dtLabels,
        datasets: [
          {
            label: 'Price',
            data: dtValues,
            borderColor: '#4f7df3',
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension: curveStyle.value === 'smooth' ? 0.15 : 0,
            fill: fillEnabled ? 'start' : false,
            backgroundColor: (ctx: ScriptableContext<'line'>) =>
              makeVerticalGradient(
                ctx,
                'rgba(79, 125, 243, 0.3)',
                'rgba(79, 125, 243, 0.03)',
                'rgba(79, 125, 243, 0.15)',
              ),
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: isDark.value ? '#18181b' : '#09090b',
            titleColor: '#fafafa',
            bodyColor: '#d4d4d8',
            padding: 10,
            cornerRadius: 8,
          },
          areaAnnotations: {
            rallyIndex: 57,
            rallyLabel: 'Rally',
            supportValue: 30.2,
            supportLabel: 'Support',
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: {
              color: tickColor.value,
              autoSkip: false,
              maxRotation: 0,
              font: { size: 10 },
            },
          },
          y: {
            min: 29,
            max: 40,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 1,
              font: { size: 10 },
              callback: (v) => Number(v).toFixed(2),
            },
          },
        },
      },
      plugins: [areaAnnotationsPlugin],
    },
    {
      id: 'negative-values-area',
      title: 'Negative Values Area Chart',
      subtitle: 'Diverging positive and negative regional series around zero baseline',
      badge: 'North vs South',
      exportName: 'negative-values-area-chart',
      kind: 'negative',
      data: {
        labels: negLabels,
        datasets: [
          {
            label: 'north',
            data: northValues,
            borderColor: '#4f7df3',
            borderWidth: 2.2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension,
            fill: fillEnabled ? 'origin' : false,
            backgroundColor: (ctx: ScriptableContext<'line'>) =>
              makeVerticalGradient(
                ctx,
                'rgba(79, 125, 243, 0.32)',
                'rgba(79, 125, 243, 0.04)',
                'rgba(79, 125, 243, 0.16)',
              ),
          },
          {
            label: 'south',
            data: southValues,
            borderColor: '#eab308',
            borderWidth: 2.2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension,
            fill: fillEnabled ? 'origin' : false,
            backgroundColor: (ctx: ScriptableContext<'line'>) =>
              makeVerticalGradient(
                ctx,
                'rgba(234, 179, 8, 0.25)',
                'rgba(234, 179, 8, 0.04)',
                'rgba(234, 179, 8, 0.14)',
              ),
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          title: {
            display: true,
            text: 'Area with Negative Values',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 8 },
          },
          legend: {
            display: true,
            position: 'bottom',
            labels: {
              color: tickColor.value,
              boxWidth: 12,
              boxHeight: 3,
              padding: 16,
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
          x: {
            display: false,
          },
          y: {
            min: -250,
            max: 600,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 200,
              font: { size: 10 },
            },
          },
        },
      },
    },
    {
      id: 'github-style-area',
      title: 'Github Style Area Chart',
      subtitle: 'Commit activity sparkline paired with contributor summary and range brush',
      badge: '95 Commits · Brush',
      exportName: 'github-style-area-chart',
      kind: 'github',
      data: {
        labels: [
          "Feb '14",
          '',
          "Apr '14",
          '',
          "Jun '14",
          '',
          "Aug '14",
          '',
          "Oct '14",
          '',
          "Dec '14",
          '',
          "Feb '15",
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
        ],
        datasets: [
          {
            label: 'Commits',
            data: ghCommits,
            borderColor: '#4f7df3',
            borderWidth: 1.5,
            pointRadius: 0,
            pointHoverRadius: 3,
            tension: 0.15,
            fill: fillEnabled ? 'origin' : false,
            backgroundColor: 'rgba(79, 125, 243, 0.85)',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: isDark.value ? '#18181b' : '#09090b',
            titleColor: '#fafafa',
            bodyColor: '#d4d4d8',
            padding: 8,
            cornerRadius: 6,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: {
              color: tickColor.value,
              autoSkip: false,
              maxRotation: 0,
              font: { size: 9 },
            },
          },
          y: {
            min: 0,
            max: 35,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 35,
              font: { size: 9 },
            },
          },
        },
      },
    },
    {
      id: 'stacked-area',
      title: 'Stacked Area Chart',
      subtitle: 'Cumulative regional area layers across South, North, and Central',
      badge: '3 Regions · Stacked',
      exportName: 'stacked-area-chart',
      kind: 'stacked',
      data: {
        labels: stackLabels,
        datasets: [
          {
            label: 'South',
            data: stackSouth,
            borderColor: '#475569',
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension,
            fill: fillEnabled ? 'origin' : false,
            backgroundColor: fillEnabled ? 'rgba(71, 85, 105, 0.58)' : 'transparent',
          },
          {
            label: 'North',
            data: stackNorth,
            borderColor: '#4f7df3',
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension,
            fill: fillEnabled ? '-1' : false,
            backgroundColor: fillEnabled ? 'rgba(79, 125, 243, 0.35)' : 'transparent',
          },
          {
            label: 'Central',
            data: stackCentral,
            borderColor: '#10b981',
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension,
            fill: fillEnabled ? '-1' : false,
            backgroundColor: fillEnabled ? 'rgba(16, 185, 129, 0.35)' : 'transparent',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            display: true,
            position: 'top',
            align: 'start',
            labels: {
              color: tickColor.value,
              boxWidth: 12,
              boxHeight: 3,
              padding: 14,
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
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: {
              color: tickColor.value,
              autoSkip: false,
              maxRotation: 0,
              font: { size: 10 },
            },
          },
          y: {
            stacked: true,
            min: 0,
            max: 100,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 10,
              font: { size: 10 },
            },
          },
        },
      },
    },
    {
      id: 'irregular-timeseries',
      title: 'Irregular Timeseries Chart',
      subtitle: 'Unevenly spaced date intervals across three independent product curves',
      badge: '3 Products · Irregular',
      exportName: 'irregular-timeseries-chart',
      kind: 'irregular',
      data: {
        labels: irrLabels,
        datasets: [
          {
            label: 'PRODUCT A',
            data: prodA,
            borderColor: '#3f3f46',
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension,
            spanGaps: false,
            fill: fillEnabled ? 'origin' : false,
            backgroundColor: (ctx: ScriptableContext<'line'>) =>
              makeVerticalGradient(
                ctx,
                'rgba(63, 63, 70, 0.28)',
                'rgba(63, 63, 70, 0.02)',
                'rgba(63, 63, 70, 0.14)',
              ),
          },
          {
            label: 'PRODUCT B',
            data: prodB,
            borderColor: '#4f7df3',
            borderWidth: 2.2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension,
            spanGaps: false,
            fill: fillEnabled ? 'origin' : false,
            backgroundColor: (ctx: ScriptableContext<'line'>) =>
              makeVerticalGradient(
                ctx,
                'rgba(79, 125, 243, 0.24)',
                'rgba(79, 125, 243, 0.02)',
                'rgba(79, 125, 243, 0.12)',
              ),
          },
          {
            label: 'PRODUCT C',
            data: prodC,
            borderColor: '#f47296',
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension,
            spanGaps: false,
            fill: fillEnabled ? 'origin' : false,
            backgroundColor: (ctx: ScriptableContext<'line'>) =>
              makeVerticalGradient(
                ctx,
                'rgba(244, 114, 150, 0.25)',
                'rgba(244, 114, 150, 0.02)',
                'rgba(244, 114, 150, 0.12)',
              ),
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          title: {
            display: true,
            text: 'Irregular Data in Time Series',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 6 },
          },
          legend: {
            display: true,
            position: 'top',
            align: 'end',
            labels: {
              color: tickColor.value,
              boxWidth: 10,
              boxHeight: 3,
              padding: 12,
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
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: {
              color: tickColor.value,
              autoSkip: false,
              maxRotation: 0,
              font: { size: 9 },
            },
          },
          y: {
            min: 0,
            max: 220,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 20,
              font: { size: 10 },
              callback: (v) => Number(v).toFixed(2),
            },
          },
        },
      },
    },
    {
      id: 'null-values-area',
      title: 'Area Chart With Null Values Chart',
      subtitle: 'Network monitoring series with hatched fill and disconnected null gaps',
      badge: 'Null Gaps · Hatched',
      exportName: 'area-with-null-values',
      kind: 'null-values',
      data: {
        labels: nullLabels,
        datasets: [
          {
            label: 'Bytes Received',
            data: netBytes,
            borderColor: '#4f7df3',
            borderWidth: 2,
            pointRadius: 3,
            pointBackgroundColor: '#4f7df3',
            pointHoverRadius: 5,
            tension: 0,
            spanGaps: false,
            fill: fillEnabled ? 'origin' : false,
            backgroundColor: fillEnabled ? makeHatchPattern() : 'transparent',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'nearest', intersect: true },
        plugins: {
          title: {
            display: true,
            text: 'Network Monitoring',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 8 },
          },
          legend: { display: false },
          tooltip: {
            backgroundColor: isDark.value ? '#18181b' : '#09090b',
            titleColor: '#fafafa',
            bodyColor: '#d4d4d8',
            padding: 10,
            cornerRadius: 8,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: {
              color: tickColor.value,
              autoSkip: false,
              maxRotation: 0,
              font: { size: 10 },
            },
          },
          y: {
            min: 0,
            max: 70,
            title: {
              display: true,
              text: 'Bytes Received',
              color: tickColor.value,
              font: { size: 10, weight: 600 },
            },
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 10,
              font: { size: 10 },
            },
          },
        },
      },
    },
  ]

  return areaCharts
})

const ghBrushData = computed<ChartData<'line'>>(() => {
  const bursts = jitterSeries(
    [3, 2, 18, 4, 2, 1, 14, 3, 28, 12, 5, 2, 1, 22, 6, 3, 1, 2, 1, 12, 3, 2, 1, 2],
    59,
    0.15,
    0,
    40,
  )
  return {
    labels: [
      '',
      '',
      '2013',
      '',
      '',
      '',
      '2014',
      '',
      '',
      '',
      '2015',
      '',
      '',
      '',
      '2016',
      '',
      '',
      '',
      '2017',
      '',
      '',
      '',
      '2018',
      '',
    ],
    datasets: [
      {
        label: 'Activity',
        data: bursts,
        borderColor: '#8b5cf6',
        borderWidth: 1.3,
        pointRadius: 0,
        tension: 0.1,
        fill: 'origin',
        backgroundColor: 'rgba(139, 92, 246, 0.75)',
      },
    ],
  }
})

const ghBrushOptions = computed<ChartOptions<'line'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { enabled: false },
  },
  scales: {
    x: {
      grid: { display: false },
      border: { display: true, color: gridColor.value },
      ticks: {
        color: tickColor.value,
        autoSkip: false,
        maxRotation: 0,
        font: { size: 9 },
      },
    },
    y: {
      min: 0,
      max: 40,
      grid: { display: false },
      border: { display: false },
      ticks: {
        color: tickColor.value,
        stepSize: 20,
        font: { size: 9 },
      },
    },
  },
}))
</script>

<template>
  <div class="space-y-6">
    <!-- Controls & Quick Stats Bar -->
    <div
      class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-(--border-default) bg-(--bg-surface) px-5 py-3.5"
    >
      <div class="flex flex-wrap items-center gap-2">
        <UBadge color="primary" variant="soft" size="sm">8 Area Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Stacked, Spline & Diverging</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Timeseries & Null Gaps</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="style in ['smooth', 'linear'] as const"
            :key="style"
            size="xs"
            :variant="curveStyle === style ? 'soft' : 'ghost'"
            :color="curveStyle === style ? 'primary' : 'neutral'"
            @click="curveStyle = style"
          >
            {{ style.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="fillArea ? 'soft' : 'outline'"
          :color="fillArea ? 'primary' : 'neutral'"
          icon="i-lucide-layers"
          @click="fillArea = !fillArea"
        >
          Fill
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
          <!-- GitHub Style Area Chart with contributor summary + brush selector -->
          <div
            v-if="card.kind === 'github'"
            class="flex h-80 w-full min-w-0 flex-col justify-between gap-2"
          >
            <div class="relative h-28 w-full overflow-hidden">
              <Line
                :key="`${card.id}-${showGrid}-${fillArea}-${curveStyle}-${seedOffset}-${isDark}`"
                :data="card.data"
                :options="card.options"
              />
            </div>

            <div class="flex items-center gap-2.5 px-1">
              <div
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
              >
                C
              </div>
              <div class="leading-tight">
                <div class="text-xs font-medium text-(--fg-primary)">coder</div>
                <div class="text-[11px] text-(--fg-muted)">95 commits</div>
              </div>
            </div>

            <div ref="ghBrushEl" class="relative h-28 w-full shrink-0 select-none overflow-hidden">
              <Line
                :key="`gh-brush-${seedOffset}-${isDark}`"
                :data="ghBrushData"
                :options="ghBrushOptions"
              />

              <div
                class="pointer-events-none absolute top-0 bottom-4 border-t border-b border-dashed border-zinc-400/80 bg-zinc-500/15 dark:bg-zinc-400/15"
                :style="{
                  left: `${(ghStartIdx / 23) * 100}%`,
                  width: `${((ghEndIdx - ghStartIdx) / 23) * 100}%`,
                }"
              />

              <button
                type="button"
                aria-label="Adjust start year"
                class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-xs border border-zinc-400 bg-white px-0.5 py-1.5 text-[9px] leading-none text-zinc-600 shadow-xs dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                :style="{ left: `${(ghStartIdx / 23) * 100}%` }"
                @mousedown="startGhDrag('start', $event)"
              >
                ⋮
              </button>

              <button
                type="button"
                aria-label="Adjust end year"
                class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-xs border border-zinc-400 bg-white px-0.5 py-1.5 text-[9px] leading-none text-zinc-600 shadow-xs dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                :style="{ left: `${(ghEndIdx / 23) * 100}%` }"
                @mousedown="startGhDrag('end', $event)"
              >
                ⋮
              </button>
            </div>
          </div>

          <!-- Standard Area Chart Cards -->
          <div v-else class="relative h-80 w-full min-w-0 overflow-hidden">
            <Line
              :key="`${card.id}-${showGrid}-${fillArea}-${curveStyle}-${seedOffset}-${isDark}`"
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
