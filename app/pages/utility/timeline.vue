<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const milestones = [
  {
    date: 'Phase 18 · Today',
    title: 'Expanded Sidebar, Apps & UI Showcase',
    description:
      'Added nested sidebar groups, Todo List, Contacts, Calendar, and General UI showcase pages.',
    badge: 'Latest',
    icon: 'i-lucide-sparkles',
  },
  {
    date: 'Phase 17',
    title: 'Enhanced Profile Experience',
    description:
      'Introduced cover image upload, About/Bio, Work Experience, Education, and Friends tabs.',
    badge: 'Completed',
    icon: 'i-lucide-user-check',
  },
  {
    date: 'Phase 16',
    title: 'Chart Exports & Dummy Data',
    description: 'Enabled PNG & SVG downloads on all AppChart and AppMap visualizations.',
    badge: 'Completed',
    icon: 'i-lucide-bar-chart-3',
  },
  {
    date: 'Phase 14–15',
    title: 'Orange Theme & Fixed Sidebar',
    description:
      'Rolled out Orange (#EA580C) default theme, gray-black dark mode, snake favicon, and fixed sidebar.',
    badge: 'Completed',
    icon: 'i-lucide-palette',
  },
]
</script>

<template>
  <div class="w-full space-y-5">
    <AppPageHeader
      title="Timeline"
      subtitle="Chronological activity, releases, and project milestones."
    />

    <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-6">
      <div class="relative space-y-6 border-l border-(--border-default) pl-6">
        <div v-for="item in milestones" :key="item.title" class="relative space-y-1.5">
          <span
            class="border-primary bg-(--bg-surface) absolute -left-[33px] flex size-4 items-center justify-center rounded-full border-2"
          />
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-medium text-(--fg-muted)">{{ item.date }}</span>
            <UBadge color="primary" variant="subtle" size="xs">{{ item.badge }}</UBadge>
          </div>
          <h3 class="text-sm font-semibold">{{ item.title }}</h3>
          <p class="text-xs leading-relaxed text-(--fg-secondary)">{{ item.description }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
