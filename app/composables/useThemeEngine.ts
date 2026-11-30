import {
  DENSITY_SCALE_MAP,
  RADIUS_MAP,
  THEME_PALETTES,
  type ColorModePreference,
  type SidebarStyle,
  type ThemeDensity,
  type ThemeFont,
  type ThemeRadius,
} from '#shared/constants/themes'
import { useThemeStore, type ThemePreferencesState } from '~/stores/theme'

const THEME_COOKIE_KEY = 'viper_theme_prefs'

const NUXT_UI_PRIMARY_MAP: Record<string, string> = {
  monochrome: 'neutral',
  'ocean-blue': 'blue',
  emerald: 'emerald',
  orange: 'orange',
  violet: 'violet',
  rose: 'rose',
  slate: 'slate',
  indigo: 'indigo',
  cyan: 'cyan',
}

function getContrastForeground(hex: string): string {
  const cleaned = hex.replace('#', '')
  if (cleaned.length !== 6) return '#ffffff'
  const r = Number.parseInt(cleaned.slice(0, 2), 16)
  const g = Number.parseInt(cleaned.slice(2, 4), 16)
  const b = Number.parseInt(cleaned.slice(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.6 ? '#09090b' : '#ffffff'
}

export function buildThemeCssVars(prefs: ThemePreferencesState, accentHex: string): string {
  const radius = RADIUS_MAP[prefs.radius] ?? '0.5rem'
  const density = DENSITY_SCALE_MAP[prefs.density] ?? '1'
  const accentFg = getContrastForeground(accentHex)

  return [
    `--accent: ${accentHex};`,
    `--accent-fg: ${accentFg};`,
    `--viper-radius: ${radius};`,
    `--viper-density-scale: ${density};`,
    `--font-sans: '${prefs.font}', 'Inter', ui-sans-serif, system-ui, sans-serif;`,
  ].join(' ')
}

export function useThemeEngine() {
  const store = useThemeStore()
  const colorMode = useColorMode()
  const cookie = useCookie<Partial<ThemePreferencesState> | null>(THEME_COOKIE_KEY, {
    default: () => null,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365,
  })

  function persistLocal() {
    const snapshot: ThemePreferencesState = {
      paletteId: store.paletteId,
      colorMode: store.colorMode,
      customAccentHex: store.customAccentHex,
      neutral: store.neutral,
      font: store.font,
      radius: store.radius,
      density: store.density,
      sidebarStyle: store.sidebarStyle,
    }
    cookie.value = snapshot
    if (import.meta.client) {
      try {
        localStorage.setItem(THEME_COOKIE_KEY, JSON.stringify(snapshot))
      } catch {
        // Ignore storage quota errors
      }
    }
  }

  function applyToDom() {
    if (!import.meta.client) return
    const root = document.documentElement
    const accentHex = store.activeAccentHex
    root.style.setProperty('--accent', accentHex)
    root.style.setProperty('--accent-fg', getContrastForeground(accentHex))
    root.style.setProperty('--viper-radius', RADIUS_MAP[store.radius])
    root.style.setProperty('--viper-density-scale', DENSITY_SCALE_MAP[store.density])
    root.style.setProperty(
      '--font-sans',
      `'${store.font}', 'Inter', ui-sans-serif, system-ui, sans-serif`,
    )
    root.dataset.density = store.density
    root.dataset.sidebar = store.sidebarStyle
    root.dataset.neutral = store.neutral

    const uiPrimary = NUXT_UI_PRIMARY_MAP[store.paletteId] ?? 'orange'
    updateAppConfig({
      ui: {
        colors: {
          primary: uiPrimary,
          neutral: store.neutral,
        },
      },
    })

    if (store.customAccentHex) {
      root.style.setProperty('--ui-primary', accentHex)
    } else {
      root.style.removeProperty('--ui-primary')
    }
  }

  function setPalette(paletteId: string) {
    store.setPalette(paletteId)
    applyToDom()
    persistLocal()
  }

  function setNeutral(neutral: (typeof THEME_PALETTES)[number]['neutral']) {
    store.setNeutral(neutral)
    applyToDom()
    persistLocal()
  }

  function setCustomAccent(hex: string | null) {
    store.setCustomAccent(hex)
    applyToDom()
    persistLocal()
  }

  function setColorMode(mode: ColorModePreference) {
    store.setColorMode(mode)
    colorMode.preference = mode
    persistLocal()
  }

  function setFont(font: ThemeFont) {
    store.setFont(font)
    applyToDom()
    persistLocal()
  }

  function setRadius(radius: ThemeRadius) {
    store.setRadius(radius)
    applyToDom()
    persistLocal()
  }

  function setDensity(density: ThemeDensity) {
    store.setDensity(density)
    applyToDom()
    persistLocal()
  }

  function setSidebarStyle(style: SidebarStyle) {
    store.setSidebarStyle(style)
    applyToDom()
    persistLocal()
  }

  function resetTheme() {
    store.reset()
    colorMode.preference = store.colorMode
    applyToDom()
    persistLocal()
  }

  function syncFromServer(
    serverPrefs: {
      theme?: string
      colorMode?: string
      accentColor?: string | null
      font?: string
      radius?: string
      density?: string
      sidebarStyle?: string
    } | null,
  ) {
    if (!serverPrefs) return
    const matchedPalette = THEME_PALETTES.find(
      (p) => p.id === serverPrefs.theme || p.name === serverPrefs.theme,
    )
    store.applyPreferences({
      paletteId: matchedPalette?.id ?? store.paletteId,
      customAccentHex: serverPrefs.accentColor ?? null,
      colorMode: (serverPrefs.colorMode as ColorModePreference) ?? store.colorMode,
      font: (serverPrefs.font as ThemeFont) ?? store.font,
      radius: (serverPrefs.radius as ThemeRadius) ?? store.radius,
      density: (serverPrefs.density as ThemeDensity) ?? store.density,
      sidebarStyle: (serverPrefs.sidebarStyle as SidebarStyle) ?? store.sidebarStyle,
    })
    colorMode.preference = store.colorMode
    applyToDom()
    persistLocal()
  }

  return {
    palettes: THEME_PALETTES,
    activePalette: computed(() => store.activePalette),
    store,
    colorMode,
    setPalette,
    setCustomAccent,
    setNeutral,
    setColorMode,
    setFont,
    setRadius,
    setDensity,
    setSidebarStyle,
    resetTheme,
    syncFromServer,
    applyToDom,
    persistLocal,
  }
}
