<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    showBreadcrumbs?: boolean
  }>(),
  {
    subtitle: undefined,
    showBreadcrumbs: true,
  },
)
</script>

<template>
  <header class="flex flex-col gap-4">
    <div
      v-if="showBreadcrumbs || $slots.breadcrumbs"
      class="-mx-4 -mt-4 border-b border-(--border-default) px-4 py-2.5 sm:-mx-5 sm:-mt-5 sm:px-5"
    >
      <slot name="breadcrumbs">
        <AppBreadcrumb />
      </slot>
    </div>

    <div class="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
      <div class="min-w-0 space-y-1">
        <h1 class="truncate text-2xl font-semibold tracking-tight text-(--fg-primary)">
          {{ title }}
        </h1>
        <p v-if="subtitle" class="text-sm text-(--fg-muted)">
          {{ subtitle }}
        </p>
      </div>

      <div
        v-if="$slots.secondary || $slots.primary || $slots.actions"
        class="flex shrink-0 flex-wrap items-center gap-2"
      >
        <slot name="secondary" />
        <slot name="actions" />
        <slot name="primary" />
      </div>
    </div>
  </header>
</template>
