<script setup lang="ts"></script>

<template>
  <div class="grid gap-6 lg:grid-cols-2">
    <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-3">
      <h2 class="text-sm font-semibold text-(--fg-primary)">Card &amp; Text Skeletons</h2>
      <AppLoadingSkeleton preset="card" />
      <AppLoadingSkeleton preset="text" />
    </div>
    <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-3">
      <h2 class="text-sm font-semibold text-(--fg-primary)">Avatar &amp; Table Row Placeholders</h2>
      <div class="flex items-center gap-3">
        <div class="size-10 animate-pulse rounded-full bg-(--bg-subtle)" />
        <div class="flex-1 space-y-2">
          <div class="h-3 w-1/3 animate-pulse rounded bg-(--bg-subtle)" />
          <div class="h-2.5 w-2/3 animate-pulse rounded bg-(--bg-subtle)" />
        </div>
      </div>
      <AppLoadingSkeleton preset="table" :rows="3" />
    </div>
  </div>
</template>
