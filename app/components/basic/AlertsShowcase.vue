<script setup lang="ts">
type AlertColor = 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info' | 'neutral'

interface AlertItem {
  id: string
  label: string
  color: AlertColor
  icon: string
  visible?: boolean
}

const baseAlerts: AlertItem[] = [
  { id: 'primary', label: 'primary', color: 'primary', icon: 'i-lucide-sparkles' },
  { id: 'secondary', label: 'secondary', color: 'secondary', icon: 'i-lucide-pencil' },
  { id: 'success', label: 'success', color: 'success', icon: 'i-lucide-check' },
  { id: 'danger', label: 'danger', color: 'error', icon: 'i-lucide-bell' },
  { id: 'warning', label: 'warning', color: 'warning', icon: 'i-lucide-alert-circle' },
  { id: 'info', label: 'info', color: 'info', icon: 'i-lucide-alert-triangle' },
  { id: 'light', label: 'light', color: 'neutral', icon: 'i-lucide-clock' },
  { id: 'dark', label: 'dark', color: 'neutral', icon: 'i-lucide-moon' },
]

// Interactive state for Dismissing Alerts
const dismissingAlerts = ref<AlertItem[]>(baseAlerts.map((item) => ({ ...item, visible: true })))

// Interactive state for Outline Alerts
const outlineAlerts = ref<AlertItem[]>(baseAlerts.map((item) => ({ ...item, visible: true })))

function resetDismissingAlerts() {
  dismissingAlerts.value = dismissingAlerts.value.map((a) => ({ ...a, visible: true }))
}

function resetOutlineAlerts() {
  outlineAlerts.value = outlineAlerts.value.map((a) => ({ ...a, visible: true }))
}

// Helper for "light" vs "dark" neutral styling overrides in Nuxt UI
function getNeutralOverride(id: string, variant: 'subtle' | 'solid' | 'outline') {
  if (id === 'light') {
    if (variant === 'solid') return 'bg-gray-100 text-gray-800 ring-gray-200'
    if (variant === 'outline') return 'bg-transparent text-gray-500 ring-gray-200'
    return 'bg-gray-50/80 text-gray-700 ring-gray-200/80'
  }
  if (id === 'dark') {
    if (variant === 'solid') return 'bg-gray-900 text-white ring-gray-900'
    if (variant === 'outline') return 'bg-transparent text-gray-800 ring-gray-400'
    return 'bg-gray-300/80 text-gray-900 ring-gray-400/80'
  }
  return ''
}
</script>

<template>
  <div class="space-y-6">
    <!-- 2-Column Grid for Alert Variants -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <!-- 1. Default Alerts -->
      <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs">
        <div class="border-b border-(--border-default) px-5 py-4">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Default Alerts</h2>
        </div>
        <div class="space-y-3 p-5">
          <UAlert
            v-for="item in baseAlerts"
            :key="`default-${item.id}`"
            :color="item.color"
            variant="subtle"
            :title="`A simple ${item.label} alert — check it out!`"
            :class="getNeutralOverride(item.id, 'subtle')"
          />
        </div>
      </div>

      <!-- 2. Dismissing Alerts -->
      <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs">
        <div class="flex items-center justify-between border-b border-(--border-default) px-5 py-4">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Dismissing Alerts</h2>
          <UButton
            v-if="dismissingAlerts.some((a) => !a.visible)"
            size="xs"
            variant="ghost"
            color="neutral"
            @click="resetDismissingAlerts"
          >
            Reset
          </UButton>
        </div>
        <div class="space-y-3 p-5">
          <template v-for="item in dismissingAlerts" :key="`dismiss-${item.id}`">
            <UAlert
              v-if="item.visible"
              :color="item.color"
              variant="subtle"
              :title="`A simple ${item.label} alert — check it out!`"
              :class="getNeutralOverride(item.id, 'subtle')"
              close
              @update:open="item.visible = false"
            />
          </template>
        </div>
      </div>

      <!-- 3. Alerts Link Color -->
      <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs">
        <div class="border-b border-(--border-default) px-5 py-4">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Alerts Link Color</h2>
        </div>
        <div class="space-y-3 p-5">
          <UAlert
            v-for="item in baseAlerts"
            :key="`link-${item.id}`"
            :color="item.color"
            variant="subtle"
            :class="getNeutralOverride(item.id, 'subtle')"
          >
            <template #title>
              A simple {{ item.label }} alert with
              <a href="#" class="font-bold underline hover:opacity-80" @click.prevent>
                an example link </a
              >. Give it a click if you like.
            </template>
          </UAlert>
        </div>
      </div>

      <!-- 4. Outline Alerts -->
      <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs">
        <div class="flex items-center justify-between border-b border-(--border-default) px-5 py-4">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Outline Alerts</h2>
          <UButton
            v-if="outlineAlerts.some((a) => !a.visible)"
            size="xs"
            variant="ghost"
            color="neutral"
            @click="resetOutlineAlerts"
          >
            Reset
          </UButton>
        </div>
        <div class="space-y-3 p-5">
          <template v-for="item in outlineAlerts" :key="`outline-${item.id}`">
            <UAlert
              v-if="item.visible"
              :color="item.color"
              variant="outline"
              :icon="item.icon"
              :title="`A simple ${item.label} alert — check it out!`"
              :class="getNeutralOverride(item.id, 'outline')"
              close
              @update:open="item.visible = false"
            />
          </template>
        </div>
      </div>

      <!-- 5. Solid Color Alerts (Requested Addition) -->
      <div
        class="rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs lg:col-span-2"
      >
        <div class="border-b border-(--border-default) px-5 py-4">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Solid Color Alerts</h2>
        </div>
        <div class="grid grid-cols-1 gap-3 p-5 md:grid-cols-2">
          <UAlert
            v-for="item in baseAlerts"
            :key="`solid-${item.id}`"
            :color="item.color"
            variant="solid"
            :icon="item.icon"
            :title="`A simple ${item.label} solid alert — check it out!`"
            :class="getNeutralOverride(item.id, 'solid')"
          />
        </div>
      </div>
    </div>

    <!-- 6. Additional Content (Full-Width Card) -->
    <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs">
      <div class="border-b border-(--border-default) px-5 py-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Additional Content</h2>
      </div>
      <div class="p-5">
        <UAlert color="primary" variant="subtle">
          <template #title>
            <span class="text-base font-semibold">Well done!</span>
          </template>
          <template #description>
            <p class="mt-1">
              Aww yeah, you successfully read this important alert message. This example text is
              going to run a bit longer so that you can see how spacing within an alert works with
              this kind of content.
            </p>
            <hr class="my-3 border-current/20" />
            <p>
              Whenever you need to, be sure to use margin utilities to keep things nice and tidy.
            </p>
          </template>
        </UAlert>
      </div>
    </div>
  </div>
</template>
