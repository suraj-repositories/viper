<script setup lang="ts">
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  type ChartData,
  type ChartOptions,
  type Plugin,
  type TooltipItem,
} from 'chart.js'
import { Bar } from 'vue-chartjs'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
)

type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly (infer U)[]
    ? readonly DeepPartial<U>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T

interface OhlcPoint {
  time: string
  open: number
  high: number
  low: number
  close: number
  volume?: number
}

interface TrendOverlayPoint {
  index: number
  value: number
}

interface CandlestickPluginOptions {
  ohlc: OhlcPoint[]
  bullColor?: string
  bearColor?: string
  bodyWidthRatio?: number
  drawWicks?: boolean
  trendOverlay?: TrendOverlayPoint[]
  trendColor?: string
}

declare module 'chart.js' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface PluginOptionsByType<TType> {
    candlestick?: CandlestickPluginOptions
  }
}

interface CandlestickCardConfig {
  id: string
  title: string
  subtitle: string
  badge: string
  exportName: string
  kind: 'basic' | 'combo' | 'line-candle'
  data: ChartData<'bar'>
  options: ChartOptions<'bar'>
  plugins?: Plugin<'bar'>[]
  ohlc: OhlcPoint[]
}

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const gridColor = computed(() => (isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'))
const tickColor = computed(() => (isDark.value ? '#a1a1aa' : '#71717a'))

const showGrid = ref(true)
const showWicks = ref(true)
const candleDensity = ref<'compact' | 'normal' | 'wide'>('normal')
const seedOffset = ref(0)

// Combo candlestick range brush state (indices into the 18-point combo series)
const rangeStartIdx = ref(11)
const rangeEndIdx = ref(17)
const draggingHandle = ref<'start' | 'end' | null>(null)
const comboBrushEl = ref<HTMLElement | null>(null)

const bodyWidthRatio = computed(() => {
  if (candleDensity.value === 'compact') return 0.45
  if (candleDensity.value === 'wide') return 0.78
  return 0.62
})

const cardRefs = ref<Record<string, HTMLElement | null>>({})
function setCardRef(id: string, el: Element | ComponentPublicInstance | null) {
  cardRefs.value[id] = el instanceof HTMLElement ? el : null
}

function jitterOhlc(items: OhlcPoint[], seedBase: number, scale = 1): OhlcPoint[] {
  if (seedOffset.value === 0) return items
  let prevClose = items[0]?.open ?? 6830
  return items.map((pt, idx) => {
    const r = (salt: number) => {
      const x =
        Math.sin((seedBase + seedOffset.value * 31 + idx * 13 + salt) * 9301 + 49297) * 233280
      return (x - Math.floor(x)) * 2 - 1
    }
    const open = idx === 0 ? pt.open : prevClose
    const delta = r(1) * 14 * scale
    const close = Number((open + delta).toFixed(2))
    const high = Number((Math.max(open, close) + Math.abs(r(2)) * 11 * scale).toFixed(2))
    const low = Number((Math.min(open, close) - Math.abs(r(3)) * 11 * scale).toFixed(2))
    prevClose = close

    const volDelta = 1 + r(4) * 0.25
    const volume = pt.volume != null ? Math.max(2, Math.round(pt.volume * volDelta)) : undefined

    return {
      ...pt,
      open,
      high,
      low,
      close,
      volume,
    }
  })
}

// Custom Canvas renderer for OHLC candlesticks + optional trendline overlay
const candlestickPlugin: Plugin<'bar'> = {
  id: 'candlestickRenderer',
  afterDatasetsDraw(chart) {
    const cfg: DeepPartial<CandlestickPluginOptions> | undefined =
      chart.options.plugins?.candlestick
    if (!cfg?.ohlc?.length) return

    const ohlc: OhlcPoint[] = []
    for (const pt of cfg.ohlc) {
      if (
        pt &&
        typeof pt.open === 'number' &&
        typeof pt.high === 'number' &&
        typeof pt.low === 'number' &&
        typeof pt.close === 'number'
      ) {
        ohlc.push({
          time: typeof pt.time === 'string' ? pt.time : '',
          open: pt.open,
          high: pt.high,
          low: pt.low,
          close: pt.close,
          volume: typeof pt.volume === 'number' ? pt.volume : undefined,
        })
      }
    }
    if (!ohlc.length) return

    const bullColor: string = typeof cfg.bullColor === 'string' ? cfg.bullColor : '#16a34a'
    const bearColor: string = typeof cfg.bearColor === 'string' ? cfg.bearColor : '#ef4444'
    const widthRatio: number = typeof cfg.bodyWidthRatio === 'number' ? cfg.bodyWidthRatio : 0.62
    const drawWicks: boolean = typeof cfg.drawWicks === 'boolean' ? cfg.drawWicks : true
    const trendColor: string = typeof cfg.trendColor === 'string' ? cfg.trendColor : '#10b981'

    const trendOverlay: TrendOverlayPoint[] = []
    if (cfg.trendOverlay) {
      for (const tp of cfg.trendOverlay) {
        if (tp && typeof tp.index === 'number' && typeof tp.value === 'number') {
          trendOverlay.push({ index: tp.index, value: tp.value })
        }
      }
    }

    const { ctx, scales } = chart
    const xScale = scales.x
    const yScale = scales.y
    if (!xScale || !yScale) return

    ctx.save()

    ohlc.forEach((pt, i) => {
      const xCenter = xScale.getPixelForValue(i)
      if (xCenter == null || Number.isNaN(xCenter)) return

      const isBull = pt.close >= pt.open
      const color = isBull ? bullColor : bearColor

      const yOpen = yScale.getPixelForValue(pt.open)
      const yClose = yScale.getPixelForValue(pt.close)
      const yHigh = yScale.getPixelForValue(pt.high)
      const yLow = yScale.getPixelForValue(pt.low)

      // Upper & lower wicks
      if (drawWicks) {
        ctx.strokeStyle = color
        ctx.lineWidth = 1.25
        ctx.beginPath()
        ctx.moveTo(xCenter, yHigh)
        ctx.lineTo(xCenter, Math.min(yOpen, yClose))
        ctx.moveTo(xCenter, Math.max(yOpen, yClose))
        ctx.lineTo(xCenter, yLow)
        ctx.stroke()
      }

      // Candle body
      const stepPx =
        ohlc.length > 1 ? Math.abs(xScale.getPixelForValue(1) - xScale.getPixelForValue(0)) : 18
      const bodyW = Math.max(3, stepPx * widthRatio)
      const bodyTop = Math.min(yOpen, yClose)
      const bodyH = Math.max(1.8, Math.abs(yClose - yOpen))

      ctx.fillStyle = color
      ctx.fillRect(xCenter - bodyW / 2, bodyTop, bodyW, bodyH)
    })

    // Trend line overlay (used in "Line Candlestick")
    if (trendOverlay.length > 1) {
      ctx.strokeStyle = trendColor
      ctx.lineWidth = 2.2
      ctx.beginPath()
      trendOverlay.forEach((tp, idx) => {
        const px = xScale.getPixelForValue(tp.index)
        const py = yScale.getPixelForValue(tp.value)
        if (idx === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      })
      ctx.stroke()
    }

    ctx.restore()
  },
}

// Base intraday OHLC series (36 points from 23:00 to 03:30)
const baseIntradayOhlc: OhlcPoint[] = [
  { time: '23:00', open: 6829.8, high: 6838.5, low: 6825.0, close: 6833.4 },
  { time: '', open: 6833.4, high: 6846.2, low: 6827.5, close: 6829.2 },
  { time: '', open: 6829.2, high: 6848.8, low: 6826.0, close: 6837.5 },
  { time: '', open: 6837.5, high: 6849.4, low: 6822.1, close: 6824.8 },
  { time: '02:00', open: 6824.8, high: 6831.0, low: 6814.5, close: 6825.6 },
  { time: '', open: 6825.6, high: 6827.2, low: 6782.0, close: 6802.4 },
  { time: '', open: 6802.4, high: 6815.8, low: 6798.2, close: 6805.9 },
  { time: '', open: 6805.9, high: 6821.0, low: 6801.4, close: 6810.2 },
  { time: '05:00', open: 6810.2, high: 6829.5, low: 6807.0, close: 6822.8 },
  { time: '', open: 6822.8, high: 6828.4, low: 6811.2, close: 6813.5 },
  { time: '', open: 6813.5, high: 6831.2, low: 6812.0, close: 6823.4 },
  { time: '', open: 6823.4, high: 6826.0, low: 6805.8, close: 6816.2 },
  { time: '08:00', open: 6816.2, high: 6833.8, low: 6814.1, close: 6819.5 },
  { time: '', open: 6819.5, high: 6829.0, low: 6813.0, close: 6824.7 },
  { time: '', open: 6824.7, high: 6829.6, low: 6801.5, close: 6817.8 },
  { time: '11:00', open: 6817.8, high: 6820.2, low: 6781.4, close: 6798.5 },
  { time: '', open: 6798.5, high: 6805.0, low: 6774.2, close: 6787.2 },
  { time: '', open: 6787.2, high: 6796.8, low: 6763.5, close: 6775.4 },
  { time: '14:00', open: 6775.4, high: 6794.0, low: 6764.2, close: 6785.6 },
  { time: '', open: 6785.6, high: 6804.5, low: 6779.0, close: 6793.8 },
  { time: '', open: 6793.8, high: 6809.2, low: 6786.4, close: 6798.2 },
  { time: '17:00', open: 6798.2, high: 6808.0, low: 6785.0, close: 6799.4 },
  { time: '', open: 6799.4, high: 6803.6, low: 6781.2, close: 6789.8 },
  { time: '', open: 6789.8, high: 6798.5, low: 6784.0, close: 6791.2 },
  { time: '20:00', open: 6791.2, high: 6806.4, low: 6786.5, close: 6798.9 },
  { time: '', open: 6798.9, high: 6807.8, low: 6783.1, close: 6788.6 },
  { time: '', open: 6788.6, high: 6799.0, low: 6781.4, close: 6793.4 },
  { time: '23:00', open: 6793.4, high: 6805.2, low: 6785.8, close: 6801.7 },
  { time: '', open: 6801.7, high: 6804.0, low: 6784.5, close: 6788.2 },
  { time: '', open: 6788.2, high: 6797.5, low: 6782.0, close: 6791.0 },
  { time: '', open: 6791.0, high: 6801.8, low: 6786.2, close: 6796.5 },
  { time: '02:00', open: 6796.5, high: 6805.0, low: 6791.4, close: 6802.1 },
  { time: '', open: 6802.1, high: 6806.2, low: 6794.0, close: 6798.8 },
  { time: '', open: 6798.8, high: 6807.5, low: 6796.2, close: 6803.4 },
  { time: '', open: 6803.4, high: 6806.8, low: 6798.0, close: 6802.9 },
  { time: '', open: 6802.9, high: 6808.2, low: 6800.5, close: 6804.6 },
]

// Combo candlestick series (18 monthly periods with volume)
const baseComboOhlc: OhlcPoint[] = [
  { time: '', open: 58.6, high: 59.5, low: 57.8, close: 58.4, volume: 1 },
  { time: "Feb '17", open: 56.8, high: 59.8, low: 56.2, close: 59.2, volume: -3 },
  { time: '', open: 57.1, high: 58.4, low: 55.4, close: 57.2, volume: 6 },
  { time: "Apr '17", open: 58.6, high: 59.4, low: 56.5, close: 57.0, volume: 4 },
  { time: '', open: 58.4, high: 59.8, low: 58.1, close: 59.0, volume: 7 },
  { time: "Jun '17", open: 58.2, high: 59.6, low: 57.9, close: 59.2, volume: -4 },
  { time: '', open: 58.1, high: 58.8, low: 56.8, close: 57.4, volume: -5 },
  { time: "Aug '17", open: 57.8, high: 58.2, low: 51.0, close: 55.6, volume: -8 },
  { time: '', open: 57.4, high: 58.9, low: 55.1, close: 55.6, volume: -10 },
  { time: "Oct '17", open: 57.5, high: 62.8, low: 57.2, close: 62.5, volume: 6 },
  { time: '', open: 61.6, high: 62.9, low: 60.4, close: 62.6, volume: 12 },
  { time: "Dec '17", open: 62.7, high: 63.2, low: 61.5, close: 61.8, volume: 12 },
  { time: '', open: 60.5, high: 62.0, low: 59.8, close: 61.4, volume: 10 },
  { time: '', open: 61.2, high: 62.4, low: 60.2, close: 61.8, volume: 13 },
  { time: '', open: 61.0, high: 62.1, low: 59.9, close: 61.5, volume: 11 },
  { time: '', open: 60.8, high: 61.8, low: 59.5, close: 61.2, volume: 8 },
  { time: '', open: 61.1, high: 62.2, low: 60.1, close: 61.6, volume: 11 },
  { time: '', open: 61.4, high: 62.5, low: 60.4, close: 61.9, volume: 10 },
]

const brushAxisLabels = [
  '',
  '',
  "May '16",
  '',
  "Aug '16",
  '',
  "Nov '16",
  '',
  "Feb '17",
  '',
  "May '17",
  '',
  "Aug '17",
  '',
  "Nov '17",
  '',
  '',
  '',
]

function startBrushDrag(handle: 'start' | 'end', event: MouseEvent) {
  event.preventDefault()
  draggingHandle.value = handle
  window.addEventListener('mousemove', onBrushDrag)
  window.addEventListener('mouseup', stopBrushDrag)
}

function onBrushDrag(event: MouseEvent) {
  if (!draggingHandle.value || !comboBrushEl.value) return
  const rect = comboBrushEl.value.getBoundingClientRect()
  const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width)))
  const idx = Math.round(ratio * (baseComboOhlc.length - 1))

  if (draggingHandle.value === 'start') {
    rangeStartIdx.value = Math.min(idx, rangeEndIdx.value - 1)
  } else {
    rangeEndIdx.value = Math.max(idx, rangeStartIdx.value + 1)
  }
}

function stopBrushDrag() {
  draggingHandle.value = null
  window.removeEventListener('mousemove', onBrushDrag)
  window.removeEventListener('mouseup', stopBrushDrag)
}

onBeforeUnmount(() => {
  stopBrushDrag()
})

function buildOhlcOptions(params: {
  titleText: string
  ohlc: OhlcPoint[]
  min: number
  max: number
  stepSize: number
  decimals?: number
  showLegend?: boolean
  trendOverlay?: TrendOverlayPoint[]
  bullColor?: string
  bearColor?: string
  trendColor?: string
}): ChartOptions<'bar'> {
  const {
    titleText,
    ohlc,
    min,
    max,
    stepSize,
    decimals = 2,
    showLegend = false,
    trendOverlay,
    bullColor = '#16a34a',
    bearColor = '#ef4444',
    trendColor = '#10b981',
  } = params

  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      title: {
        display: true,
        text: titleText,
        align: 'start',
        color: tickColor.value,
        font: { size: 12, weight: 600 },
        padding: { bottom: 10 },
      },
      legend: {
        display: showLegend,
        position: 'bottom',
        labels: {
          color: tickColor.value,
          boxWidth: 12,
          boxHeight: 3,
          padding: 16,
          usePointStyle: false,
          font: { size: 11, weight: 500 },
          generateLabels() {
            if (!showLegend) return []
            return [
              {
                text: 'line',
                fillStyle: trendColor,
                strokeStyle: trendColor,
                lineWidth: 2,
                hidden: false,
                datasetIndex: 0,
              },
              {
                text: 'candle',
                fillStyle: bearColor,
                strokeStyle: bearColor,
                lineWidth: 2,
                hidden: false,
                datasetIndex: 1,
              },
            ]
          },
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
            const pt = ohlc[ctx.dataIndex]
            if (!pt) return ''
            return [
              `Open: ${pt.open.toFixed(decimals)}`,
              `High: ${pt.high.toFixed(decimals)}`,
              `Low: ${pt.low.toFixed(decimals)}`,
              `Close: ${pt.close.toFixed(decimals)}`,
            ]
          },
        },
      },
      candlestick: {
        ohlc,
        bullColor,
        bearColor,
        bodyWidthRatio: bodyWidthRatio.value,
        drawWicks: showWicks.value,
        trendOverlay,
        trendColor,
      },
    },
    scales: {
      x: {
        type: 'category',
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
        type: 'linear',
        min,
        max,
        grid: {
          display: showGrid.value,
          color: gridColor.value,
        },
        border: { display: false },
        ticks: {
          color: tickColor.value,
          stepSize,
          font: { size: 10 },
          callback(v) {
            return Number(v).toFixed(decimals)
          },
        },
      },
    },
  }
}

const comboSeriesFull = computed(() => jitterOhlc(baseComboOhlc, 21, 0.08))

const comboRangeOhlc = computed(() => {
  const start = Math.max(0, Math.min(rangeStartIdx.value, comboSeriesFull.value.length - 2))
  const end = Math.max(start + 1, Math.min(rangeEndIdx.value, comboSeriesFull.value.length - 1))
  return comboSeriesFull.value.slice(start, end + 1)
})

const comboVolumeChartData = computed<ChartData<'bar'>>(() => {
  const items = comboSeriesFull.value
  return {
    labels: brushAxisLabels,
    datasets: [
      {
        label: 'Volume',
        data: items.map((d) => d.volume ?? 0),
        backgroundColor: items.map((d, idx) => {
          const inWindow = idx >= rangeStartIdx.value && idx <= rangeEndIdx.value
          if ((d.volume ?? 0) >= 0) {
            return inWindow ? 'rgba(217, 155, 102, 0.85)' : 'rgba(217, 155, 102, 0.45)'
          }
          return inWindow ? 'rgba(225, 112, 132, 0.85)' : 'rgba(225, 112, 132, 0.45)'
        }),
        borderRadius: 1,
        barPercentage: 0.72,
      },
    ],
  }
})

const comboVolumeOptions = computed<ChartOptions<'bar'>>(() => ({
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
      border: { display: true, color: gridColor.value },
      ticks: {
        color: tickColor.value,
        autoSkip: false,
        maxRotation: 0,
        font: { size: 9 },
      },
    },
    y: {
      display: false,
      min: -12,
      max: 15,
    },
  },
}))

const chartCards = computed<CandlestickCardConfig[]>(() => {
  const basicOhlc = jitterOhlc(baseIntradayOhlc, 11, 1)
  const lineCandleOhlc = jitterOhlc(baseIntradayOhlc, 31, 1)
  const comboSlice = comboRangeOhlc.value

  const firstClose = lineCandleOhlc[0]?.close ?? 6833.4
  const lastClose = lineCandleOhlc[lineCandleOhlc.length - 1]?.close ?? 6804.6
  const trendOverlay: TrendOverlayPoint[] = [
    { index: 1, value: firstClose - 30 },
    { index: 6, value: firstClose - 28 },
    { index: 14, value: firstClose - 12 },
    { index: lineCandleOhlc.length - 1, value: lastClose + 14 },
  ]

  return [
    {
      id: 'basic-candlestick',
      title: 'Basic Candlestick',
      subtitle: 'Intraday OHLC candles with green bullish and red bearish bodies',
      badge: '36 Candles · Intraday',
      exportName: 'basic-candlestick-chart',
      kind: 'basic',
      ohlc: basicOhlc,
      data: {
        labels: basicOhlc.map((d) => d.time),
        datasets: [
          {
            label: 'OHLC',
            data: basicOhlc.map((d) => [d.low, d.high]),
            backgroundColor: 'transparent',
            borderColor: 'transparent',
          },
        ],
      },
      options: buildOhlcOptions({
        titleText: 'CandleStick Chart',
        ohlc: basicOhlc,
        min: 6760,
        max: 6860,
        stepSize: 10,
        decimals: 2,
      }),
      plugins: [candlestickPlugin],
    },
    {
      id: 'combo-candlestick',
      title: 'Combo Candlestick',
      subtitle: 'Price candles linked to a lower volume bar with draggable range brush',
      badge: 'OHLC + Volume Brush',
      exportName: 'combo-candlestick-chart',
      kind: 'combo',
      ohlc: comboSlice,
      data: {
        labels: comboSlice.map((d) => d.time),
        datasets: [
          {
            label: 'Price',
            data: comboSlice.map((d) => [d.low, d.high]),
            backgroundColor: 'transparent',
            borderColor: 'transparent',
          },
        ],
      },
      options: buildOhlcOptions({
        titleText: '',
        ohlc: comboSlice,
        min: 50,
        max: 66,
        stepSize: 4,
        decimals: 2,
        bullColor: '#4f7df3',
        bearColor: '#e5738a',
      }),
      plugins: [candlestickPlugin],
    },
    {
      id: 'line-candlestick',
      title: 'Line Candlestick',
      subtitle: 'Candlestick price action paired with a directional trendline overlay',
      badge: 'Candles + Trendline',
      exportName: 'line-candlestick-chart',
      kind: 'line-candle',
      ohlc: lineCandleOhlc,
      data: {
        labels: lineCandleOhlc.map((d) => d.time),
        datasets: [
          {
            label: 'line',
            data: lineCandleOhlc.map((d) => [d.low, d.high]),
            backgroundColor: 'transparent',
            borderColor: 'transparent',
          },
        ],
      },
      options: buildOhlcOptions({
        titleText: 'CandleStick Chart',
        ohlc: lineCandleOhlc,
        min: 6760,
        max: 6860,
        stepSize: 10,
        decimals: 2,
        showLegend: true,
        trendOverlay,
        trendColor: '#10b981',
      }),
      plugins: [candlestickPlugin],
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
        <UBadge color="primary" variant="soft" size="sm">3 Candlestick Variants</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">OHLC, Trendline & Volume</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">Interactive Brush</UBadge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-0.5">
          <UButton
            v-for="density in ['compact', 'normal', 'wide'] as const"
            :key="density"
            size="xs"
            :variant="candleDensity === density ? 'soft' : 'ghost'"
            :color="candleDensity === density ? 'primary' : 'neutral'"
            @click="candleDensity = density"
          >
            {{ density.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="showWicks ? 'soft' : 'outline'"
          :color="showWicks ? 'primary' : 'neutral'"
          icon="i-lucide-candlestick-chart"
          @click="showWicks = !showWicks"
        >
          Wicks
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
          <!-- Combo Candlestick with linked volume bar & draggable range window -->
          <div v-if="card.kind === 'combo'" class="flex h-80 w-full min-w-0 flex-col gap-2">
            <div class="relative min-h-0 flex-1 w-full overflow-hidden">
              <Bar
                :key="`${card.id}-${rangeStartIdx}-${rangeEndIdx}-${showGrid}-${showWicks}-${candleDensity}-${seedOffset}`"
                :data="card.data"
                :options="card.options"
                :plugins="card.plugins"
              />
            </div>

            <div
              ref="comboBrushEl"
              class="relative h-24 w-full shrink-0 select-none overflow-hidden"
            >
              <Bar
                :key="`combo-vol-${rangeStartIdx}-${rangeEndIdx}-${seedOffset}`"
                :data="comboVolumeChartData"
                :options="comboVolumeOptions"
              />

              <!-- Active range selection overlay -->
              <div
                class="pointer-events-none absolute top-0 bottom-4 border-t border-b border-dashed border-blue-400/70 bg-zinc-500/15 dark:bg-zinc-400/15"
                :style="{
                  left: `${(rangeStartIdx / (baseComboOhlc.length - 1)) * 100}%`,
                  width: `${((rangeEndIdx - rangeStartIdx) / (baseComboOhlc.length - 1)) * 100}%`,
                }"
              />

              <!-- Left drag handle -->
              <button
                type="button"
                aria-label="Adjust start range"
                class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-xs border border-zinc-400 bg-white px-0.5 py-1.5 text-[9px] leading-none text-zinc-600 shadow-xs dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                :style="{
                  left: `${(rangeStartIdx / (baseComboOhlc.length - 1)) * 100}%`,
                }"
                @mousedown="startBrushDrag('start', $event)"
              >
                ⋮
              </button>

              <!-- Right drag handle -->
              <button
                type="button"
                aria-label="Adjust end range"
                class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-xs border border-zinc-400 bg-white px-0.5 py-1.5 text-[9px] leading-none text-zinc-600 shadow-xs dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                :style="{
                  left: `${(rangeEndIdx / (baseComboOhlc.length - 1)) * 100}%`,
                }"
                @mousedown="startBrushDrag('end', $event)"
              >
                ⋮
              </button>
            </div>
          </div>

          <!-- Standard Candlestick & Line Candlestick -->
          <div v-else class="relative h-80 w-full min-w-0 overflow-hidden">
            <Bar
              :key="`${card.id}-${showGrid}-${showWicks}-${candleDensity}-${seedOffset}`"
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
