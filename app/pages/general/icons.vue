<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const toast = useAppToast()
const search = ref('')

const iconNames = [
  'i-lucide-layout-dashboard',
  'i-lucide-bar-chart-3',
  'i-lucide-users',
  'i-lucide-shield',
  'i-lucide-key-round',
  'i-lucide-bell',
  'i-lucide-settings',
  'i-lucide-palette',
  'i-lucide-lock',
  'i-lucide-calendar',
  'i-lucide-check-square',
  'i-lucide-contact',
  'i-lucide-file-text',
  'i-lucide-folder',
  'i-lucide-globe',
  'i-lucide-map',
  'i-lucide-pie-chart',
  'i-lucide-search',
  'i-lucide-download',
  'i-lucide-upload',
  'i-lucide-plus',
  'i-lucide-pencil',
  'i-lucide-trash-2',
  'i-lucide-mail',
  'i-lucide-sparkles',
  'i-lucide-briefcase',
  'i-lucide-graduation-cap',
  'i-lucide-terminal',
]

const filteredIcons = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return iconNames
  return iconNames.filter((name) => name.toLowerCase().includes(q))
})

async function copyIcon(name: string) {
  if (import.meta.server) return
  try {
    await navigator.clipboard.writeText(name)
    toast.success({ title: `Copied ${name}` })
  } catch {
    toast.info({ title: name })
  }
}
</script>

<template>
  <div class="w-full space-y-5">
    <AppPageHeader
      title="Icons"
      subtitle="Searchable Lucide icon gallery — click any icon to copy."
    >
      <template #primary>
        <UInput
          v-model="search"
          icon="i-lucide-search"
          placeholder="Search icons..."
          size="sm"
          class="w-64"
        />
      </template>
    </AppPageHeader>

    <div class="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7">
      <button
        v-for="name in filteredIcons"
        :key="name"
        type="button"
        class="flex flex-col items-center gap-2 rounded-xl border border-(--border-default) bg-(--bg-surface) p-4 text-center transition-colors hover:border-(--border-strong) hover:bg-(--bg-elevated)"
        @click="copyIcon(name)"
      >
        <UIcon :name="name" class="text-primary size-5" />
        <span class="w-full truncate font-mono text-[11px] text-(--fg-muted)">
          {{ name.replace('i-lucide-', '') }}
        </span>
      </button>
    </div>
  </div>
</template>
