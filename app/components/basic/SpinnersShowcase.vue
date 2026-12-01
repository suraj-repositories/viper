<script setup lang="ts"></script>

<template>
  <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
    <h2 class="text-sm font-semibold text-(--fg-primary)">Loading Spinners &amp; Sizes</h2>
    <div class="flex flex-wrap items-center gap-6">
      <UIcon name="i-lucide-loader-2" class="size-4 animate-spin text-primary" />
      <UIcon name="i-lucide-loader-2" class="size-6 animate-spin text-primary" />
      <UIcon name="i-lucide-loader-2" class="size-8 animate-spin text-emerald-500" />
      <UIcon name="i-lucide-refresh-cw" class="size-6 animate-spin text-amber-500" />
      <span
        class="inline-block size-6 animate-spin rounded-full border-2 border-primary border-t-transparent"
      />
    </div>
  </div>
</template>
