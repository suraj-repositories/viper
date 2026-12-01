<script setup lang="ts">
type TabKey = 'overview' | 'members' | 'settings'

interface TabConfig {
  key: TabKey
  label: string
  copy: string
}

const tabs: TabConfig[] = [
  {
    key: 'overview',
    label: 'Overview',
    copy: 'Workspace metrics, live system uptime, and recent deployment milestones summarized in a single view.',
  },
  {
    key: 'members',
    label: 'Members',
    copy: 'Review active team seats, assign access permissions, and send or revoke workspace invitations.',
  },
  {
    key: 'settings',
    label: 'Settings',
    copy: 'Configure workspace preferences, outgoing webhook endpoints, and log retention policies.',
  },
]

// Preserved base tab state
const activeTab = ref<TabKey>('overview')

// Independent states for each variant card on the page
const defaultTab = ref<TabKey>('overview')
const pillTab = ref<TabKey>('overview')
const pillJustifyTab = ref<TabKey>('overview')
const navJustifyTab = ref<TabKey>('overview')
const verticalLeftTab = ref<TabKey>('overview')
const verticalRightTab = ref<TabKey>('overview')
const underlineTab = ref<TabKey>('overview')

function getPanelText(key: TabKey) {
  return tabs.find((t) => t.key === key)?.copy ?? ''
}
</script>

<template>
  <div class="space-y-6">
    <!-- Preserved Base Tabs Block -->
    <div
      class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 shadow-xs"
    >
      <div class="flex gap-4 border-b border-(--border-default)">
        <button
          v-for="tab in ['overview', 'members', 'settings'] as const"
          :key="tab"
          type="button"
          class="border-b-2 pb-2.5 text-xs font-medium capitalize transition-colors"
          :class="
            activeTab === tab
              ? 'border-primary text-primary'
              : 'border-transparent text-(--fg-muted) hover:text-(--fg-primary)'
          "
          @click="activeTab = tab"
        >
          {{ tab }}
        </button>
      </div>
      <div class="rounded-lg bg-(--bg-elevated) p-4 text-xs text-(--fg-secondary)">
        <p v-if="activeTab === 'overview'">
          Overview panel: workspace metrics, uptime, and recent releases.
        </p>
        <p v-else-if="activeTab === 'members'">
          Members panel: manage active team seats, roles, and invitations.
        </p>
        <p v-else>Settings panel: configure workspace preferences, webhooks, and retention.</p>
      </div>
    </div>

    <!-- 2-Column Showcase Grid Matching Image -->
    <div class="grid gap-6 lg:grid-cols-2">
      <!-- 1. Default Tabs -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Default Tabs</h2>
        </div>
        <div class="space-y-4 p-5">
          <div class="flex items-end gap-1 border-b border-(--border-default)">
            <button
              v-for="tab in tabs.slice(0, 3)"
              :key="`default-${tab.key}`"
              type="button"
              class="-mb-px rounded-t-md border px-3.5 py-2 text-xs font-medium transition-colors"
              :class="
                defaultTab === tab.key
                  ? 'border-(--border-default) border-b-(--bg-surface) bg-(--bg-surface) text-(--fg-primary)'
                  : 'border-transparent text-(--fg-secondary) hover:text-(--fg-primary)'
              "
              @click="defaultTab = tab.key"
            >
              {{ tab.label }}
            </button>
          </div>
          <p class="text-xs leading-relaxed text-(--fg-muted)">
            {{ getPanelText(defaultTab) }}
          </p>
        </div>
      </div>

      <!-- 2. Nav Pills -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Nav Pills</h2>
        </div>
        <div class="space-y-4 p-5">
          <div class="flex flex-wrap gap-2">
            <button
              v-for="tab in tabs.slice(0, 3)"
              :key="`pill-${tab.key}`"
              type="button"
              class="rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors"
              :class="
                pillTab === tab.key
                  ? 'bg-primary text-white shadow-2xs'
                  : 'text-(--fg-secondary) hover:bg-(--bg-elevated) hover:text-(--fg-primary)'
              "
              @click="pillTab = tab.key"
            >
              {{ tab.label }}
            </button>
          </div>
          <p class="text-xs leading-relaxed text-(--fg-muted)">
            {{ getPanelText(pillTab) }}
          </p>
        </div>
      </div>

      <!-- 3. Nav Pills Justify -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Nav Pills Justify</h2>
        </div>
        <div class="space-y-4 p-5">
          <div class="grid grid-cols-3 overflow-hidden rounded-md bg-(--bg-elevated)">
            <button
              v-for="tab in tabs.slice(0, 3)"
              :key="`pill-just-${tab.key}`"
              type="button"
              class="px-3 py-2 text-center text-xs font-medium transition-colors"
              :class="
                pillJustifyTab === tab.key
                  ? 'bg-primary text-white'
                  : 'text-(--fg-secondary) hover:text-(--fg-primary)'
              "
              @click="pillJustifyTab = tab.key"
            >
              {{ tab.label }}
            </button>
          </div>
          <p class="text-xs leading-relaxed text-(--fg-muted)">
            {{ getPanelText(pillJustifyTab) }}
          </p>
        </div>
      </div>

      <!-- 4. Nav Tabs Justify -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Nav Tabs Justify</h2>
        </div>
        <div class="space-y-4 p-5">
          <div class="grid grid-cols-3 border-b border-(--border-default)">
            <button
              v-for="tab in tabs.slice(0, 3)"
              :key="`nav-just-${tab.key}`"
              type="button"
              class="-mb-px rounded-t-md border px-3 py-2 text-center text-xs font-medium transition-colors"
              :class="
                navJustifyTab === tab.key
                  ? 'border-(--border-default) border-b-(--bg-surface) bg-(--bg-surface) text-(--fg-primary)'
                  : 'border-transparent text-(--fg-secondary) hover:text-(--fg-primary)'
              "
              @click="navJustifyTab = tab.key"
            >
              {{ tab.label }}
            </button>
          </div>
          <p class="text-xs leading-relaxed text-(--fg-muted)">
            {{ getPanelText(navJustifyTab) }}
          </p>
        </div>
      </div>

      <!-- 5. Tabs Vertical Left -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Tabs Vertical Left</h2>
        </div>
        <div class="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
          <div class="flex w-full shrink-0 flex-col gap-1 sm:w-28">
            <button
              v-for="tab in tabs"
              :key="`v-left-${tab.key}`"
              type="button"
              class="rounded-md px-3.5 py-2 text-left text-xs font-medium transition-colors"
              :class="
                verticalLeftTab === tab.key
                  ? 'bg-primary text-white'
                  : 'text-(--fg-secondary) hover:bg-(--bg-elevated) hover:text-(--fg-primary)'
              "
              @click="verticalLeftTab = tab.key"
            >
              {{ tab.label }}
            </button>
          </div>
          <p class="text-xs leading-relaxed text-(--fg-muted)">
            {{ getPanelText(verticalLeftTab) }}
          </p>
        </div>
      </div>

      <!-- 6. Tabs Vertical Right -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Tabs Vertical Right</h2>
        </div>
        <div class="flex flex-col-reverse gap-4 p-5 sm:flex-row sm:items-start">
          <p class="flex-1 text-xs leading-relaxed text-(--fg-muted)">
            {{ getPanelText(verticalRightTab) }}
          </p>
          <div class="flex w-full shrink-0 flex-col gap-1 sm:w-28">
            <button
              v-for="tab in tabs"
              :key="`v-right-${tab.key}`"
              type="button"
              class="rounded-md px-3.5 py-2 text-left text-xs font-medium transition-colors"
              :class="
                verticalRightTab === tab.key
                  ? 'bg-primary text-white'
                  : 'text-(--fg-secondary) hover:bg-(--bg-elevated) hover:text-(--fg-primary)'
              "
              @click="verticalRightTab = tab.key"
            >
              {{ tab.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- 7. Underline Tabs -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Underline Tabs</h2>
        </div>
        <div class="space-y-4 p-5">
          <div class="flex gap-5 border-b border-(--border-default)">
            <button
              v-for="tab in tabs.slice(0, 3)"
              :key="`underline-${tab.key}`"
              type="button"
              class="-mb-px border-b-2 pb-2 text-xs font-medium transition-colors"
              :class="
                underlineTab === tab.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-(--fg-secondary) hover:text-(--fg-primary)'
              "
              @click="underlineTab = tab.key"
            >
              {{ tab.label }}
            </button>
          </div>
          <p class="text-xs leading-relaxed text-(--fg-muted)">
            {{ getPanelText(underlineTab) }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
