<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const modalOpen = ref(false)
const drawerOpen = ref(false)
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader
      title="UI Components"
      subtitle="Core Viper design system components, badges, avatars, modals, and loading skeletons."
    />

    <div class="grid gap-5 lg:grid-cols-2">
      <div class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <h3 class="text-sm font-semibold">Status Badges & Avatars</h3>
        <div class="flex flex-wrap items-center gap-2">
          <AppStatusBadge status="active" label="Active" />
          <AppStatusBadge status="pending" label="Pending" />
          <AppStatusBadge status="suspended" label="Suspended" />
          <AppStatusBadge status="error" label="Error" />
          <AppStatusBadge status="inactive" label="Inactive" />
        </div>
        <div class="flex flex-wrap items-center gap-4 pt-2">
          <AppAvatar name="Alice Johnson" size="sm" status="online" />
          <AppAvatar name="Bob Smith" size="md" status="away" />
          <AppAvatar name="Clara Chen" size="lg" status="offline" />
        </div>
      </div>

      <div class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <h3 class="text-sm font-semibold">Overlays (Modal & Drawer)</h3>
        <p class="text-xs text-(--fg-muted)">
          Accessible dialog and slide-over drawer components with keyboard escape support.
        </p>
        <div class="flex flex-wrap gap-2">
          <UButton color="primary" size="sm" @click="modalOpen = true">Open Modal</UButton>
          <UButton color="neutral" variant="outline" size="sm" @click="drawerOpen = true">
            Open Drawer
          </UButton>
        </div>
      </div>

      <div class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <h3 class="text-sm font-semibold">Empty State</h3>
        <AppEmptyState
          icon="i-lucide-inbox"
          title="No items found"
          description="Try creating a new record or clearing active filters."
        />
      </div>

      <div class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <h3 class="text-sm font-semibold">Loading Skeletons</h3>
        <AppLoadingSkeleton preset="card" />
        <AppLoadingSkeleton preset="text" />
      </div>
    </div>

    <AppModal
      v-model:open="modalOpen"
      title="Sample Modal"
      description="Clean accessible dialog powered by AppModal."
    >
      <p class="text-sm text-(--fg-secondary)">
        Modals support header, body, and footer slots across sm, md, and lg sizes.
      </p>
    </AppModal>

    <AppDrawer
      v-model:open="drawerOpen"
      title="Sample Drawer"
      description="Slide-over panel for detail views."
    >
      <p class="text-sm text-(--fg-secondary)">
        Use AppDrawer for inspecting audit metadata, contacts, or filter panels.
      </p>
    </AppDrawer>
  </div>
</template>
