import { defineStore } from 'pinia'
import {
  DEFAULT_THEME_STATE,
  THEME_PALETTES,
  type ColorModePreference,
  type SidebarStyle,
  type ThemeDensity,
  type ThemeFont,
  type ThemePalette,
  type ThemeRadius,
} from '#shared/constants/themes'

export interface ThemePreferencesState {
  paletteId: string
  colorMode: ColorModePreference
  customAccentHex: string | null
  neutral: ThemePalette['neutral']
  font: ThemeFont
  radius: ThemeRadius
  density: ThemeDensity
  sidebarStyle: SidebarStyle
}

export const useThemeStore = defineStore('theme', () => {
  const state = reactive<ThemePreferencesState>({ ...DEFAULT_THEME_STATE })

  const activePalette = computed(
    () => THEME_PALETTES.find((p) => p.id === state.paletteId) ?? THEME_PALETTES[0]!,
  )

  const activeAccentHex = computed(() => state.customAccentHex || activePalette.value.hex)

  function setPalette(paletteId: string) {
    const found = THEME_PALETTES.find((p) => p.id === paletteId)
    if (!found) return
    state.paletteId = found.id
    state.neutral = found.neutral
    state.customAccentHex = null
  }

  function setCustomAccent(hex: string | null) {
    state.customAccentHex = hex
  }

  function setNeutral(neutral: ThemePalette['neutral']) {
    state.neutral = neutral
  }

  function setColorMode(mode: ColorModePreference) {
    state.colorMode = mode
  }

  function setFont(font: ThemeFont) {
    state.font = font
  }

  function setRadius(radius: ThemeRadius) {
    state.radius = radius
  }

  function setDensity(density: ThemeDensity) {
    state.density = density
  }

  function setSidebarStyle(sidebarStyle: SidebarStyle) {
    state.sidebarStyle = sidebarStyle
  }

  function applyPreferences(partial: Partial<ThemePreferencesState>) {
    Object.assign(state, partial)
  }

  function reset() {
    Object.assign(state, DEFAULT_THEME_STATE)
  }

  return {
    ...toRefs(state),
    state,
    activePalette,
    activeAccentHex,
    setPalette,
    setCustomAccent,
    setNeutral,
    setColorMode,
    setFont,
    setRadius,
    setDensity,
    setSidebarStyle,
    applyPreferences,
    reset,
  }
})
