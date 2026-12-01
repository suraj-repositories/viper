<script setup lang="ts">
// Dropdowns state
const lastAction = ref('None selected')
const dropdownItems = [
  [
    {
      label: 'Edit Profile',
      icon: 'i-lucide-pencil',
      onSelect: () => (lastAction.value = 'Edit Profile'),
    },
    { label: 'Duplicate', icon: 'i-lucide-copy', onSelect: () => (lastAction.value = 'Duplicate') },
  ],
  [
    { label: 'Archive', icon: 'i-lucide-archive', onSelect: () => (lastAction.value = 'Archive') },
    {
      label: 'Delete',
      icon: 'i-lucide-trash-2',
      color: 'error' as const,
      onSelect: () => (lastAction.value = 'Delete'),
    },
  ],
]

// Interactive states for Auto Close Behavior & Form content
const manualCloseOpen = ref(false)
const formEmail = ref('')
const formPassword = ref('')
const formRemember = ref(false)

function selectAction(name: string) {
  lastAction.value = name
}

function handleFormSubmit() {
  lastAction.value = formEmail.value ? `Signed in (${formEmail.value})` : 'Form submitted'
}
</script>

<template>
  <div class="space-y-6">
    <!-- Preserved Base Dropdowns Card -->
    <div
      class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 shadow-xs"
    >
      <div class="flex flex-wrap items-center gap-4">
        <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-48 p-1' }">
          <UButton color="primary" trailing-icon="i-lucide-chevron-down">Actions Menu</UButton>
        </UDropdownMenu>
        <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-48 p-1' }">
          <UButton variant="outline" color="neutral" trailing-icon="i-lucide-more-horizontal">
            More Options
          </UButton>
        </UDropdownMenu>
        <span class="text-xs text-(--fg-muted)">
          Last selected: <strong class="text-(--fg-primary)">{{ lastAction }}</strong>
        </span>
      </div>
    </div>

    <!-- 2-Column Showcase Grid Matching Image -->
    <div class="grid gap-6 lg:grid-cols-2">
      <!-- 1. Single Buttons Dropdowns -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Single Buttons Dropdowns</h2>
        </div>
        <div class="flex flex-wrap items-center gap-8 p-5">
          <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-44 p-1' }">
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-down">
              Dropdown button
            </UButton>
          </UDropdownMenu>

          <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-44 p-1' }">
            <UButton color="secondary" size="sm" trailing-icon="i-lucide-chevron-down">
              Dropdown link
            </UButton>
          </UDropdownMenu>
        </div>
      </div>

      <!-- 2. Variant Dropdowns -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Variant Dropdowns</h2>
        </div>
        <div class="flex flex-wrap gap-2 p-5">
          <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-down"
              >Primary</UButton
            >
          </UDropdownMenu>
          <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
            <UButton color="secondary" size="sm" trailing-icon="i-lucide-chevron-down"
              >Secondary</UButton
            >
          </UDropdownMenu>
          <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
            <UButton color="success" size="sm" trailing-icon="i-lucide-chevron-down"
              >Success</UButton
            >
          </UDropdownMenu>
          <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
            <UButton color="error" size="sm" trailing-icon="i-lucide-chevron-down">Danger</UButton>
          </UDropdownMenu>
          <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
            <UButton color="warning" size="sm" trailing-icon="i-lucide-chevron-down"
              >Warning</UButton
            >
          </UDropdownMenu>
        </div>
      </div>

      <!-- 3. Split Button Dropdowns -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Split Button Dropdowns</h2>
        </div>
        <div class="flex flex-wrap gap-2 p-5">
          <UFieldGroup>
            <UButton color="primary" size="sm" @click="selectAction('Split Primary')"
              >Primary</UButton
            >
            <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
              <UButton
                color="primary"
                size="sm"
                icon="i-lucide-chevron-down"
                aria-label="Primary actions"
              />
            </UDropdownMenu>
          </UFieldGroup>

          <UFieldGroup>
            <UButton color="secondary" size="sm" @click="selectAction('Split Secondary')"
              >Secondary</UButton
            >
            <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
              <UButton
                color="secondary"
                size="sm"
                icon="i-lucide-chevron-down"
                aria-label="Secondary actions"
              />
            </UDropdownMenu>
          </UFieldGroup>

          <UFieldGroup>
            <UButton color="success" size="sm" @click="selectAction('Split Success')"
              >Success</UButton
            >
            <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
              <UButton
                color="success"
                size="sm"
                icon="i-lucide-chevron-down"
                aria-label="Success actions"
              />
            </UDropdownMenu>
          </UFieldGroup>

          <UFieldGroup>
            <UButton color="error" size="sm" @click="selectAction('Split Danger')">Danger</UButton>
            <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
              <UButton
                color="error"
                size="sm"
                icon="i-lucide-chevron-down"
                aria-label="Danger actions"
              />
            </UDropdownMenu>
          </UFieldGroup>

          <UFieldGroup>
            <UButton color="warning" size="sm" @click="selectAction('Split Warning')"
              >Warning</UButton
            >
            <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
              <UButton
                color="warning"
                size="sm"
                icon="i-lucide-chevron-down"
                aria-label="Warning actions"
              />
            </UDropdownMenu>
          </UFieldGroup>

          <UFieldGroup>
            <UButton color="info" size="sm" @click="selectAction('Split Info')">Info</UButton>
            <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
              <UButton
                color="info"
                size="sm"
                icon="i-lucide-chevron-down"
                aria-label="Info actions"
              />
            </UDropdownMenu>
          </UFieldGroup>

          <UFieldGroup>
            <UButton color="neutral" variant="soft" size="sm" @click="selectAction('Split Light')"
              >Light</UButton
            >
            <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
              <UButton
                color="neutral"
                variant="soft"
                size="sm"
                icon="i-lucide-chevron-down"
                aria-label="Light actions"
              />
            </UDropdownMenu>
          </UFieldGroup>

          <UFieldGroup>
            <UButton
              color="neutral"
              variant="solid"
              size="sm"
              class="bg-gray-800 text-white hover:bg-gray-900"
              @click="selectAction('Split Dark')"
            >
              Dark
            </UButton>
            <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
              <UButton
                color="neutral"
                variant="solid"
                size="sm"
                icon="i-lucide-chevron-down"
                aria-label="Dark actions"
                class="bg-gray-800 text-white hover:bg-gray-900"
              />
            </UDropdownMenu>
          </UFieldGroup>
        </div>
      </div>

      <!-- 4. Dropdown Buttons Sizing -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Dropdown Buttons Sizing</h2>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 p-5">
          <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-44 p-1' }">
            <UButton color="primary" size="lg" trailing-icon="i-lucide-chevron-down">
              Large Button
            </UButton>
          </UDropdownMenu>

          <UFieldGroup>
            <UButton color="neutral" variant="soft" size="lg" @click="selectAction('Large Split')">
              Large Split Button
            </UButton>
            <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-44 p-1' }">
              <UButton
                color="neutral"
                variant="soft"
                size="lg"
                icon="i-lucide-chevron-down"
                aria-label="Large split menu"
              />
            </UDropdownMenu>
          </UFieldGroup>

          <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
            <UButton color="primary" size="xs" trailing-icon="i-lucide-chevron-down">
              Small Button
            </UButton>
          </UDropdownMenu>

          <UFieldGroup>
            <UButton color="neutral" variant="soft" size="xs" @click="selectAction('Small Split')">
              Small Split Button
            </UButton>
            <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-40 p-1' }">
              <UButton
                color="neutral"
                variant="soft"
                size="xs"
                icon="i-lucide-chevron-down"
                aria-label="Small split menu"
              />
            </UDropdownMenu>
          </UFieldGroup>
        </div>
      </div>

      <!-- 5. Dark Dropdowns Menu -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Dark Dropdowns Menu</h2>
        </div>
        <div class="p-5">
          <UDropdownMenu
            :items="dropdownItems"
            :ui="{
              content: 'min-w-44 p-1 bg-gray-900 text-gray-100 ring-gray-700',
            }"
          >
            <UButton
              color="neutral"
              variant="solid"
              size="sm"
              trailing-icon="i-lucide-chevron-down"
              class="bg-gray-800 text-white hover:bg-gray-900"
            >
              Dropdown Button
            </UButton>
          </UDropdownMenu>
        </div>
      </div>

      <!-- 6. Dropright Variation -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Dropright Variation</h2>
        </div>
        <div class="flex flex-wrap gap-2.5 p-5">
          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'right', align: 'start' }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-right">
              Dropright
            </UButton>
          </UDropdownMenu>

          <UFieldGroup>
            <UButton color="primary" size="sm" @click="selectAction('Split Dropright')">
              Split dropend
            </UButton>
            <UDropdownMenu
              :items="dropdownItems"
              :content="{ side: 'right', align: 'start' }"
              :ui="{ content: 'min-w-44 p-1' }"
            >
              <UButton
                color="primary"
                size="sm"
                icon="i-lucide-chevron-right"
                aria-label="Dropright menu"
              />
            </UDropdownMenu>
          </UFieldGroup>
        </div>
      </div>

      <!-- 7. Dropleft Variation -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Dropleft Variation</h2>
        </div>
        <div class="flex flex-wrap gap-2.5 p-5">
          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'left', align: 'start' }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="success" size="sm" leading-icon="i-lucide-chevron-left">
              Dropleft
            </UButton>
          </UDropdownMenu>

          <UFieldGroup>
            <UDropdownMenu
              :items="dropdownItems"
              :content="{ side: 'left', align: 'start' }"
              :ui="{ content: 'min-w-44 p-1' }"
            >
              <UButton
                color="primary"
                size="sm"
                icon="i-lucide-chevron-left"
                aria-label="Dropleft menu"
              />
            </UDropdownMenu>
            <UButton color="primary" size="sm" @click="selectAction('Split Dropleft')">
              Split Dropstart
            </UButton>
          </UFieldGroup>
        </div>
      </div>

      <!-- 8. Dropup Variation -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Dropup Variation</h2>
        </div>
        <div class="flex flex-wrap gap-2.5 p-5">
          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'top', align: 'start' }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-up">
              Dropup
            </UButton>
          </UDropdownMenu>

          <UFieldGroup>
            <UButton color="success" size="sm" @click="selectAction('Split Dropup')">
              Split dropup
            </UButton>
            <UDropdownMenu
              :items="dropdownItems"
              :content="{ side: 'top', align: 'start' }"
              :ui="{ content: 'min-w-44 p-1' }"
            >
              <UButton
                color="success"
                size="sm"
                icon="i-lucide-chevron-up"
                aria-label="Dropup menu"
              />
            </UDropdownMenu>
          </UFieldGroup>
        </div>
      </div>

      <!-- 9. Menu Alignment -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Menu Alignment</h2>
        </div>
        <div class="p-5">
          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'bottom', align: 'end' }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-down">
              Menu is right-aligned
            </UButton>
          </UDropdownMenu>
        </div>
      </div>

      <!-- 10. Responsive Right Alignment -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Responsive Right Alignment</h2>
        </div>
        <div class="p-5">
          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'bottom', align: 'end' }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-down">
              Left-aligned but right aligned when large screen
            </UButton>
          </UDropdownMenu>
        </div>
      </div>

      <!-- 11. Responsive Left Alignment -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Responsive Left Alignment</h2>
        </div>
        <div class="p-5">
          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'bottom', align: 'start' }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-down">
              Right-aligned but left aligned when large screen
            </UButton>
          </UDropdownMenu>
        </div>
      </div>

      <!-- 12. Dropdown Options -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Dropdown Options</h2>
        </div>
        <div class="flex flex-wrap gap-2.5 p-5">
          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'bottom', sideOffset: 14 }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-down">
              Offset
            </UButton>
          </UDropdownMenu>

          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'bottom', align: 'center' }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="success" size="sm" trailing-icon="i-lucide-chevron-down">
              Reference
            </UButton>
          </UDropdownMenu>
        </div>
      </div>

      <!-- 13. Alignment Options (Full-Width Row Card) -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs lg:col-span-2"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Alignment Options</h2>
        </div>
        <div class="flex flex-wrap gap-2 p-5">
          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'bottom', align: 'start' }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-down"
              >Dropdown</UButton
            >
          </UDropdownMenu>

          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'bottom', align: 'end' }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-down"
              >Right-aligned menu</UButton
            >
          </UDropdownMenu>

          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'bottom', align: 'end' }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-down">
              Left-aligned, right-aligned lg
            </UButton>
          </UDropdownMenu>

          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'bottom', align: 'start' }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-down">
              Right-aligned, left-aligned lg
            </UButton>
          </UDropdownMenu>

          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'left', align: 'start' }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="primary" size="sm" leading-icon="i-lucide-chevron-left"
              >Dropstart</UButton
            >
          </UDropdownMenu>

          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'right', align: 'start' }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-right"
              >Dropend</UButton
            >
          </UDropdownMenu>

          <UDropdownMenu
            :items="dropdownItems"
            :content="{ side: 'top', align: 'start' }"
            :ui="{ content: 'min-w-44 p-1' }"
          >
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-up">Dropup</UButton>
          </UDropdownMenu>
        </div>
      </div>

      <!-- 14. Auto Close Behavior -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Auto Close Behavior</h2>
        </div>
        <div class="flex flex-wrap gap-2 p-5">
          <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-44 p-1' }">
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-down">
              Default dropdown
            </UButton>
          </UDropdownMenu>

          <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-44 p-1' }">
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-down">
              Clickable outside
            </UButton>
          </UDropdownMenu>

          <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-44 p-1' }">
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-down">
              Clickable inside
            </UButton>
          </UDropdownMenu>

          <UDropdownMenu
            v-model:open="manualCloseOpen"
            :items="dropdownItems"
            :ui="{ content: 'min-w-48 p-1' }"
            @select.prevent
          >
            <UButton color="primary" size="sm" trailing-icon="i-lucide-chevron-down">
              Manual close
            </UButton>
          </UDropdownMenu>
        </div>
      </div>

      <!-- 15. Menu Content -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Menu Content</h2>
        </div>
        <div class="flex flex-wrap gap-2 p-5">
          <!-- Header -->
          <UPopover :content="{ side: 'bottom', align: 'start' }">
            <UButton color="error" size="sm">Header</UButton>
            <template #content>
              <div class="w-48 py-1.5 text-xs">
                <div class="px-3 py-1 font-semibold text-(--fg-muted)">Dropdown header</div>
                <button
                  type="button"
                  class="block w-full px-3 py-1.5 text-left text-(--fg-primary) hover:bg-(--bg-elevated)"
                  @click="selectAction('Header Action 1')"
                >
                  Action
                </button>
                <button
                  type="button"
                  class="block w-full px-3 py-1.5 text-left text-(--fg-primary) hover:bg-(--bg-elevated)"
                  @click="selectAction('Header Action 2')"
                >
                  Another action
                </button>
              </div>
            </template>
          </UPopover>

          <!-- Text -->
          <UPopover :content="{ side: 'bottom', align: 'start' }">
            <UButton color="warning" size="sm">Text</UButton>
            <template #content>
              <div class="w-56 space-y-2 p-3 text-xs text-(--fg-secondary)">
                <p>Some example text that's free-flowing within the dropdown menu.</p>
                <p class="font-medium text-(--fg-primary)">And this is more example text.</p>
              </div>
            </template>
          </UPopover>

          <!-- Dividers -->
          <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-44 p-1' }">
            <UButton color="primary" size="sm">Dividers</UButton>
          </UDropdownMenu>

          <!-- Forms -->
          <UPopover :content="{ side: 'bottom', align: 'start' }">
            <UButton color="success" size="sm">Forms</UButton>
            <template #content>
              <form class="w-64 space-y-3 p-3.5 text-xs" @submit.prevent="handleFormSubmit">
                <div class="space-y-1">
                  <label class="block font-medium text-(--fg-primary)">Email address</label>
                  <UInput
                    v-model="formEmail"
                    type="email"
                    size="xs"
                    placeholder="email@example.com"
                  />
                </div>
                <div class="space-y-1">
                  <label class="block font-medium text-(--fg-primary)">Password</label>
                  <UInput v-model="formPassword" type="password" size="xs" placeholder="Password" />
                </div>
                <label class="flex items-center gap-2 text-(--fg-secondary)">
                  <input
                    v-model="formRemember"
                    type="checkbox"
                    class="rounded border-(--border-default)"
                  />
                  <span>Remember me</span>
                </label>
                <UButton type="submit" color="primary" size="xs">Sign in</UButton>
              </form>
            </template>
          </UPopover>
        </div>
      </div>
    </div>
  </div>
</template>
