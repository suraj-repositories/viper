import { buildThemeCssVars } from '~/composables/useThemeEngine'
import { useThemeStore, type ThemePreferencesState } from '~/stores/theme'

export default defineNuxtPlugin(() => {
  const themeStore = useThemeStore()
  const colorMode = useColorMode()
  const cookie = useCookie<Partial<ThemePreferencesState> | null>('viper_theme_prefs')

  if (cookie.value) {
    themeStore.applyPreferences(cookie.value)
    if (cookie.value.colorMode) {
      colorMode.preference = cookie.value.colorMode
    }
  } else if (import.meta.client) {
    try {
      const raw = localStorage.getItem('viper_theme_prefs')
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ThemePreferencesState>
        themeStore.applyPreferences(parsed)
        if (parsed.colorMode) {
          colorMode.preference = parsed.colorMode
        }
      }
    } catch {
      // Ignore malformed localStorage
    }
  }

  const cssVars = buildThemeCssVars(themeStore.state, themeStore.activeAccentHex)

  useHead({
    htmlAttrs: {
      'data-density': () => themeStore.density,
      'data-sidebar': () => themeStore.sidebarStyle,
      style: () => cssVars,
    },
  })
})
