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

interface LineCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  kind:
    | 'basic'
    | 'labels'
    | 'zoomable'
    | 'syncing'
    | 'brush'
    | 'stepline'
    | 'gradient'
    | 'missing'
    | 'realtime'
    | 'dashed'
    | 'annotations'
  data: ChartData<'line'>
  options: ChartOptions<'line'>
  plugins?: Plugin<'line'>[]
}

export interface PointBadgeItemConfig {
  datasetIndex: number
  bg: string
  fg: string
}

export interface PointBadgesConfig {
  items: PointBadgeItemConfig[]
}

export interface LineAnnotationsConfig {
  vLineIdx?: number
  xBandStartIdx?: number
  xBandEndIdx?: number
  yBandMin?: number
  yBandMax?: number
  pointIdx?: number
  pointVal?: number
  supportValue?: number
}

declare module 'chart.js' {
  interface PluginOptionsByType<TType extends import('chart.js').ChartType> {
    pointBadges?: TType extends 'line' ? PointBadgesConfig : never
    lineAnnotations?: TType extends 'line' ? LineAnnotationsConfig : never
  }
}

export type LineChartKind =
  | 'basic'
  | 'labels'
  | 'zoomable'
  | 'syncing'
  | 'brush'
  | 'stepline'
  | 'gradient'
  | 'missing'
  | 'realtime'
  | 'dashed'
  | 'annotations'

export interface LineChartItem {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  kind: LineChartKind
  data: ChartData<'line'>
  options: ChartOptions<'line'>
  plugins?: ChartConfiguration<'line'>['plugins']
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const gridColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'))
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const showGrid = ref(true)
const showPoints = ref(true)
const lineWeight = ref<'thin' | 'md' | 'bold'>('md')
const seedOffset = ref(0)

// Realtime Chart live-updating toggle & tick
const liveStreaming = ref(false)
const liveTick = ref(0)
let liveTimer: ReturnType<typeof setInterval> | null = null

// Brush Chart range selection state (0..23)
const brushStart = ref(12)
const brushEnd = ref(23)
const brushDragging = ref<'start' | 'end' | null>(null)
const brushTrackEl = ref<HTMLElement | null>(null)

const strokeWidth = computed(() => {
  if (lineWeight.value === 'thin') return 1.6
  if (lineWeight.value === 'bold') return 3
  return 2.2
})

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
    return Number(next.toFixed(1))
  })
}

function makeVerticalGradient(
  ctx: ScriptableContext<'line'>,
  topColor: string,
  bottomColor: string,
  fallback: string,
): CanvasGradient | string {
  const { chart } = ctx
  const { ctx: c, chartArea } = chart
  if (!chartArea || chartArea.bottom <= chartArea.top) return fallback
  const grad = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
  grad.addColorStop(0, topColor)
  grad.addColorStop(1, bottomColor)
  return grad
}

type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly (infer U)[]
    ? readonly DeepPartial<U>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T

interface PointBadgeItem {
  datasetIndex: number
  bg: string
  fg?: string
}

interface PointBadgesOptions {
  items: PointBadgeItem[]
}

interface LineAnnotationsOptions {
  yBandMin?: number
  yBandMax?: number
  xBandStartIdx?: number
  xBandEndIdx?: number
  vLineIdx?: number
  supportValue?: number
  pointIdx?: number
  pointVal?: number
}

// Draws value pills above points (for "Line with Data Labels Chart")
const pointBadgesPlugin: Plugin<'line'> = {
  id: 'pointBadgesPlugin',
  afterDatasetsDraw(chart) {
    const cfg: DeepPartial<PointBadgesOptions> | undefined = chart.options.plugins?.pointBadges
    if (!cfg?.items?.length) return

    const { ctx } = chart
    ctx.save()

    cfg.items.forEach((item) => {
      if (item?.datasetIndex == null || !item.bg) return
      const bg: string = item.bg
      const meta = chart.getDatasetMeta(item.datasetIndex)
      const ds = chart.data.datasets[item.datasetIndex]
      if (!meta || meta.hidden || !ds) return

      meta.data.forEach((element, idx: number) => {
        const pt = element as PointElement
        if (!('x' in pt) || !('y' in pt)) return

        const val = ds.data[idx]
        if (val == null) return
        const text = `${String(val)}`
        ctx.font = '700 9.5px sans-serif'
        const w = Math.max(18, ctx.measureText(text).width + 8)
        const h = 15
        const x = pt.x
        const y = pt.y - 13

        ctx.fillStyle = bg
        ctx.beginPath()
        ctx.roundRect(x - w / 2, y - h / 2, w, h, 2.5)
        ctx.fill()

        ctx.fillStyle = item.fg ?? '#ffffff'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(text, x, y + 0.5)
      })
    })

    ctx.restore()
  },
}

// Draws vertical markers, X-axis band, Y-axis band, point highlight & Support label
const lineAnnotationsPlugin: Plugin<'line'> = {
  id: 'lineAnnotationsPlugin',
  afterDatasetsDraw(chart) {
    const cfg: DeepPartial<LineAnnotationsOptions> | undefined =
      chart.options.plugins?.lineAnnotations
    if (!cfg) return

    const { ctx, chartArea, scales } = chart
    const xScale = scales.x
    const yScale = scales.y
    if (!xScale || !yScale || !chartArea) return

    ctx.save()

    // Horizontal Y-axis band (8600..9000)
    if (cfg.yBandMin != null && cfg.yBandMax != null) {
      const yTop = yScale.getPixelForValue(cfg.yBandMax)
      const yBot = yScale.getPixelForValue(cfg.yBandMin)
      ctx.fillStyle = 'rgba(235, 178, 128, 0.25)'
      ctx.fillRect(chartArea.left, yTop, chartArea.right - chartArea.left, yBot - yTop)

      ctx.fillStyle = '#d97706'
      ctx.beginPath()
      ctx.roundRect(chartArea.right - 56, yTop - 7, 54, 14, 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.font = '600 8.5px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('Y-axis range', chartArea.right - 29, yTop)
    }

    // Vertical X-axis shaded band
    if (cfg.xBandStartIdx != null && cfg.xBandEndIdx != null) {
      const x1 = xScale.getPixelForValue(cfg.xBandStartIdx)
      const x2 = xScale.getPixelForValue(cfg.xBandEndIdx)
      ctx.fillStyle = 'rgba(16, 185, 129, 0.14)'
      ctx.fillRect(x1, chartArea.top, x2 - x1, chartArea.bottom - chartArea.top)

      const midX = (x1 + x2) / 2
      ctx.fillStyle = '#059669'
      ctx.beginPath()
      ctx.roundRect(midX - 7, chartArea.top + 6, 14, 38, 2)
      ctx.fill()

      ctx.save()
      ctx.translate(midX, chartArea.top + 25)
      ctx.rotate(-Math.PI / 2)
      ctx.fillStyle = '#ffffff'
      ctx.font = '700 8px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('X-axis range', 0, 0)
      ctx.restore()
    }

    // Vertical purple annotation line ("Area Test")
    if (cfg.vLineIdx != null) {
      const vx = xScale.getPixelForValue(cfg.vLineIdx)
      ctx.strokeStyle = '#9333ea'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(vx, chartArea.top)
      ctx.lineTo(vx, chartArea.bottom)
      ctx.stroke()

      ctx.fillStyle = '#9333ea'
      ctx.beginPath()
      ctx.roundRect(vx - 7, chartArea.top + 6, 14, 32, 2)
      ctx.fill()

      ctx.save()
      ctx.translate(vx, chartArea.top + 22)
      ctx.rotate(-Math.PI / 2)
      ctx.fillStyle = '#ffffff'
      ctx.font = '700 8px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('Area Test', 0, 0)
      ctx.restore()
    }

    // Horizontal green Support threshold
    if (cfg.supportValue != null) {
      const sy = yScale.getPixelForValue(cfg.supportValue)
      ctx.strokeStyle = '#10b981'
      ctx.lineWidth = 1.1
      ctx.beginPath()
      ctx.moveTo(chartArea.left, sy)
      ctx.lineTo(chartArea.right, sy)
      ctx.stroke()

      ctx.fillStyle = '#10b981'
      ctx.beginPath()
      ctx.roundRect(chartArea.right - 44, sy - 14, 42, 13, 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.font = '600 8.5px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('Support', chartArea.right - 23, sy - 7.5)
    }

    // Highlighted point callout ("Point Annotation")
    if (cfg.pointIdx != null && cfg.pointVal != null) {
      const px = xScale.getPixelForValue(cfg.pointIdx)
      const py = yScale.getPixelForValue(cfg.pointVal)

      ctx.fillStyle = '#ef4444'
      ctx.beginPath()
      ctx.roundRect(px - 34, py - 24, 68, 14, 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.font = '600 8.5px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('Point Annotation', px, py - 17)

      ctx.fillStyle = '#ffffff'
      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(px, py, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }

    ctx.restore()
  },
}

function toggleRealtimeStream() {
  liveStreaming.value = !liveStreaming.value
  if (liveStreaming.value) {
    liveTimer = setInterval(() => {
      liveTick.value++
    }, 1000)
  } else if (liveTimer) {
    clearInterval(liveTimer)
    liveTimer = null
  }
}

function startBrushDrag(handle: 'start' | 'end', event: MouseEvent) {
  event.preventDefault()
  brushDragging.value = handle
  window.addEventListener('mousemove', onBrushDrag)
  window.addEventListener('mouseup', stopBrushDrag)
}

function onBrushDrag(event: MouseEvent) {
  if (!brushDragging.value || !brushTrackEl.value) return
  const rect = brushTrackEl.value.getBoundingClientRect()
  const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width)))
  const idx = Math.round(ratio * 23)
  if (brushDragging.value === 'start') {
    brushStart.value = Math.min(idx, brushEnd.value - 2)
  } else {
    brushEnd.value = Math.max(idx, brushStart.value + 2)
  }
}

function stopBrushDrag() {
  brushDragging.value = null
  window.removeEventListener('mousemove', onBrushDrag)
  window.removeEventListener('mouseup', stopBrushDrag)
}

onBeforeUnmount(() => {
  if (liveTimer) clearInterval(liveTimer)
  stopBrushDrag()
})

const chartCards = computed<LineCardConfig[]>(() => {
  const bw = strokeWidth.value
  const ptRadius = showPoints.value ? 2.5 : 0
  const baseTooltip = {
    backgroundColor: isDark.value ? '#18181b' : '#09090b',
    titleColor: '#fafafa',
    bodyColor: '#d4d4d8',
    padding: 10,
    cornerRadius: 8,
  }

  // 1. Basic Line Chart (Product Trends by Month, Jan..Sep)
  const basicMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep']
  const basicVals = jitterSeries([10, 41, 35, 51, 49, 62, 69, 91, 140], 11, 0.08, 0, 148)

  // 2. Line with Data Labels Chart (Average High & Low Temperature, Jan..Jul)
  const tempMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']
  const highVals = jitterSeries([28, 29, 33, 36, 32, 32, 33], 21, 0.06, 20, 40)
  const lowVals = jitterSeries([12, 11, 14, 17, 19, 13, 13], 22, 0.08, 5, 24)

  // 3. Zoomable Timeseries Chart (Stock Price Movement)
  const zoomLabels = Array.from({ length: 64 }, (_, i) => {
    const map: Record<number, string> = {
      0: "Jan '18",
      9: '08 Jan',
      18: '16 Jan',
      27: '24 Jan',
      36: "Feb '18",
      45: '08 Feb',
      54: '16 Feb',
      62: '24 Feb',
    }
    return map[i] ?? ''
  })
  const rawZoom = [
    120, 155, 162, 198, 210, 185, 240, 225, 212, 232, 250, 236, 258, 276, 265, 290, 272, 248, 238,
    222, 218, 196, 172, 155, 152, 164, 165, 164, 178, 192, 188, 202, 218, 226, 204, 182, 195, 208,
    224, 248, 268, 252, 222, 194, 212, 228, 242, 255, 248, 268, 282, 296, 304, 318, 326, 338, 352,
    342, 324, 308, 296, 282, 264, 252,
  ]
  const zoomVals = jitterSeries(rawZoom, 31, 0.05, 80, 380)

  // 4. Syncing Chart (3 stacked mini series)
  const sync1Labels = [
    '11 Jan',
    '',
    '13 Jan',
    '',
    '15 Jan',
    '',
    '17 Jan',
    '',
    '19 Jan',
    '',
    '21 Jan',
    '',
    '23 Jan',
    '',
    '25 Jan',
    '',
    '27 Jan',
    '',
    '29 Jan',
    '',
  ]
  const sync1Vals = jitterSeries(
    [34, 22, 20, 18, 44, 16, 22, 17, 30, 56, 28, 52, 46, 24, 50, 30, 42, 12, 38, 20],
    41,
    0.1,
    5,
    95,
  )

  const sync2Labels = [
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
    '29 Feb',
    '',
  ]
  const sync2Vals = jitterSeries(
    [18, 29, 17, 23, 21, 22, 19, 27, 30, 30, 29, 13, 14, 29, 21, 14, 29, 18, 10, 24],
    42,
    0.1,
    6,
    32,
  )

  const sync3Labels = [
    '11 Mar',
    '',
    '13 Mar',
    '',
    '15 Mar',
    '',
    '17 Mar',
    '',
    '19 Mar',
    '',
    '21 Mar',
    '',
    '23 Mar',
    '',
    '25 Mar',
    '',
    '27 Mar',
    '',
    '29 Mar',
    '',
  ]
  const sync3Vals = jitterSeries(
    [38, 24, 24, 42, 52, 54, 35, 11, 55, 32, 21, 44, 11, 17, 41, 57, 21, 21, 51, 38],
    43,
    0.1,
    5,
    95,
  )

  // 5. Brush Chart (Top red series + bottom violet brush series)
  const brushTopLabels = Array.from({ length: 24 }, (_, i) => {
    const m: Record<number, string> = {
      3: '24 Jun',
      7: "Jul '17",
      11: '09 Jul',
      15: '19 Jul',
      18: '24 Jul',
      21: "Aug '17",
    }
    return m[i] ?? ''
  })
  const brushTopVals = jitterSeries(
    [
      72, 81, 48, 76, 52, 82, 42, 74, 46, 78, 49, 75, 44, 79, 43, 66, 38, 78, 42, 72, 41, 75, 45,
      76,
    ],
    51,
    0.08,
    30,
    85,
  )
  const brushBottomLabels = Array.from({ length: 24 }, (_, i) => {
    const m: Record<number, string> = {
      3: "Mar '17",
      7: "Apr '17",
      11: "May '17",
      15: "Jun '17",
      19: "Jul '17",
      22: "Aug '17",
    }
    return m[i] ?? ''
  })
  const brushBottomVals = jitterSeries(
    [
      62, 112, 45, 98, 52, 108, 48, 86, 56, 102, 42, 92, 55, 116, 46, 94, 58, 104, 44, 88, 52, 106,
      49, 82,
    ],
    52,
    0.1,
    25,
    125,
  )

  // 6. Stepline Chart (1..12)
  const stepLabels = Array.from({ length: 12 }, (_, i) => `${i + 1}`)
  const stepVals = jitterSeries([34, 44, 35, 41, 60, 33, 60, 35, 55, 38, 64, 55], 61, 0.08, 30, 65)

  // 7. Gradient Chart (Forecast, 10 Jan .. 20 Apr, solid then dotted forecast)
  const gradLabels = Array.from({ length: 24 }, (_, i) => {
    const m: Record<number, string> = {
      0: '10 Jan',
      4: '02 Mar',
      8: '23 Apr',
      11: '13 Jun',
      14: '04 Aug',
      17: '25 Sep',
      19: '15 Nov',
      21: '06 Jan',
      22: '27 Feb',
      23: '20 Apr',
    }
    return m[i] ?? ''
  })
  const gradSolid = jitterSeries(
    [
      4.5,
      3.2,
      3.8,
      9.8,
      9.5,
      17.5,
      29.2,
      20.5,
      19.2,
      22.1,
      14.5,
      9.2,
      12.1,
      8.8,
      18.2,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
    ],
    71,
    0.08,
    2,
    30,
  )
  const gradForecast = jitterSeries(
    [
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      18.2,
      11.4,
      5.2,
      9.5,
      13.5,
      11.2,
      16.8,
      3.5,
      6.2,
      4.1,
    ],
    72,
    0.1,
    2,
    22,
  )

  // 8. Missing Data/ Null Value Chart (Peter, Johnny, David across 1..16)
  const missLabels = Array.from({ length: 16 }, (_, i) => `${i + 1}`)
  const peterVals = jitterSeries(
    [5, 5, 10, 8, 7, 5, 4, null, null, null, 10, 10, 7, 8, 6, 9],
    81,
    0.08,
    1,
    16,
  )
  const johnnyVals = jitterSeries(
    [10, null, 14, 15, null, 12, null, 13, 15, null, null, null, 14, null, null, null],
    82,
    0.07,
    6,
    16,
  )
  const davidVals = jitterSeries(
    [null, null, null, null, null, 3, 3.5, 4, 2, 3, 4.5, 6, 7, 8.5, 5.5, null],
    83,
    0.09,
    1,
    12,
  )

  // 9. Realtime Chart (Dynamic Updating Chart, 23 Mar .. 31 Mar)
  const rtLabels = [
    '23 Mar',
    '',
    '24 Mar',
    '',
    '25 Mar',
    '',
    '26 Mar',
    '',
    '27 Mar',
    '',
    '28 Mar',
    '',
    '29 Mar',
    '',
    '30 Mar',
    '',
    '31 Mar',
  ]
  const rawRt = [72, 78, 82, 76, 62, 52, 42, 44, 50, 44, 26, 24, 52, 71, 32, 12, 24, 38, 48, 49]
  const rtVals = rawRt.map((v, idx) => {
    const shifted = rawRt[(idx + liveTick.value) % rawRt.length] ?? v
    return jitterSeries([shifted], 91 + idx, 0.06, 8, 96)[0] ?? shifted
  })

  // 10. Dashed Chart (Page Statistics: Session Duration, Page Views, Total Visits)
  const dashLabels = [
    '01 Jan',
    '02 Jan',
    '03 Jan',
    '04 Jan',
    '05 Jan',
    '06 Jan',
    '07 Jan',
    '08 Jan',
    '09 Jan',
    '10 Jan',
    '11 Jan',
    '12 Jan',
  ]
  const sessDur = jitterSeries([45, 52, 38, 24, 34, 28, 26, 20, 19, 8, 9, 12], 101, 0.08, 4, 70)
  const pageViews = jitterSeries([36, 48, 60, 44, 15, 18, 25, 36, 36, 51, 32, 35], 102, 0.08, 8, 80)
  const totalVisits = jitterSeries(
    [89, 57, 73, 96, 69, 38, 65, 47, 84, 58, 45, 49],
    103,
    0.08,
    20,
    100,
  )

  // 11. Live Chart With Annotations Chart (Line with Annotations, 12 Nov .. 07 Dec)
  const annLabels = [
    '12 Nov',
    '',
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
    '29 Nov',
    '',
    '',
    "Dec '17",
    '',
    '',
    '04 Dec',
    '',
    '',
    '07 Dec',
  ]
  const annVals = jitterSeries(
    [
      8107.85, 8128, 8122.9, 8165.5, 8340.7, 8423.7, 8423.5, 8514.3, 8481.85, 8487.7, 8506.9,
      8626.2, 8668.95, 8602.3, 8607.55, 8512.9, 8496.25, 8604, 8844.9, 8998, 9132.6, 9320.4, 9290.1,
      9310.5, 9340.2,
    ],
    111,
    0.015,
    8000,
    9450,
  )

  const lineCharts: LineChartItem[] = [
    {
      id: 'basic-line',
      title: 'Basic Line Chart',
      subtitle: 'Monthly product trend progression with crisp markers',
      badge: '9 Months · Basic',
      exportName: 'basic-line-chart',
      kind: 'basic',
      data: {
        labels: basicMonths,
        datasets: [
          {
            label: 'Desktops',
            data: basicVals,
            borderColor: '#4f7df3',
            backgroundColor: '#4f7df3',
            borderWidth: bw + 0.6,
            pointRadius: ptRadius,
            pointHoverRadius: 4.5,
            tension: 0.05,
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
            text: 'Product Trends by Month',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 10 },
          },
          legend: { display: false },
          tooltip: baseTooltip,
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: { color: tickColor.value, font: { size: 10 } },
          },
          y: {
            min: 0,
            max: 140,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: { color: tickColor.value, stepSize: 20, font: { size: 10 } },
          },
        },
      },
    },
    {
      id: 'line-data-labels',
      title: 'Line with Data Labels Chart',
      subtitle: 'Average high and low temperature curves with value badges',
      badge: 'High vs Low · Labels',
      exportName: 'line-with-data-labels',
      kind: 'labels',
      data: {
        labels: tempMonths,
        datasets: [
          {
            label: 'High - 2022',
            data: highVals,
            borderColor: '#4f7df3',
            backgroundColor: '#4f7df3',
            borderWidth: bw + 0.6,
            pointRadius: ptRadius,
            pointHoverRadius: 4.5,
            tension: 0.35,
          },
          {
            label: 'Low - 2022',
            data: lowVals,
            borderColor: '#1e293b',
            backgroundColor: '#1e293b',
            borderWidth: bw + 0.6,
            pointRadius: ptRadius,
            pointHoverRadius: 4.5,
            tension: 0.35,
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
            text: 'Average High & Low Temperature',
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
              padding: 14,
              font: { size: 10, weight: 500 },
            },
          },
          tooltip: baseTooltip,
          pointBadges: {
            items: [
              { datasetIndex: 0, bg: '#4f7df3', fg: '#ffffff' },
              { datasetIndex: 1, bg: '#1e293b', fg: '#ffffff' },
            ],
          },
        },
        scales: {
          x: {
            title: {
              display: true,
              text: 'Month',
              color: tickColor.value,
              font: { size: 10, weight: 700 },
            },
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: { color: tickColor.value, font: { size: 10 } },
          },
          y: {
            min: 5,
            max: 40,
            title: {
              display: true,
              text: 'Temperature',
              color: tickColor.value,
              font: { size: 10, weight: 700 },
            },
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: { color: tickColor.value, stepSize: 5, font: { size: 10 } },
          },
        },
      },
      plugins: [pointBadgesPlugin],
    },
    {
      id: 'zoomable-timeseries',
      title: 'Zoomable Timeseries Chart',
      subtitle: 'High-density price movement curve with soft gradient underfill',
      badge: '64 Pts · Price',
      exportName: 'zoomable-timeseries-chart',
      kind: 'zoomable',
      data: {
        labels: zoomLabels,
        datasets: [
          {
            label: 'Price',
            data: zoomVals,
            borderColor: '#2563eb',
            borderWidth: bw,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension: 0.15,
            fill: 'start',
            backgroundColor: (ctx: ScriptableContext<'line'>) =>
              makeVerticalGradient(
                ctx,
                'rgba(59, 130, 246, 0.25)',
                'rgba(59, 130, 246, 0.01)',
                'rgba(59, 130, 246, 0.12)',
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
            text: 'Stock Price Movement',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 8 },
          },
          legend: { display: false },
          tooltip: baseTooltip,
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: {
              color: tickColor.value,
              autoSkip: false,
              maxRotation: 0,
              font: { size: 9.5 },
            },
          },
          y: {
            title: {
              display: true,
              text: 'Price',
              color: tickColor.value,
              font: { size: 10, weight: 600 },
            },
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: { color: tickColor.value, font: { size: 9.5 } },
          },
        },
      },
    },
    {
      id: 'syncing-chart',
      title: 'Syncing Chart',
      subtitle: 'Three aligned time-series tracks across Jan, Feb, and Mar windows',
      badge: '3 Linked Tracks',
      exportName: 'syncing-chart',
      kind: 'syncing',
      data: {
        labels: sync1Labels,
        datasets: [
          {
            label: 'Jan',
            data: sync1Vals,
            borderColor: '#4f7df3',
            backgroundColor: '#4f7df3',
            borderWidth: bw,
            pointRadius: ptRadius,
            tension: 0.2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: baseTooltip },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: tickColor.value, autoSkip: false, maxRotation: 0, font: { size: 9 } },
          },
          y: {
            min: 0,
            max: 100,
            grid: { display: showGrid.value, color: gridColor.value },
            ticks: { color: tickColor.value, stepSize: 50, font: { size: 9 } },
          },
        },
      },
    },
    {
      id: 'brush-chart',
      title: 'Brush Chart',
      subtitle: 'Primary metric paired with a draggable range brush window below',
      badge: 'Range Brush',
      exportName: 'brush-chart',
      kind: 'brush',
      data: {
        labels: brushTopLabels,
        datasets: [
          {
            label: 'Series',
            data: brushTopVals,
            borderColor: '#e56b6f',
            backgroundColor: '#e56b6f',
            borderWidth: bw - 0.3,
            pointRadius: 0,
            pointHoverRadius: 3.5,
            tension: 0.1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: baseTooltip },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: { color: tickColor.value, autoSkip: false, maxRotation: 0, font: { size: 9 } },
          },
          y: {
            min: 30,
            max: 90,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: { color: tickColor.value, stepSize: 20, font: { size: 9 } },
          },
        },
      },
    },
    {
      id: 'stepline-chart',
      title: 'Stepline Chart',
      subtitle: 'Discrete horizontal-then-vertical step transitions across twelve intervals',
      badge: '12 Steps · Stepline',
      exportName: 'stepline-chart',
      kind: 'stepline',
      data: {
        labels: stepLabels,
        datasets: [
          {
            label: 'Stepline',
            data: stepVals,
            borderColor: '#4f7df3',
            backgroundColor: '#4f7df3',
            borderWidth: bw + 0.4,
            pointRadius: 0,
            stepped: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: 'Stepline Chart',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 8 },
          },
          legend: { display: false },
          tooltip: baseTooltip,
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: { color: tickColor.value, font: { size: 10 } },
          },
          y: {
            min: 25,
            max: 65,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: { color: tickColor.value, stepSize: 5, font: { size: 9.5 } },
          },
        },
      },
    },
    {
      id: 'gradient-chart',
      title: 'Gradient Chart',
      subtitle: 'Smooth forecast curve transitioning from solid line into dotted projection',
      badge: 'Forecast · Dotted Tail',
      exportName: 'gradient-chart',
      kind: 'gradient',
      data: {
        labels: gradLabels,
        datasets: [
          {
            label: 'Actual',
            data: gradSolid,
            borderColor: '#2563eb',
            borderWidth: bw + 0.5,
            pointRadius: 0,
            spanGaps: false,
            tension: 0.42,
          },
          {
            label: 'Forecast',
            data: gradForecast,
            borderColor: '#3b82f6',
            borderWidth: bw + 0.5,
            borderDash: [2.5, 3.5],
            pointRadius: 0,
            spanGaps: false,
            tension: 0.42,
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
            text: 'Forecast',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 8 },
          },
          legend: { display: false },
          tooltip: baseTooltip,
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: { color: tickColor.value, autoSkip: false, maxRotation: 0, font: { size: 9 } },
          },
          y: {
            min: 0,
            max: 30,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: { color: tickColor.value, stepSize: 5, font: { size: 9.5 } },
          },
        },
      },
    },
    {
      id: 'missing-data-chart',
      title: 'Missing Data/ Null Value Chart',
      subtitle: 'Disconnected segments across Peter, Johnny, and David where null gaps occur',
      badge: '3 Series · Null Gaps',
      exportName: 'missing-data-null-value-chart',
      kind: 'missing',
      data: {
        labels: missLabels,
        datasets: [
          {
            label: 'Peter',
            data: peterVals,
            borderColor: '#4f7df3',
            backgroundColor: '#4f7df3',
            borderWidth: bw,
            pointRadius: ptRadius,
            spanGaps: false,
            tension: 0.2,
          },
          {
            label: 'Johnny',
            data: johnnyVals,
            borderColor: '#9d4e7a',
            backgroundColor: '#9d4e7a',
            borderWidth: bw,
            pointRadius: ptRadius,
            spanGaps: false,
            tension: 0.2,
          },
          {
            label: 'David',
            data: davidVals,
            borderColor: '#2eb885',
            backgroundColor: '#2eb885',
            borderWidth: bw,
            pointRadius: ptRadius,
            spanGaps: false,
            tension: 0.2,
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
            text: 'Missing data (null values)',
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
              padding: 14,
              font: { size: 10.5, weight: 500 },
            },
          },
          tooltip: baseTooltip,
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: { color: tickColor.value, font: { size: 9.5 } },
          },
          y: {
            min: 0,
            max: 16,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: { color: tickColor.value, stepSize: 2, font: { size: 9.5 } },
          },
        },
      },
    },
    {
      id: 'realtime-chart',
      title: 'Realtime Chart',
      subtitle: 'Dynamic updating wave with optional 1s live stream toggle',
      badge: liveStreaming.value ? 'Live · 1s' : 'Realtime · Ready',
      exportName: 'realtime-chart',
      kind: 'realtime',
      data: {
        labels: rtLabels,
        datasets: [
          {
            label: 'Dynamic',
            data: rtVals,
            borderColor: '#6b46b8',
            backgroundColor: '#6b46b8',
            borderWidth: bw + 0.5,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension: 0.4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: liveStreaming.value ? { duration: 350 } : false,
        plugins: {
          title: {
            display: true,
            text: 'Dynamic Updating Chart',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 8 },
          },
          legend: { display: false },
          tooltip: baseTooltip,
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: { color: tickColor.value, autoSkip: false, maxRotation: 0, font: { size: 9 } },
          },
          y: {
            min: 0,
            max: 100,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: { color: tickColor.value, stepSize: 20, font: { size: 9.5 } },
          },
        },
      },
    },
    {
      id: 'dashed-chart',
      title: 'Dashed Chart',
      subtitle: 'Page statistics comparing Session Duration, Page Views, and Total Visits',
      badge: '3 Dash Styles',
      exportName: 'dashed-chart',
      kind: 'dashed',
      data: {
        labels: dashLabels,
        datasets: [
          {
            label: 'Session Duration',
            data: sessDur,
            borderColor: '#e68a3e',
            backgroundColor: '#e68a3e',
            borderWidth: bw,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension: 0.1,
          },
          {
            label: 'Page Views',
            data: pageViews,
            borderColor: '#1e293b',
            backgroundColor: '#1e293b',
            borderWidth: bw,
            borderDash: [5, 4],
            pointRadius: 0,
            pointHoverRadius: 4,
            tension: 0.1,
          },
          {
            label: 'Total Visits',
            data: totalVisits,
            borderColor: '#4f7df3',
            backgroundColor: '#4f7df3',
            borderWidth: bw,
            borderDash: [2, 3],
            pointRadius: 0,
            pointHoverRadius: 4,
            tension: 0.1,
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
            text: 'Page Statistics',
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
              boxWidth: 11,
              boxHeight: 3,
              padding: 14,
              font: { size: 10.5, weight: 500 },
            },
          },
          tooltip: baseTooltip,
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: { color: tickColor.value, font: { size: 9 } },
          },
          y: {
            min: 0,
            max: 100,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: { color: tickColor.value, stepSize: 10, font: { size: 9 } },
          },
        },
      },
    },
    {
      id: 'annotations-chart',
      title: 'Live Chart With Annotations Chart',
      subtitle:
        'Time series featuring vertical marker, X/Y range bands, point callout & support line',
      badge: 'Annotations · Bands',
      exportName: 'line-with-annotations-chart',
      kind: 'annotations',
      data: {
        labels: annLabels,
        datasets: [
          {
            label: 'Price',
            data: annVals,
            borderColor: '#4f7df3',
            backgroundColor: '#4f7df3',
            borderWidth: bw + 0.4,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension: 0.12,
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
            text: 'Line with Annotations',
            align: 'start',
            color: tickColor.value,
            font: { size: 12, weight: 600 },
            padding: { bottom: 8 },
          },
          legend: { display: false },
          tooltip: baseTooltip,
          lineAnnotations: {
            vLineIdx: 9,
            xBandStartIdx: 12,
            xBandEndIdx: 15,
            yBandMin: 8600,
            yBandMax: 9000,
            pointIdx: 17,
            pointVal: annVals[17] ?? 8604,
            supportValue: 8250,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: true, color: gridColor.value },
            ticks: { color: tickColor.value, autoSkip: false, maxRotation: 0, font: { size: 9 } },
          },
          y: {
            min: 8000,
            max: 9400,
            grid: { display: showGrid.value, color: gridColor.value },
            border: { display: false },
            ticks: {
              color: tickColor.value,
              stepSize: 200,
              font: { size: 9 },
              callback: (v) => Number(v).toFixed(2),
            },
          },
        },
      },
      plugins: [lineAnnotationsPlugin],
    },
  ]

  return lineCharts
})

const syncRow2Data = computed<ChartData<'line'>>(() => ({
  labels: [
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
    '29 Feb',
    '',
  ],
  datasets: [
    {
      label: 'Feb',
      data: jitterSeries(
        [18, 29, 17, 23, 21, 22, 19, 27, 30, 30, 29, 13, 14, 29, 21, 14, 29, 18, 10, 24],
        42,
        0.1,
        6,
        32,
      ),
      borderColor: '#9b6ad6',
      backgroundColor: '#9b6ad6',
      borderWidth: strokeWidth.value,
      pointRadius: showPoints.value ? 2.2 : 0,
      tension: 0.2,
    },
  ],
}))

const syncRow3Data = computed<ChartData<'line'>>(() => ({
  labels: [
    '11 Mar',
    '',
    '13 Mar',
    '',
    '15 Mar',
    '',
    '17 Mar',
    '',
    '19 Mar',
    '',
    '21 Mar',
    '',
    '23 Mar',
    '',
    '25 Mar',
    '',
    '27 Mar',
    '',
    '29 Mar',
    '',
  ],
  datasets: [
    {
      label: 'Mar',
      data: jitterSeries(
        [38, 24, 24, 42, 52, 54, 35, 11, 55, 32, 21, 44, 11, 17, 41, 57, 21, 21, 51, 38],
        43,
        0.1,
        5,
        95,
      ),
      borderColor: '#e5738a',
      borderWidth: strokeWidth.value,
      pointRadius: showPoints.value ? 2 : 0,
      stepped: true,
      fill: 'origin',
      backgroundColor: (ctx: ScriptableContext<'line'>) =>
        makeVerticalGradient(
          ctx,
          'rgba(229, 115, 138, 0.28)',
          'rgba(229, 115, 138, 0.02)',
          'rgba(229, 115, 138, 0.14)',
        ),
    },
  ],
}))

const syncRow2Options = computed<ChartOptions<'line'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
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
      ticks: { color: tickColor.value, autoSkip: false, maxRotation: 0, font: { size: 9 } },
    },
    y: {
      min: 10,
      max: 30,
      grid: { display: showGrid.value, color: gridColor.value },
      ticks: { color: tickColor.value, stepSize: 10, font: { size: 9 } },
    },
  },
}))

const syncRow3Options = computed<ChartOptions<'line'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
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
      ticks: { color: tickColor.value, autoSkip: false, maxRotation: 0, font: { size: 9 } },
    },
    y: {
      min: 0,
      max: 100,
      grid: { display: showGrid.value, color: gridColor.value },
      ticks: { color: tickColor.value, stepSize: 50, font: { size: 9 } },
    },
  },
}))

const brushMiniData = computed<ChartData<'line'>>(() => ({
  labels: Array.from({ length: 24 }, (_, i) => {
    const m: Record<number, string> = {
      3: "Mar '17",
      7: "Apr '17",
      11: "May '17",
      15: "Jun '17",
      19: "Jul '17",
      22: "Aug '17",
    }
    return m[i] ?? ''
  }),
  datasets: [
    {
      label: 'Brush',
      data: jitterSeries(
        [
          62, 112, 45, 98, 52, 108, 48, 86, 56, 102, 42, 92, 55, 116, 46, 94, 58, 104, 44, 88, 52,
          106, 49, 82,
        ],
        52,
        0.1,
        25,
        125,
      ),
      borderColor: '#7c3aed',
      backgroundColor: '#7c3aed',
      borderWidth: 1.4,
      pointRadius: 0,
      tension: 0.1,
    },
  ],
}))

const brushMiniOptions = computed<ChartOptions<'line'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { enabled: false } },
  scales: {
    x: {
      grid: { display: false },
      border: { display: true, color: gridColor.value },
      ticks: { color: tickColor.value, autoSkip: false, maxRotation: 0, font: { size: 9 } },
    },
    y: {
      min: 25,
      max: 125,
      grid: { display: false },
      border: { display: false },
      ticks: { color: tickColor.value, stepSize: 50, font: { size: 9 } },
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
        <UBadge color="primary" variant="soft" size="sm">11 Line Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Syncing, Brush & Stepline</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Annotations & Null Gaps</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="w in ['thin', 'md', 'bold'] as const"
            :key="w"
            size="xs"
            :variant="lineWeight === w ? 'soft' : 'ghost'"
            :color="lineWeight === w ? 'primary' : 'neutral'"
            @click="lineWeight = w"
          >
            {{ w.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="liveStreaming ? 'soft' : 'outline'"
          :color="liveStreaming ? 'primary' : 'neutral'"
          icon="i-lucide-activity"
          @click="toggleRealtimeStream"
        >
          {{ liveStreaming ? 'Streaming' : 'Live Stream' }}
        </UButton>

        <UButton
          size="xs"
          :variant="showPoints ? 'soft' : 'outline'"
          :color="showPoints ? 'primary' : 'neutral'"
          icon="i-lucide-circle-dot"
          @click="showPoints = !showPoints"
        >
          Points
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
          <!-- Syncing Chart (3 stacked mini charts) -->
          <div
            v-if="card.kind === 'syncing'"
            class="flex h-80 w-full min-w-0 flex-col justify-between gap-1.5 overflow-hidden"
          >
            <div class="relative h-24 w-full overflow-hidden">
              <Line
                :key="`${card.id}-1-${showGrid}-${showPoints}-${lineWeight}-${seedOffset}-${isDark}`"
                :data="card.data"
                :options="card.options"
              />
            </div>
            <div class="relative h-24 w-full overflow-hidden">
              <Line
                :key="`${card.id}-2-${showGrid}-${showPoints}-${lineWeight}-${seedOffset}-${isDark}`"
                :data="syncRow2Data"
                :options="syncRow2Options"
              />
            </div>
            <div class="relative h-24 w-full overflow-hidden">
              <Line
                :key="`${card.id}-3-${showGrid}-${showPoints}-${lineWeight}-${seedOffset}-${isDark}`"
                :data="syncRow3Data"
                :options="syncRow3Options"
              />
            </div>
          </div>

          <!-- Brush Chart (Primary line + draggable brush window) -->
          <div
            v-else-if="card.kind === 'brush'"
            class="flex h-80 w-full min-w-0 flex-col justify-between gap-2 overflow-hidden"
          >
            <div class="relative h-44 w-full overflow-hidden">
              <Line
                :key="`${card.id}-top-${showGrid}-${showPoints}-${lineWeight}-${seedOffset}-${isDark}`"
                :data="card.data"
                :options="card.options"
              />
            </div>

            <div
              ref="brushTrackEl"
              class="relative h-32 w-full shrink-0 select-none overflow-hidden"
            >
              <Line
                :key="`${card.id}-bot-${seedOffset}-${isDark}`"
                :data="brushMiniData"
                :options="brushMiniOptions"
              />

              <div
                class="pointer-events-none absolute top-0 bottom-4 border-t border-b border-dashed border-zinc-400/80 bg-zinc-500/15 dark:bg-zinc-400/15"
                :style="{
                  left: `${(brushStart / 23) * 100}%`,
                  width: `${((brushEnd - brushStart) / 23) * 100}%`,
                }"
              />

              <button
                type="button"
                aria-label="Adjust brush start"
                class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-xs border border-zinc-400 bg-white px-0.5 py-1.5 text-[9px] leading-none text-zinc-600 shadow-xs dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                :style="{ left: `${(brushStart / 23) * 100}%` }"
                @mousedown="startBrushDrag('start', $event)"
              >
                ⋮
              </button>

              <button
                type="button"
                aria-label="Adjust brush end"
                class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-xs border border-zinc-400 bg-white px-0.5 py-1.5 text-[9px] leading-none text-zinc-600 shadow-xs dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                :style="{ left: `${(brushEnd / 23) * 100}%` }"
                @mousedown="startBrushDrag('end', $event)"
              >
                ⋮
              </button>
            </div>
          </div>

          <!-- Standard Line Chart Cards -->
          <div v-else class="relative h-80 w-full min-w-0 overflow-hidden">
            <Line
              :key="`${card.id}-${showGrid}-${showPoints}-${lineWeight}-${seedOffset}-${liveTick}-${isDark}`"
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
