<script setup lang="ts"></script>

<template>
  <div class="grid gap-6 lg:grid-cols-2">
    <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
      <h2 class="text-sm font-semibold text-(--fg-primary)">Theme Color Badges</h2>
      <div class="flex flex-wrap gap-2">
        <UBadge color="primary" variant="solid">Primary</UBadge>
        <UBadge color="success" variant="solid">Success</UBadge>
        <UBadge color="warning" variant="solid">Warning</UBadge>
        <UBadge color="error" variant="solid">Error</UBadge>
        <UBadge color="info" variant="solid">Info</UBadge>
        <UBadge color="neutral" variant="solid">Neutral</UBadge>
      </div>
      <div class="flex flex-wrap gap-2">
        <UBadge color="primary" variant="subtle">Primary Subtle</UBadge>
        <UBadge color="success" variant="subtle">Success Subtle</UBadge>
        <UBadge color="warning" variant="subtle">Warning Subtle</UBadge>
        <UBadge color="error" variant="subtle">Error Subtle</UBadge>
        <UBadge color="info" variant="outline">Info Outline</UBadge>
      </div>
    </section>

    <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
      <h2 class="text-sm font-semibold text-(--fg-primary)">Pill & Status Badges</h2>
      <div class="flex flex-wrap items-center gap-2">
        <AppStatusBadge status="active" label="Active" />
        <AppStatusBadge status="pending" label="Pending" />
        <AppStatusBadge status="suspended" label="Suspended" />
        <AppStatusBadge status="error" label="Failed" />
        <AppStatusBadge status="inactive" label="Inactive" />
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <span class="rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-white"
          >99+</span
        >
        <span
          class="rounded-full bg-(--ui-success)/15 px-2.5 py-0.5 text-xs font-medium text-(--ui-success)"
          >v2.4.0</span
        >
        <span
          class="rounded-full bg-(--ui-warning)/15 px-2.5 py-0.5 text-xs font-medium text-(--ui-warning)"
          >Beta</span
        >
      </div>
    </section>
  </div>
</template>
