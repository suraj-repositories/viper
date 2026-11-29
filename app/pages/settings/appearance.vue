<script setup lang="ts">
import type {
  ColorModePreference,
  SidebarStyle,
  ThemeDensity,
  ThemeFont,
  ThemePalette,
  ThemeRadius,
} from '#shared/constants/themes'

definePageMeta({
  layout: 'dashboard',
})

const {
  palettes,
  store,
  setPalette,
  setCustomAccent,
  setNeutral,
  setColorMode,
  setFont,
  setRadius,
  setDensity,
  setSidebarStyle,
  resetTheme,
} = useThemeEngine()

const toast = useAppToast()

const customHexInput = ref(store.customAccentHex ?? store.activeAccentHex)

watch(
  () => store.activeAccentHex,
  (hex) => {
    customHexInput.value = hex
  },
)

function onCustomHexChange(value: string) {
  customHexInput.value = value
  if (/^#[0-9a-fA-F]{6}$/.test(value)) {
    setCustomAccent(value)
  }
}

function handleReset() {
  resetTheme()
  toast.success({ title: 'Appearance reset to defaults' })
}

const colorModes: Array<{ value: ColorModePreference; label: string; icon: string }> = [
  { value: 'light', label: 'Light', icon: 'i-lucide-sun' },
  { value: 'dark', label: 'Dark', icon: 'i-lucide-moon' },
  { value: 'system', label: 'System', icon: 'i-lucide-monitor' },
]

const neutrals: Array<{ value: ThemePalette['neutral']; label: string }> = [
  { value: 'zinc', label: 'Zinc' },
  { value: 'slate', label: 'Slate' },
  { value: 'stone', label: 'Stone' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'gray', label: 'Gray' },
]

const fonts: ThemeFont[] = ['Inter', 'Geist', 'Plus Jakarta Sans']

const radii: Array<{ value: ThemeRadius; label: string }> = [
  { value: 'none', label: 'None' },
  { value: 'sm', label: 'SM' },
  { value: 'md', label: 'MD' },
  { value: 'lg', label: 'LG' },
  { value: 'full', label: 'Full' },
]

const densities: Array<{ value: ThemeDensity; label: string }> = [
  { value: 'compact', label: 'Compact' },
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'spacious', label: 'Spacious' },
]

const sidebarStyles: Array<{ value: SidebarStyle; label: string }> = [
  { value: 'default', label: 'Default' },
  { value: 'tinted', label: 'Tinted' },
  { value: 'bordered', label: 'Bordered' },
  { value: 'icons-only', label: 'Icons Only' },
]
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-6 p-6">
    <AppPageHeader
      title="Appearance"
      subtitle="Customize theme palette, color mode, typography, radius, and layout density."
    >
      <template #primary>
        <UButton variant="outline" color="neutral" icon="i-lucide-rotate-ccw" @click="handleReset">
          Reset to Default
        </UButton>
      </template>
    </AppPageHeader>

    <div class="grid gap-6 lg:grid-cols-12">
      <div class="space-y-6 lg:col-span-7">
        <!-- Color Mode -->
        <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Color Mode</h2>
          <p class="mt-1 text-xs text-(--fg-muted)">
            Choose between Light, Dark, or follow your operating system preference.
          </p>
          <div class="mt-4 grid grid-cols-3 gap-2">
            <UButton
              v-for="mode in colorModes"
              :key="mode.value"
              :variant="store.colorMode === mode.value ? 'solid' : 'outline'"
              color="neutral"
              :icon="mode.icon"
              class="justify-center"
              @click="setColorMode(mode.value)"
            >
              {{ mode.label }}
            </UButton>
          </div>
        </section>

        <!-- Primary Palette & Custom Hex -->
        <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Accent Palette</h2>
          <p class="mt-1 text-xs text-(--fg-muted)">
            Select a predefined theme palette or enter a custom hex accent color.
          </p>

          <div class="mt-4 grid grid-cols-3 gap-2">
            <button
              v-for="palette in palettes"
              :key="palette.id"
              type="button"
              class="flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors"
              :class="
                store.paletteId === palette.id && !store.customAccentHex
                  ? 'border-(--fg-primary) bg-(--bg-subtle) font-medium text-(--fg-primary)'
                  : 'border-(--border-default) text-(--fg-muted) hover:border-(--border-strong)'
              "
              @click="setPalette(palette.id)"
            >
              <span
                class="size-3.5 shrink-0 rounded-full"
                :style="{ backgroundColor: palette.hex }"
              />
              <span class="truncate">{{ palette.name }}</span>
            </button>
          </div>

          <div
            class="mt-4 flex flex-wrap items-center gap-3 border-t border-(--border-default) pt-4"
          >
            <label for="custom-accent-picker" class="text-xs font-medium text-(--fg-primary)">
              Custom Hex Accent
            </label>
            <input
              id="custom-accent-picker"
              type="color"
              :value="store.activeAccentHex"
              class="size-8 cursor-pointer rounded border border-(--border-default) bg-transparent p-0.5"
              @input="onCustomHexChange(($event.target as HTMLInputElement).value)"
            />
            <UInput
              :model-value="customHexInput"
              placeholder="#2563EB"
              size="sm"
              class="w-32 font-mono"
              aria-label="Custom hex color code"
              @update:model-value="onCustomHexChange(String($event ?? ''))"
            />
          </div>
        </section>

        <!-- Neutral Scale -->
        <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Neutral Color</h2>
          <div class="mt-3 flex flex-wrap gap-2">
            <UButton
              v-for="n in neutrals"
              :key="n.value"
              size="sm"
              :variant="store.neutral === n.value ? 'solid' : 'outline'"
              color="neutral"
              @click="setNeutral(n.value)"
            >
              {{ n.label }}
            </UButton>
          </div>
        </section>

        <!-- Typography & Radius -->
        <section
          class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-5"
        >
          <div>
            <h2 class="text-sm font-semibold text-(--fg-primary)">Font Family</h2>
            <div class="mt-3 grid grid-cols-3 gap-2">
              <UButton
                v-for="font in fonts"
                :key="font"
                size="sm"
                :variant="store.font === font ? 'solid' : 'outline'"
                color="neutral"
                class="justify-center"
                @click="setFont(font)"
              >
                {{ font }}
              </UButton>
            </div>
          </div>

          <div>
            <h2 class="text-sm font-semibold text-(--fg-primary)">Border Radius</h2>
            <div class="mt-3 grid grid-cols-5 gap-2">
              <UButton
                v-for="r in radii"
                :key="r.value"
                size="sm"
                :variant="store.radius === r.value ? 'solid' : 'outline'"
                color="neutral"
                class="justify-center"
                @click="setRadius(r.value)"
              >
                {{ r.label }}
              </UButton>
            </div>
          </div>
        </section>

        <!-- Density & Sidebar -->
        <section
          class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-5"
        >
          <div>
            <h2 class="text-sm font-semibold text-(--fg-primary)">Layout Density</h2>
            <div class="mt-3 grid grid-cols-3 gap-2">
              <UButton
                v-for="d in densities"
                :key="d.value"
                size="sm"
                :variant="store.density === d.value ? 'solid' : 'outline'"
                color="neutral"
                class="justify-center"
                @click="setDensity(d.value)"
              >
                {{ d.label }}
              </UButton>
            </div>
          </div>

          <div>
            <h2 class="text-sm font-semibold text-(--fg-primary)">Sidebar Appearance</h2>
            <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <UButton
                v-for="s in sidebarStyles"
                :key="s.value"
                size="sm"
                :variant="store.sidebarStyle === s.value ? 'solid' : 'outline'"
                color="neutral"
                class="justify-center"
                @click="setSidebarStyle(s.value)"
              >
                {{ s.label }}
              </UButton>
            </div>
          </div>
        </section>
      </div>

      <!-- Live Preview -->
      <div class="lg:col-span-5">
        <div class="lg:sticky lg:top-6">
          <AppearancePreviewCard />
        </div>
      </div>
    </div>
  </div>
</template>
