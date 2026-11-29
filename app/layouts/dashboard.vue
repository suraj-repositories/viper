<script setup lang="ts">
import viperConfig, { type ViperNavItem } from '~~/viper.config'

const route = useRoute()
const authStore = useAuthStore()
const appStore = useAppStore()

const commandPaletteOpen = ref(false)
const openGroups = reactive<Record<string, boolean>>({
  main: true,
  admin: true,
  settings: true,
})

function filterByPermission(items: ViperNavItem[]): ViperNavItem[] {
  return items.filter((item) => !item.permission || authStore.hasPermission(item.permission))
}

const navGroups = computed(() =>
  [
    { key: 'main', label: 'Workspace', items: filterByPermission(viperConfig.navigation.main) },
    {
      key: 'admin',
      label: 'Administration',
      items: filterByPermission(viperConfig.navigation.admin),
    },
    {
      key: 'settings',
      label: 'Settings',
      items: filterByPermission(viperConfig.navigation.settings),
    },
  ].filter((group) => group.items.length > 0),
)

function isRouteActive(to: string): boolean {
  if (to === '/dashboard') {
    return route.path === '/dashboard'
  }
  return route.path === to || route.path.startsWith(`${to}/`)
}

function toggleGroup(key: string) {
  openGroups[key] = !openGroups[key]
}
</script>

<template>
  <div class="flex min-h-screen bg-(--bg-surface) text-(--fg-primary)">
    <!-- Desktop Sidebar -->
    <aside
      class="hidden shrink-0 flex-col border-r border-(--border-default) bg-(--bg-elevated) transition-all duration-200 lg:flex"
      :class="appStore.sidebarCollapsed ? 'w-16' : 'w-64'"
    >
      <!-- Workspace Selector -->
      <div class="flex h-14 items-center justify-between border-b border-(--border-default) px-3">
        <NuxtLink to="/dashboard" class="flex items-center gap-2.5 overflow-hidden">
          <div
            class="flex size-8 shrink-0 items-center justify-center rounded-lg border border-(--border-default) bg-(--bg-surface)"
          >
            <UIcon :name="viperConfig.app.logoIcon" class="size-4 text-primary" />
          </div>
          <span v-if="!appStore.sidebarCollapsed" class="truncate text-sm font-semibold">
            {{ viperConfig.app.name }}
          </span>
        </NuxtLink>

        <UButton
          v-if="!appStore.sidebarCollapsed"
          variant="ghost"
          color="neutral"
          size="xs"
          icon="i-lucide-chevrons-up-down"
          aria-label="Workspace selector"
        />
      </div>

      <!-- Navigation Groups -->
      <nav class="flex-1 space-y-4 overflow-y-auto p-3" aria-label="Dashboard navigation">
        <div v-for="group in navGroups" :key="group.key" class="space-y-1">
          <button
            v-if="!appStore.sidebarCollapsed"
            type="button"
            class="flex w-full items-center justify-between px-2 py-1 text-[11px] font-medium tracking-wider text-(--fg-muted) uppercase hover:text-(--fg-primary)"
            @click="toggleGroup(group.key)"
          >
            <span>{{ group.label }}</span>
            <UIcon
              :name="openGroups[group.key] ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'"
              class="size-3.5"
            />
          </button>

          <ul v-show="appStore.sidebarCollapsed || openGroups[group.key]" class="space-y-0.5">
            <li v-for="item in group.items" :key="item.to">
              <NuxtLink
                :to="item.to"
                class="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors"
                :class="[
                  isRouteActive(item.to)
                    ? 'bg-(--bg-subtle) text-(--fg-primary)'
                    : 'text-(--fg-muted) hover:bg-(--bg-subtle)/60 hover:text-(--fg-primary)',
                  appStore.sidebarCollapsed ? 'justify-center px-0' : '',
                ]"
                :title="appStore.sidebarCollapsed ? item.label : undefined"
              >
                <UIcon :name="item.icon" class="size-4 shrink-0" />
                <span v-if="!appStore.sidebarCollapsed" class="truncate">{{ item.label }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </nav>
    </aside>

    <!-- Main Area -->
    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-(--border-default) bg-(--bg-surface)/90 px-4 backdrop-blur"
      >
        <div class="flex items-center gap-2">
          <UButton
            variant="ghost"
            color="neutral"
            size="sm"
            icon="i-lucide-panel-left"
            aria-label="Toggle sidebar"
            @click="appStore.toggleSidebar()"
          />
          <AppBreadcrumb class="hidden sm:flex" />
        </div>

        <div class="flex items-center gap-1.5">
          <UButton
            variant="outline"
            color="neutral"
            size="xs"
            icon="i-lucide-search"
            @click="commandPaletteOpen = true"
          >
            <span class="hidden sm:inline">Search</span>
            <UKbd size="sm" class="hidden sm:inline-flex">Ctrl+K</UKbd>
          </UButton>
          <AppNotificationCenter />
          <AppThemeSelector />
        </div>
      </header>

      <main class="flex-1 p-6">
        <slot />
      </main>
    </div>

    <AppCommandPalette v-model:open="commandPaletteOpen" />
  </div>
</template>
