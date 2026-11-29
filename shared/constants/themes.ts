export interface ThemePalette {
  id: string
  name: string
  hex: string
  neutral: 'zinc' | 'slate' | 'stone' | 'neutral' | 'gray'
}

export type ThemeFont = 'Inter' | 'Geist' | 'Plus Jakarta Sans'
export type ThemeRadius = 'none' | 'sm' | 'md' | 'lg' | 'full'
export type ThemeDensity = 'compact' | 'comfortable' | 'spacious'
export type SidebarStyle = 'default' | 'tinted' | 'bordered' | 'icons-only'
export type ColorModePreference = 'light' | 'dark' | 'system'

export const THEME_PALETTES: ThemePalette[] = [
  { id: 'monochrome', name: 'Monochrome', hex: '#18181B', neutral: 'zinc' },
  { id: 'ocean-blue', name: 'Ocean Blue', hex: '#2563EB', neutral: 'slate' },
  { id: 'emerald', name: 'Emerald', hex: '#059669', neutral: 'zinc' },
  { id: 'orange', name: 'Orange', hex: '#EA580C', neutral: 'neutral' },
  { id: 'violet', name: 'Violet', hex: '#7C3AED', neutral: 'slate' },
  { id: 'rose', name: 'Rose', hex: '#E11D48', neutral: 'neutral' },
  { id: 'slate', name: 'Slate', hex: '#64748B', neutral: 'slate' },
  { id: 'indigo', name: 'Indigo', hex: '#4F46E5', neutral: 'slate' },
  { id: 'cyan', name: 'Cyan', hex: '#0891B2', neutral: 'gray' },
]

export const DEFAULT_THEME_STATE = {
  paletteId: 'orange',
  colorMode: 'system' as ColorModePreference,
  customAccentHex: null as string | null,
  neutral: 'neutral' as ThemePalette['neutral'],
  font: 'Inter' as ThemeFont,
  radius: 'md' as ThemeRadius,
  density: 'comfortable' as ThemeDensity,
  sidebarStyle: 'default' as SidebarStyle,
}

export const RADIUS_MAP: Record<ThemeRadius, string> = {
  none: '0px',
  sm: '0.25rem',
  md: '0.5rem',
  lg: '0.75rem',
  full: '9999px',
}

export const DENSITY_SCALE_MAP: Record<ThemeDensity, string> = {
  compact: '0.875',
  comfortable: '1',
  spacious: '1.125',
}
