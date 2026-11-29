<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})
</script>

<template>
  <div class="w-full space-y-5">
    <AppPageHeader
      title="Starter Page"
      subtitle="Clean full-width starter template for building new Viper modules."
    >
      <template #primary>
        <UButton to="/dashboard" color="primary" size="sm" icon="i-lucide-arrow-left">
          Back to Dashboard
        </UButton>
      </template>
    </AppPageHeader>

    <div class="grid gap-4 md:grid-cols-3">
      <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <h3 class="text-sm font-semibold">Full-Width Ready</h3>
        <p class="mt-1 text-xs text-(--fg-muted)">
          Designed with the fixed sidebar and edge-to-edge layout grid.
        </p>
      </div>
      <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <h3 class="text-sm font-semibold">Theme Aware</h3>
        <p class="mt-1 text-xs text-(--fg-muted)">
          Automatically adapts to Orange accent, Light mode, and Gray-Black Dark mode.
        </p>
      </div>
      <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <h3 class="text-sm font-semibold">RBAC Protected</h3>
        <p class="mt-1 text-xs text-(--fg-muted)">
          Protected by Nuxt route middleware and permission guards out of the box.
        </p>
      </div>
    </div>
  </div>
</template>
