<script setup lang="ts">
import viperConfig, { type ViperNavItem } from '~~/viper.config'

const route = useRoute()
const authStore = useAuthStore()
const appStore = useAppStore()
const { store: themeStore } = useThemeEngine()

const commandPaletteOpen = ref(false)
const shortcutsModalOpen = ref(false)
const isFullscreen = ref(false)

const { data: notifRes, refresh: refreshNotifications } = useFetch<{
  success: boolean
  data: {
    items: Array<{
      id: string
      title: string
      message: string
      type?: 'info' | 'success' | 'warning' | 'error' | 'security'
      link?: string | null
      readAt?: string | null
      createdAt: string
    }>
  }
}>('/api/notifications', {
  query: { limit: 10 },
  immediate: false,
})

async function markNotificationRead(id: string) {
  if (id.startsWith('demo-notif-')) {
    const item = notifRes.value?.data?.items?.find((n) => n.id === id)
    if (item) item.readAt = new Date().toISOString()
    return
  }
  await $fetch(`/api/notifications/${id}/read`, { method: 'PATCH' })
  await refreshNotifications()
}

async function markAllNotificationsRead() {
  const hasOnlyDemo = notifRes.value?.data?.items?.every((n) => n.id.startsWith('demo-notif-'))
  if (hasOnlyDemo && notifRes.value?.data?.items) {
    const now = new Date().toISOString()
    for (const item of notifRes.value.data.items) {
      item.readAt = now
    }
    return
  }
  await $fetch('/api/notifications/read-all', { method: 'POST' })
  await refreshNotifications()
}

let notifSource: EventSource | null = null

onMounted(() => {
  if (authStore.isAuthenticated) {
    refreshNotifications()
    if (typeof EventSource !== 'undefined') {
      notifSource = new EventSource('/api/notifications/stream')
      notifSource.onmessage = () => {
        refreshNotifications()
      }
    }
  }
})

onBeforeUnmount(() => {
  notifSource?.close()
})

const openGroups = reactive<Record<string, boolean>>({
  main: true,
  pages: true,
  apps: true,
  general: true,
  admin: true,
  settings: true,
})

const openSubmenus = reactive<Record<string, boolean>>({
  Dashboard: true,
})

const isIconsOnly = computed(
  () => appStore.sidebarCollapsed || themeStore.sidebarStyle === 'icons-only',
)

function filterByPermission(items: ViperNavItem[]): ViperNavItem[] {
  return items
    .filter((item) => !item.permission || authStore.hasPermission(item.permission))
    .map((item) =>
      item.children ? { ...item, children: filterByPermission(item.children) } : item,
    )
}

const navGroups = computed(() =>
  [
    { key: 'main', label: 'Menu', items: filterByPermission(viperConfig.navigation.main) },
    { key: 'pages', label: 'Pages', items: filterByPermission(viperConfig.navigation.pages) },
    { key: 'apps', label: 'Apps', items: filterByPermission(viperConfig.navigation.apps) },
    {
      key: 'general',
      label: 'General',
      items: filterByPermission(viperConfig.navigation.general),
    },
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

const userDisplayName = computed(
  () => authStore.profile?.fullName || authStore.user?.username || 'User',
)

const userMenuItems = computed(() => [
  [
    {
      label: userDisplayName.value,
      description: authStore.user?.email || '',
      type: 'label' as const,
    },
  ],
  [
    { label: 'Profile', icon: 'i-lucide-user', to: '/settings/profile' },
    { label: 'Security', icon: 'i-lucide-lock', to: '/settings/security' },
    { label: 'Appearance', icon: 'i-lucide-palette', to: '/settings/appearance' },
  ],
  [
    {
      label: 'Sign Out',
      icon: 'i-lucide-log-out',
      color: 'error' as const,
      onSelect: () => authStore.logout(),
    },
  ],
])

function isRouteActive(to?: string): boolean {
  if (!to) return false
  if (to === '/dashboard') {
    return route.path === '/dashboard'
  }
  return route.path === to || route.path.startsWith(`${to}/`)
}

function isItemActive(item: ViperNavItem): boolean {
  if (item.to && isRouteActive(item.to)) return true
  return Boolean(item.children?.some((child) => isRouteActive(child.to)))
}

function toggleGroup(key: string) {
  openGroups[key] = !openGroups[key]
}

function toggleSubmenu(label: string) {
  openSubmenus[label] = !openSubmenus[label]
}

function handleNavAction(item: ViperNavItem) {
  if (item.action === 'logout') {
    authStore.logout()
  }
}

function handleMobileNavAction(item: ViperNavItem) {
  handleNavAction(item)
  appStore.setMobileSidebarOpen(false)
}

async function toggleFullscreen() {
  if (!import.meta.client) return
  if (!document.fullscreenElement) {
    await document.documentElement.requestFullscreen()
    isFullscreen.value = true
  } else {
    await document.exitFullscreen()
    isFullscreen.value = false
  }
}

function onGlobalKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  const isTyping =
    target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable

  if (isTyping) return

  if (event.key === '[' && !event.metaKey && !event.ctrlKey) {
    event.preventDefault()
    appStore.toggleSidebar()
  } else if (event.key === '?' && !event.metaKey && !event.ctrlKey) {
    event.preventDefault()
    shortcutsModalOpen.value = !shortcutsModalOpen.value
  }
}

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
})
</script>

<template>
  <div class="flex min-h-screen w-full overflow-x-hidden bg-(--bg-surface) text-(--fg-primary)">
    <!-- Desktop Sidebar -->
    <aside
      class="fixed inset-y-0 left-0 z-30 hidden shrink-0 flex-col border-r border-(--border-default) bg-(--bg-elevated) transition-all duration-200 lg:flex"
      :class="isIconsOnly ? 'w-16' : 'w-64'"
    >
      <div class="flex h-14 items-center justify-between border-b border-(--border-default) px-3">
        <NuxtLink to="/dashboard" class="flex items-center gap-3 overflow-hidden">
          <img src="/favicon.svg" alt="DropX" class="size-8 shrink-0 object-contain" />

          <div v-if="!isIconsOnly" class="flex flex-col leading-tight">
            <span class="truncate text-sm font-bold text-slate-900 dark:text-white">
              {{ viperConfig.app.name }} Admin
            </span>

            <span class="text-[9px] font-bold tracking-wider text-slate-500 uppercase">
              by ORANBYTE
            </span>
          </div>
        </NuxtLink>

        <UButton
          v-if="!isIconsOnly"
          variant="ghost"
          color="neutral"
          size="xs"
          icon="i-lucide-chevrons-up-down"
          aria-label="Workspace selector"
        />
      </div>

      <!-- Navigation Groups -->
      <nav
        class="sidebar-scroll flex-1 space-y-4 overflow-y-auto"
        :class="isIconsOnly ? 'px-2 py-3' : 'p-3'"
        aria-label="Dashboard navigation"
      >
        <div v-for="group in navGroups" :key="group.key" class="space-y-1">
          <button
            v-if="!isIconsOnly"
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

          <ul v-show="isIconsOnly || openGroups[group.key]" class="space-y-1">
            <li v-for="item in group.items" :key="item.label">
              <!-- Parent item with nested children -->
              <template v-if="item.children?.length">
                <button
                  type="button"
                  class="flex items-center rounded-lg text-xs font-medium transition-colors"
                  :class="[
                    isItemActive(item)
                      ? 'bg-(--bg-subtle) text-primary'
                      : 'text-(--fg-muted) hover:bg-(--bg-subtle)/60 hover:text-(--fg-primary)',
                    isIconsOnly
                      ? 'mx-auto size-10 justify-center p-0'
                      : 'w-full justify-between gap-2 px-2.5 py-2',
                  ]"
                  :title="isIconsOnly ? item.label : undefined"
                  @click="toggleSubmenu(item.label)"
                >
                  <span
                    class="flex min-w-0 items-center"
                    :class="isIconsOnly ? 'justify-center' : 'gap-2.5'"
                  >
                    <UIcon v-if="item.icon" :name="item.icon" class="size-4 shrink-0" />
                    <span v-if="!isIconsOnly" class="truncate">{{ item.label }}</span>
                  </span>
                  <UIcon
                    v-if="!isIconsOnly"
                    :name="
                      openSubmenus[item.label] || isItemActive(item)
                        ? 'i-lucide-chevron-down'
                        : 'i-lucide-chevron-right'
                    "
                    class="size-3.5 shrink-0"
                  />
                </button>

                <ul
                  v-if="!isIconsOnly"
                  v-show="openSubmenus[item.label] || isItemActive(item)"
                  class="mt-0.5 space-y-0.5 pl-7"
                >
                  <li v-for="child in item.children" :key="child.label">
                    <button
                      v-if="child.action"
                      type="button"
                      class="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-(--fg-muted) transition-colors hover:bg-(--bg-subtle)/60 hover:text-(--fg-primary)"
                      @click="handleNavAction(child)"
                    >
                      {{ child.label }}
                    </button>
                    <NuxtLink
                      v-else-if="child.to"
                      :to="child.to"
                      class="flex items-center rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors"
                      :class="
                        isRouteActive(child.to)
                          ? 'text-primary bg-(--bg-subtle)/80'
                          : 'text-(--fg-muted) hover:bg-(--bg-subtle)/60 hover:text-(--fg-primary)'
                      "
                    >
                      <span class="truncate">{{ child.label }}</span>
                    </NuxtLink>
                  </li>
                </ul>
              </template>

              <!-- Direct link item -->
              <NuxtLink
                v-else-if="item.to"
                :to="item.to"
                class="flex items-center rounded-lg text-xs font-medium transition-colors"
                :class="[
                  isRouteActive(item.to)
                    ? 'bg-(--bg-subtle) text-primary'
                    : 'text-(--fg-muted) hover:bg-(--bg-subtle)/60 hover:text-(--fg-primary)',
                  isIconsOnly ? 'mx-auto size-10 justify-center p-0' : 'gap-2.5 px-2.5 py-2',
                ]"
                :title="isIconsOnly ? item.label : undefined"
              >
                <UIcon v-if="item.icon" :name="item.icon" class="size-4 shrink-0" />
                <span v-if="!isIconsOnly" class="truncate">{{ item.label }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </nav>

      <!-- Sidebar Footer User Profile -->
      <div class="border-t border-(--border-default) p-3">
        <UDropdownMenu
          :items="userMenuItems"
          :content="{ align: 'start', side: 'top' }"
          :ui="{ content: 'min-w-64', item: 'px-2.5 py-2' }"
        >
          <button
            type="button"
            class="flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors hover:bg-(--bg-subtle)"
            :class="isIconsOnly ? 'justify-center' : ''"
          >
            <AppAvatar
              :src="authStore.profile?.avatarUrl"
              :name="userDisplayName"
              size="sm"
              status="online"
            />
            <div v-if="!isIconsOnly" class="min-w-0 flex-1">
              <p class="truncate text-xs font-medium text-(--fg-primary)">
                {{ userDisplayName }}
              </p>
              <p class="truncate text-[11px] text-(--fg-muted)">
                {{ authStore.user?.email || 'Account' }}
              </p>
            </div>
            <UIcon
              v-if="!isIconsOnly"
              name="i-lucide-chevrons-up-down"
              class="size-3.5 shrink-0 text-(--fg-muted)"
            />
          </button>
        </UDropdownMenu>
      </div>
    </aside>

    <!-- Mobile Slide-Over Drawer -->
    <AppDrawer v-model:open="appStore.mobileSidebarOpen" :title="viperConfig.app.name" side="left">
      <nav class="space-y-4" aria-label="Mobile navigation">
        <div v-for="group in navGroups" :key="group.key" class="space-y-1">
          <p class="px-2 text-[11px] font-medium tracking-wider text-(--fg-muted) uppercase">
            {{ group.label }}
          </p>
          <ul class="space-y-0.5">
            <li v-for="item in group.items" :key="item.label">
              <template v-if="item.children?.length">
                <button
                  type="button"
                  class="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-(--fg-muted) hover:bg-(--bg-subtle)/60 hover:text-(--fg-primary)"
                  @click="toggleSubmenu(item.label)"
                >
                  <span class="flex items-center gap-2.5">
                    <UIcon v-if="item.icon" :name="item.icon" class="size-4 shrink-0" />
                    <span>{{ item.label }}</span>
                  </span>
                  <UIcon
                    :name="
                      openSubmenus[item.label] ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'
                    "
                    class="size-3.5"
                  />
                </button>
                <ul v-show="openSubmenus[item.label]" class="mt-0.5 space-y-0.5 pl-7">
                  <li v-for="child in item.children" :key="child.label">
                    <button
                      v-if="child.action"
                      type="button"
                      class="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-(--fg-muted)"
                      @click="handleMobileNavAction(child)"
                    >
                      {{ child.label }}
                    </button>
                    <NuxtLink
                      v-else-if="child.to"
                      :to="child.to"
                      class="flex items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-(--fg-muted)"
                      @click="appStore.setMobileSidebarOpen(false)"
                    >
                      {{ child.label }}
                    </NuxtLink>
                  </li>
                </ul>
              </template>
              <NuxtLink
                v-else-if="item.to"
                :to="item.to"
                class="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors"
                :class="
                  isRouteActive(item.to)
                    ? 'bg-(--bg-subtle) text-(--fg-primary)'
                    : 'text-(--fg-muted) hover:bg-(--bg-subtle)/60 hover:text-(--fg-primary)'
                "
                @click="appStore.setMobileSidebarOpen(false)"
              >
                <UIcon v-if="item.icon" :name="item.icon" class="size-4 shrink-0" />
                <span>{{ item.label }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </nav>
    </AppDrawer>

    <!-- Main Area -->
    <div
      class="flex min-w-0 flex-1 flex-col transition-all duration-200"
      :class="isIconsOnly ? 'lg:pl-16' : 'lg:pl-64'"
    >
      <header
        class="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-(--border-default) bg-(--bg-surface)/90 px-4 backdrop-blur"
      >
        <div class="flex items-center gap-2">
          <UButton
            variant="ghost"
            color="neutral"
            size="sm"
            icon="i-lucide-menu"
            class="lg:hidden"
            aria-label="Open mobile navigation"
            @click="appStore.setMobileSidebarOpen(true)"
          />
          <UButton
            variant="ghost"
            color="neutral"
            size="sm"
            icon="i-lucide-panel-left"
            class="hidden lg:inline-flex"
            aria-label="Toggle sidebar"
            @click="appStore.toggleSidebar()"
          />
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
          <AppNotificationCenter
            :notifications="notifRes?.data?.items ?? []"
            @mark-read="markNotificationRead"
            @mark-all-read="markAllNotificationsRead"
          />
          <AppThemeSelector />
          <UButton
            variant="ghost"
            color="neutral"
            size="sm"
            :icon="isFullscreen ? 'i-lucide-minimize-2' : 'i-lucide-maximize-2'"
            aria-label="Toggle fullscreen"
            @click="toggleFullscreen"
          />
          <UButton
            variant="ghost"
            color="neutral"
            size="sm"
            icon="i-lucide-keyboard"
            aria-label="Keyboard shortcuts"
            @click="shortcutsModalOpen = true"
          />
          <UDropdownMenu
            :items="userMenuItems"
            :content="{ align: 'end' }"
            :ui="{ content: 'min-w-54', item: 'px-2.5 py-2' }"
          >
            <UButton variant="ghost" color="neutral" size="xs" class="px-1.5">
              <AppAvatar :src="authStore.profile?.avatarUrl" :name="userDisplayName" size="xs" />
            </UButton>
          </UDropdownMenu>
        </div>
      </header>

      <main class="min-w-0 flex-1 p-4 sm:p-5">
        <slot />
      </main>
    </div>

    <AppCommandPalette v-model:open="commandPaletteOpen" />

    <AppModal
      v-model:open="shortcutsModalOpen"
      title="Keyboard Shortcuts"
      description="Navigate faster using keyboard shortcuts."
      size="sm"
    >
      <div class="space-y-3 text-sm">
        <div class="flex items-center justify-between">
          <span class="text-(--fg-muted)">Command Palette</span>
          <UKbd>Ctrl / Cmd + K</UKbd>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-(--fg-muted)">Toggle Sidebar</span>
          <UKbd>[</UKbd>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-(--fg-muted)">Keyboard Shortcuts</span>
          <UKbd>?</UKbd>
        </div>
      </div>
    </AppModal>
  </div>
</template>
