<script setup lang="ts">
const { palettes, store, setPalette, setColorMode } = useThemeEngine()

const modes = [
  { value: 'light' as const, label: 'Light', icon: 'i-lucide-sun' },
  { value: 'dark' as const, label: 'Dark', icon: 'i-lucide-moon' },
  { value: 'system' as const, label: 'System', icon: 'i-lucide-monitor' },
]
</script>

<template>
  <UPopover>
    <UButton
      variant="ghost"
      color="neutral"
      icon="i-lucide-palette"
      aria-label="Theme and color mode switcher"
    />

    <template #content>
      <div class="w-84 space-y-4 p-4">
        <div>
          <p class="mb-2 text-xs font-medium text-(--fg-muted) uppercase">Mode</p>
          <div class="grid grid-cols-3 gap-1.5">
            <UButton
              v-for="mode in modes"
              :key="mode.value"
              size="xs"
              :variant="store.colorMode === mode.value ? 'solid' : 'outline'"
              color="neutral"
              :icon="mode.icon"
              @click="setColorMode(mode.value)"
            >
              {{ mode.label }}
            </UButton>
          </div>
        </div>

        <div>
          <p class="mb-2 text-xs font-medium text-(--fg-muted) uppercase">Palette</p>
          <div class="grid grid-cols-3 gap-1.5">
            <button
              v-for="palette in palettes"
              :key="palette.id"
              type="button"
              class="flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-left text-xs transition-colors"
              :class="
                store.paletteId === palette.id
                  ? 'border-(--fg-primary) bg-(--bg-subtle) font-medium text-(--fg-primary)'
                  : 'border-(--border-default) text-(--fg-muted) hover:border-(--border-strong)'
              "
              @click="setPalette(palette.id)"
            >
              <span
                class="size-3 shrink-0 rounded-full"
                :style="{ backgroundColor: palette.hex }"
              />
              <span class="truncate">{{ palette.name }}</span>
            </button>
          </div>
        </div>
      </div>
    </template>
  </UPopover>
</template>
