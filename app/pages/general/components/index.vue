<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const componentPages = [
  {
    slug: 'accordions',
    title: 'Accordions',
    icon: 'i-lucide-chevrons-down-up',
    description:
      'Collapsible accordion panels with expand/collapse states and keyboard navigation.',
  },
  {
    slug: 'alerts',
    title: 'Alerts',
    icon: 'i-lucide-alert-triangle',
    description: 'Contextual alert banners (info, success, warning, error) with dismiss actions.',
  },
  {
    slug: 'badges',
    title: 'Badges',
    icon: 'i-lucide-tag',
    description: 'Status and count badges in pill and standard styles with theme color variants.',
  },
  {
    slug: 'breadcrumb',
    title: 'Breadcrumb',
    icon: 'i-lucide-chevron-right',
    description: 'Reusable breadcrumb navigation with custom separators and icon support.',
  },
  {
    slug: 'buttons',
    title: 'Buttons',
    icon: 'i-lucide-mouse-pointer-click',
    description: 'Solid, outline, ghost, and icon button variants across sizes and loading states.',
  },
  {
    slug: 'cards',
    title: 'Cards',
    icon: 'i-lucide-square',
    description: 'Flexible card containers with header, body, footer, and media slots.',
  },
  {
    slug: 'collapse',
    title: 'Collapse',
    icon: 'i-lucide-unfold-vertical',
    description: 'Standalone show/hide collapsible sections for content blocks.',
  },
  {
    slug: 'dropdowns',
    title: 'Dropdowns',
    icon: 'i-lucide-chevron-down-square',
    description: 'Accessible dropdown menus with click triggers, dividers, and item states.',
  },
  {
    slug: 'embed-video',
    title: 'Embed Video',
    icon: 'i-lucide-video',
    description: 'Responsive aspect-ratio locked embedded video containers for media.',
  },
  {
    slug: 'grid',
    title: 'Grid',
    icon: 'i-lucide-layout-grid',
    description: 'Responsive layout grid examples showcasing column spans and gutters.',
  },
  {
    slug: 'images',
    title: 'Images',
    icon: 'i-lucide-image',
    description: 'Image utilities covering responsive scaling, rounded corners, and fallbacks.',
  },
  {
    slug: 'list-group',
    title: 'List Group',
    icon: 'i-lucide-list',
    description: 'Structured list group components with active, disabled, and interactive rows.',
  },
  {
    slug: 'modals',
    title: 'Modals',
    icon: 'i-lucide-app-window',
    description: 'Modal dialogs with backdrop handling, close buttons, and size variants.',
  },
  {
    slug: 'placeholders',
    title: 'Placeholders',
    icon: 'i-lucide-loader',
    description: 'Skeleton/placeholder loading blocks for text, avatars, and cards.',
  },
  {
    slug: 'pagination',
    title: 'Pagination',
    icon: 'i-lucide-ellipsis',
    description: 'Page navigation controls with previous/next buttons and active indicators.',
  },
  {
    slug: 'popovers',
    title: 'Popovers',
    icon: 'i-lucide-message-square',
    description: 'Floating popover containers triggered on click with directional placement.',
  },
  {
    slug: 'progress',
    title: 'Progress',
    icon: 'i-lucide-sliders-horizontal',
    description: 'Linear progress bars and indicators with percentage and value states.',
  },
  {
    slug: 'scrollspy',
    title: 'Scrollspy',
    icon: 'i-lucide-scroll-text',
    description: 'Scrollspy navigation that highlights active section links as the user scrolls.',
  },
  {
    slug: 'spinners',
    title: 'Spinners',
    icon: 'i-lucide-refresh-cw',
    description: 'Loading spinners and indicators in multiple sizes and theme color variants.',
  },
  {
    slug: 'tabs',
    title: 'Tabs',
    icon: 'i-lucide-folder-kanban',
    description: 'Tabbed interfaces with active tab styling and switchable tab panels.',
  },
  {
    slug: 'tooltips',
    title: 'Tooltips',
    icon: 'i-lucide-info',
    description: 'Lightweight hover/focus tooltips with clean directional positioning.',
  },
]
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader
      title="UI Components"
      subtitle="Explore all 21 interactive Viper design system component pages."
    />

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <NuxtLink
        v-for="item in componentPages"
        :key="item.slug"
        :to="`/general/components/${item.slug}`"
        class="group flex flex-col justify-between rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 transition-colors hover:border-primary/60 hover:bg-(--bg-elevated)"
      >
        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <div
              class="flex size-9 items-center justify-center rounded-lg bg-(--bg-subtle) text-primary"
            >
              <UIcon :name="item.icon" class="size-4.5" />
            </div>
            <UIcon
              name="i-lucide-arrow-up-right"
              class="size-4 text-(--fg-muted) transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
            />
          </div>
          <h2 class="text-sm font-semibold text-(--fg-primary)">{{ item.title }}</h2>
          <p class="text-xs leading-relaxed text-(--fg-muted)">{{ item.description }}</p>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
