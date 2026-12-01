<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'

type Separator = 'chevron' | 'slash' | 'arrow'

const breadcrumbSeparator = ref<Separator>('chevron')
const showIcons = ref(true)

const separators = [
  { label: 'Chevron', value: 'chevron', icon: 'i-lucide-chevron-right' },
  { label: 'Slash', value: 'slash', icon: 'i-lucide-slash' },
  { label: 'Arrow', value: 'arrow', icon: 'i-lucide-arrow-right' },
] as const

const breadcrumbItems: BreadcrumbItem[] = [
  {
    label: 'Home',
    icon: 'i-lucide-house',
    to: '/dashboard',
  },
  {
    label: 'General',
    icon: 'i-lucide-folder',
  },
  {
    label: 'Components',
    icon: 'i-lucide-box',
    to: '/general/components',
  },
  {
    label: 'Breadcrumb',
    icon: 'i-lucide-list-tree',
  },
]

const basicItems: BreadcrumbItem[] = breadcrumbItems.map(({ icon: _icon, ...item }) => item)

const interactiveItems = computed(() => (showIcons.value ? breadcrumbItems : basicItems))

const breadcrumbUI = {
  list: 'flex-wrap gap-2',
  item: 'shrink-0',
  link: 'text-xs transition-colors',
  linkLeadingIcon: 'size-4',
  separatorIcon: 'size-3.5',
}

const breadcrumbVariants = [
  {
    title: 'Chevron Separator',
    description: 'Default breadcrumb navigation.',
    icon: 'i-lucide-chevron-right',
  },
  {
    title: 'Slash Separator',
    description: 'A minimal breadcrumb separator style.',
    icon: 'i-lucide-slash',
  },
  {
    title: 'Arrow Separator',
    description: 'Directional navigation between pages.',
    icon: 'i-lucide-arrow-right',
  },
]
</script>

<template>
  <div class="space-y-6">
    <!-- Interactive Breadcrumb -->
    <section
      class="space-y-5 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 shadow-xs"
    >
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="space-y-1">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Interactive Breadcrumb</h2>

          <p class="text-xs text-(--fg-muted)">Customize the separator and item appearance.</p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <!-- Icon Toggle -->
          <USwitch v-model="showIcons" label="Show icons" size="sm" />

          <!-- Separator Selection -->
          <div
            class="flex items-center gap-1 rounded-lg border border-(--border-default) bg-(--bg-elevated) p-1"
          >
            <UButton
              v-for="separator in separators"
              :key="separator.value"
              :icon="separator.icon"
              :label="separator.label"
              :variant="breadcrumbSeparator === separator.value ? 'solid' : 'ghost'"
              :aria-pressed="breadcrumbSeparator === separator.value"
              color="neutral"
              size="xs"
              @click="breadcrumbSeparator = separator.value"
            />
          </div>
        </div>
      </div>

      <div
        class="flex min-h-16 items-center rounded-lg border border-(--border-default) bg-(--bg-elevated) px-5 py-4"
      >
        <UBreadcrumb :items="interactiveItems" :ui="breadcrumbUI" color="neutral">
          <template #separator>
            <span
              v-if="breadcrumbSeparator === 'slash'"
              class="px-0.5 text-xs text-(--fg-muted)"
              aria-hidden="true"
            >
              /
            </span>

            <UIcon
              v-else
              :name="
                breadcrumbSeparator === 'arrow' ? 'i-lucide-arrow-right' : 'i-lucide-chevron-right'
              "
              class="size-3.5 shrink-0 text-(--fg-muted)"
              aria-hidden="true"
            />
          </template>
        </UBreadcrumb>
      </div>
    </section>

    <!-- Basic & Icon Breadcrumbs -->
    <div class="grid gap-6 lg:grid-cols-2">
      <!-- Basic Breadcrumb -->
      <section
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="space-y-1 border-b border-(--border-default) px-5 py-4">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Basic Breadcrumb</h2>

          <p class="text-xs text-(--fg-muted)">Simple text-based hierarchical navigation.</p>
        </div>

        <div class="p-5">
          <UBreadcrumb :items="basicItems" :ui="breadcrumbUI" color="neutral" />
        </div>
      </section>

      <!-- Breadcrumb With Icons -->
      <section
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="space-y-1 border-b border-(--border-default) px-5 py-4">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Breadcrumb With Icons</h2>

          <p class="text-xs text-(--fg-muted)">Icons provide additional visual context.</p>
        </div>

        <div class="p-5">
          <UBreadcrumb :items="breadcrumbItems" :ui="breadcrumbUI" color="neutral" />
        </div>
      </section>
    </div>

    <!-- Separator Variants -->
    <section
      class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
    >
      <div class="space-y-1 border-b border-(--border-default) px-5 py-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Separator Variants</h2>

        <p class="text-xs text-(--fg-muted)">
          Different separator styles for breadcrumb navigation.
        </p>
      </div>

      <div class="divide-y divide-(--border-default)">
        <div
          v-for="variant in breadcrumbVariants"
          :key="variant.title"
          class="grid items-center gap-4 px-5 py-5 md:grid-cols-[220px_minmax(0,1fr)]"
        >
          <div class="space-y-1">
            <h3 class="text-xs font-medium text-(--fg-primary)">
              {{ variant.title }}
            </h3>

            <p class="text-xs text-(--fg-muted)">
              {{ variant.description }}
            </p>
          </div>

          <UBreadcrumb
            :items="basicItems"
            :separator-icon="variant.icon"
            :ui="breadcrumbUI"
            color="neutral"
          />
        </div>
      </div>
    </section>

    <!-- Breadcrumb Styles -->
    <div class="grid gap-6 lg:grid-cols-2">
      <!-- Bordered Breadcrumb -->
      <section
        class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 shadow-xs"
      >
        <h2 class="text-sm font-semibold text-(--fg-primary)">Bordered Breadcrumb</h2>

        <UBreadcrumb
          :items="breadcrumbItems"
          :ui="breadcrumbUI"
          color="neutral"
          class="rounded-lg border border-(--border-default) px-4 py-3"
        />
      </section>

      <!-- Filled Breadcrumb -->
      <section
        class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 shadow-xs"
      >
        <h2 class="text-sm font-semibold text-(--fg-primary)">Filled Breadcrumb</h2>

        <UBreadcrumb
          :items="breadcrumbItems"
          :ui="breadcrumbUI"
          color="neutral"
          class="rounded-lg bg-(--bg-elevated) px-4 py-3"
        />
      </section>
    </div>
  </div>
</template>
