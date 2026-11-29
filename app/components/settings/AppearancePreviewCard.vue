<script setup lang="ts">
const { store } = useThemeEngine()

const paddingClass = computed(() => {
  if (store.density === 'compact') return 'p-3 gap-2'
  if (store.density === 'spacious') return 'p-6 gap-4'
  return 'p-4 gap-3'
})

const sidebarClass = computed(() => {
  if (store.sidebarStyle === 'tinted') return 'bg-(--bg-subtle) border-r border-(--border-default)'
  if (store.sidebarStyle === 'bordered')
    return 'bg-(--bg-surface) border-r-2 border-(--border-strong)'
  return 'bg-(--bg-elevated) border-r border-(--border-default)'
})
</script>

<template>
  <div
    class="overflow-hidden border border-(--border-default) bg-(--bg-surface)"
    :style="{
      borderRadius: 'var(--viper-radius)',
      fontFamily: 'var(--font-sans)',
    }"
  >
    <div
      class="flex items-center justify-between border-b border-(--border-default) bg-(--bg-elevated) px-4 py-2.5"
    >
      <div class="flex items-center gap-2">
        <UIcon name="i-lucide-eye" class="size-4 text-(--fg-muted)" />
        <span class="text-xs font-medium text-(--fg-primary)">Live Preview</span>
      </div>
      <span class="font-mono text-[11px] text-(--fg-muted)">
        {{ store.activePalette.name }} · {{ store.font }}
      </span>
    </div>

    <div class="grid min-h-64 grid-cols-12">
      <!-- Mini Sidebar -->
      <aside
        class="flex flex-col gap-2 p-3"
        :class="[
          sidebarClass,
          store.sidebarStyle === 'icons-only' ? 'col-span-2 items-center' : 'col-span-4',
        ]"
      >
        <div class="flex items-center gap-2 pb-2">
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold"
            :style="{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }"
          >
            V
          </span>
          <span v-if="store.sidebarStyle !== 'icons-only'" class="truncate text-xs font-semibold">
            Viper
          </span>
        </div>

        <div
          v-for="(item, index) in [
            { label: 'Dashboard', icon: 'i-lucide-layout-dashboard', active: true },
            { label: 'Users', icon: 'i-lucide-users', active: false },
            { label: 'Settings', icon: 'i-lucide-settings', active: false },
          ]"
          :key="item.label"
          class="flex items-center gap-2 px-2 py-1.5 text-xs"
          :style="{
            borderRadius: 'var(--viper-radius)',
            backgroundColor: item.active ? 'var(--accent)' : 'transparent',
            color: item.active ? 'var(--accent-fg)' : 'var(--fg-muted)',
          }"
          :data-index="index"
        >
          <UIcon :name="item.icon" class="size-3.5 shrink-0" />
          <span v-if="store.sidebarStyle !== 'icons-only'" class="truncate">{{ item.label }}</span>
        </div>
      </aside>

      <!-- Mini Content -->
      <div
        class="flex flex-col justify-between"
        :class="[paddingClass, store.sidebarStyle === 'icons-only' ? 'col-span-10' : 'col-span-8']"
      >
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-semibold text-(--fg-primary)">Overview</p>
              <p class="text-xs text-(--fg-muted)">Active workspace summary</p>
            </div>
            <AppStatusBadge status="active" />
          </div>

          <div
            class="border border-(--border-default) bg-(--bg-elevated) p-3"
            :style="{ borderRadius: 'var(--viper-radius)' }"
          >
            <span class="text-[11px] text-(--fg-muted)">Active Users</span>
            <div class="mt-1 flex items-baseline justify-between">
              <span class="font-mono text-lg font-semibold text-(--fg-primary)">2,480</span>
              <span class="text-[11px] font-medium text-(--status-success)">+12.4%</span>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            class="border border-(--border-default) bg-(--bg-surface) px-3 py-1.5 text-xs font-medium text-(--fg-primary)"
            :style="{ borderRadius: 'var(--viper-radius)' }"
          >
            Secondary
          </button>
          <button
            type="button"
            class="px-3 py-1.5 text-xs font-medium"
            :style="{
              borderRadius: 'var(--viper-radius)',
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-fg)',
            }"
          >
            Primary Action
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
