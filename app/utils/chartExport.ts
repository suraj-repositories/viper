function triggerChartDownload(url: string, filename: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function getCanvasExportDataUrl(
  container: HTMLElement | null | undefined,
  isDark: boolean,
): { dataUrl: string; width: number; height: number } | null {
  const canvas = container?.querySelector('canvas')
  if (!canvas) return null

  const offscreen = document.createElement('canvas')
  offscreen.width = canvas.width
  offscreen.height = canvas.height
  const ctx = offscreen.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = isDark ? '#0a0a0a' : '#ffffff'
  ctx.fillRect(0, 0, offscreen.width, offscreen.height)
  ctx.drawImage(canvas, 0, 0)

  return {
    dataUrl: offscreen.toDataURL('image/png'),
    width: offscreen.width,
    height: offscreen.height,
  }
}

export function exportChartCanvasPng(
  container: HTMLElement | null | undefined,
  filename: string,
  isDark: boolean,
) {
  if (import.meta.server) return
  const exported = getCanvasExportDataUrl(container, isDark)
  if (!exported) return
  triggerChartDownload(exported.dataUrl, `${filename}.png`)
}

export function exportChartCanvasSvg(
  container: HTMLElement | null | undefined,
  filename: string,
  isDark: boolean,
) {
  if (import.meta.server) return
  const exported = getCanvasExportDataUrl(container, isDark)
  if (!exported) return

  const bg = isDark ? '#0a0a0a' : '#ffffff'
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${exported.width}" height="${exported.height}" viewBox="0 0 ${exported.width} ${exported.height}">`,
    `<rect width="100%" height="100%" fill="${bg}" />`,
    `<image href="${exported.dataUrl}" width="${exported.width}" height="${exported.height}" />`,
    '</svg>',
  ].join('')

  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  triggerChartDownload(url, `${filename}.svg`)
  URL.revokeObjectURL(url)
}
