<script setup lang="ts">
// Separate hover popover states so they never open together
const hoverPopoverOpen = ref(false)
const disabledHoverPopoverOpen = ref(false)
let hoverCloseTimer: ReturnType<typeof setTimeout> | null = null
let disabledHoverCloseTimer: ReturnType<typeof setTimeout> | null = null

function openHover(target: 'standard' | 'disabled') {
  if (target === 'standard') {
    if (hoverCloseTimer) clearTimeout(hoverCloseTimer)
    hoverPopoverOpen.value = true
  } else {
    if (disabledHoverCloseTimer) clearTimeout(disabledHoverCloseTimer)
    disabledHoverPopoverOpen.value = true
  }
}

function scheduleCloseHover(target: 'standard' | 'disabled') {
  if (target === 'standard') {
    if (hoverCloseTimer) clearTimeout(hoverCloseTimer)
    hoverCloseTimer = setTimeout(() => {
      hoverPopoverOpen.value = false
    }, 120)
  } else {
    if (disabledHoverCloseTimer) clearTimeout(disabledHoverCloseTimer)
    disabledHoverCloseTimer = setTimeout(() => {
      disabledHoverPopoverOpen.value = false
    }, 120)
  }
}

// Dismissible popover state
const dismissPopoverOpen = ref(false)

// Custom popover interactive form state
const workspaceName = ref('Viper Production')
const autoDeploy = ref(true)
</script>

<template>
  <div class="space-y-6">
    <!-- Preserved Click-Triggered Popovers Card -->
    <div
      class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 shadow-xs"
    >
      <h2 class="text-sm font-semibold text-(--fg-primary)">Click-Triggered Popovers</h2>
      <div class="flex flex-wrap gap-3">
        <UPopover :content="{ side: 'bottom' }">
          <UButton size="sm" variant="outline" color="neutral">Bottom Popover</UButton>
          <template #content>
            <div class="w-64 space-y-1 p-3">
              <p class="text-xs font-semibold text-(--fg-primary)">Workspace Details</p>
              <p class="text-xs text-(--fg-muted)">
                Popovers display contextual details or quick actions on click.
              </p>
            </div>
          </template>
        </UPopover>
      </div>
    </div>

    <!-- 2-Column Showcase Grid Matching Image -->
    <div class="grid gap-6 lg:grid-cols-2">
      <!-- 1. Default Popovers -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Default Popovers</h2>
        </div>
        <div class="p-5">
          <UPopover :content="{ side: 'bottom', align: 'start' }">
            <UButton color="error" size="sm">Click to toggle popover</UButton>
            <template #content>
              <div class="w-64 overflow-hidden rounded-lg">
                <div
                  class="border-b border-(--border-default) bg-(--bg-elevated) px-3.5 py-2 text-xs font-semibold text-(--fg-primary)"
                >
                  Popover title
                </div>
                <div class="p-3.5 text-xs text-(--fg-secondary)">
                  And here's some amazing content. It's very engaging. Right?
                </div>
              </div>
            </template>
          </UPopover>
        </div>
      </div>

      <!-- 2. Custom Popovers -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Custom Popovers</h2>
        </div>
        <div class="p-5">
          <UPopover :content="{ side: 'bottom', align: 'start' }">
            <UButton color="primary" size="sm">Custom popover</UButton>
            <template #content>
              <div class="w-72 space-y-3 p-4">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-semibold text-(--fg-primary)">Quick Settings</span>
                  <UBadge size="xs" color="primary" variant="subtle">Live</UBadge>
                </div>
                <div class="space-y-1">
                  <label class="block text-[11px] text-(--fg-muted)">Workspace Name</label>
                  <UInput v-model="workspaceName" size="xs" />
                </div>
                <div class="flex items-center justify-between pt-1">
                  <span class="text-xs text-(--fg-secondary)">Auto-deploy builds</span>
                  <USwitch v-model="autoDeploy" size="xs" />
                </div>
              </div>
            </template>
          </UPopover>
        </div>
      </div>

      <!-- 3. Four Directions -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Four Directions</h2>
        </div>
        <div class="flex flex-wrap gap-2.5 p-5">
          <UPopover :content="{ side: 'top' }">
            <UButton color="primary" size="sm">Popover on top</UButton>
            <template #content>
              <div class="w-56 p-3 text-xs text-(--fg-secondary)">
                Vivamus sagittis lacus vel augue laoreet rutrum faucibus.
              </div>
            </template>
          </UPopover>

          <UPopover :content="{ side: 'right' }">
            <UButton color="primary" size="sm">Popover on right</UButton>
            <template #content>
              <div class="w-56 p-3 text-xs text-(--fg-secondary)">
                Vivamus sagittis lacus vel augue laoreet rutrum faucibus.
              </div>
            </template>
          </UPopover>

          <UPopover :content="{ side: 'bottom' }">
            <UButton color="primary" size="sm">Popover on bottom</UButton>
            <template #content>
              <div class="w-56 p-3 text-xs text-(--fg-secondary)">
                Vivamus sagittis lacus vel augue laoreet rutrum faucibus.
              </div>
            </template>
          </UPopover>

          <UPopover :content="{ side: 'left' }">
            <UButton color="primary" size="sm">Popover on left</UButton>
            <template #content>
              <div class="w-56 p-3 text-xs text-(--fg-secondary)">
                Vivamus sagittis lacus vel augue laoreet rutrum faucibus.
              </div>
            </template>
          </UPopover>
        </div>
      </div>

      <!-- 4. Dismiss Click -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Dismiss Click</h2>
        </div>
        <div class="p-5">
          <UPopover v-model:open="dismissPopoverOpen" :content="{ side: 'bottom', align: 'start' }">
            <UButton color="secondary" size="sm">Dismissible popover</UButton>
            <template #content>
              <div class="w-64 space-y-2.5 p-3.5">
                <div class="flex items-center justify-between">
                  <p class="text-xs font-semibold text-(--fg-primary)">Dismissible Popover</p>
                  <button
                    type="button"
                    class="rounded p-0.5 text-(--fg-muted) hover:bg-(--bg-elevated) hover:text-(--fg-primary)"
                    @click="dismissPopoverOpen = false"
                  >
                    <UIcon name="i-lucide-x" class="size-3.5" />
                  </button>
                </div>
                <p class="text-xs text-(--fg-secondary)">
                  Click outside, press Escape, or click the close icon to dismiss this popover.
                </p>
              </div>
            </template>
          </UPopover>
        </div>
      </div>

      <!-- 5. Hover -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Hover</h2>
        </div>
        <div class="p-5">
          <UPopover
            v-model:open="hoverPopoverOpen"
            :content="{ side: 'bottom', align: 'start', sideOffset: 6 }"
          >
            <span
              class="inline-block"
              @mouseenter="openHover('standard')"
              @mouseleave="scheduleCloseHover('standard')"
            >
              <UButton color="success" size="sm">Please Hover Me</UButton>
            </span>
            <template #content>
              <div
                class="w-60 space-y-1 p-3.5"
                @mouseenter="openHover('standard')"
                @mouseleave="scheduleCloseHover('standard')"
              >
                <p class="text-xs font-semibold text-(--fg-primary)">Hover Triggered</p>
                <p class="text-xs text-(--fg-secondary)">
                  Appears when hovering over the button and stays open while hovering the popover.
                </p>
              </div>
            </template>
          </UPopover>
        </div>
      </div>

      <!-- 6. Disabled Elements -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Disabled Elements</h2>
        </div>
        <div class="p-5">
          <UPopover :content="{ side: 'bottom', align: 'start' }">
            <span class="inline-block" tabindex="0">
              <UButton color="primary" size="sm" disabled class="pointer-events-none opacity-60">
                Disabled button
              </UButton>
            </span>
            <template #content>
              <div class="w-60 p-3 text-xs text-(--fg-secondary)">
                Wrapped in a focusable/clickable container so popovers still work on disabled
                controls.
              </div>
            </template>
          </UPopover>
        </div>
      </div>

      <!-- 7. Disabled Hover Elements -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Disabled Hover Elements</h2>
        </div>
        <div class="p-5">
          <UPopover
            v-model:open="disabledHoverPopoverOpen"
            :content="{ side: 'bottom', align: 'start', sideOffset: 6 }"
          >
            <span
              class="inline-block"
              tabindex="0"
              @mouseenter="openHover('disabled')"
              @mouseleave="scheduleCloseHover('disabled')"
            >
              <UButton color="primary" size="sm" disabled class="pointer-events-none opacity-60">
                Disabled button
              </UButton>
            </span>
            <template #content>
              <div
                class="w-60 space-y-1 p-3.5"
                @mouseenter="openHover('disabled')"
                @mouseleave="scheduleCloseHover('disabled')"
              >
                <p class="text-xs font-semibold text-(--fg-primary)">Disabled Trigger Hover</p>
                <p class="text-xs text-(--fg-secondary)">
                  Hovering the wrapper shows contextual info even when the inner button is disabled.
                </p>
              </div>
            </template>
          </UPopover>
        </div>
      </div>
    </div>
  </div>
</template>
