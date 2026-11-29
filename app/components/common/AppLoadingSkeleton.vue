<script setup lang="ts">
export type SkeletonPreset = 'card' | 'table' | 'chart' | 'avatar' | 'text'

withDefaults(
  defineProps<{
    preset?: SkeletonPreset
    lines?: number
    rows?: number
  }>(),
  {
    preset: 'text',
    lines: 3,
    rows: 5,
  },
)
</script>

<template>
  <div v-if="preset === 'card'" class="rounded-xl border border-(--border-default) p-5 space-y-4">
    <div class="flex items-center justify-between">
      <USkeleton class="h-4 w-28" />
      <USkeleton class="size-8 rounded-lg" />
    </div>
    <USkeleton class="h-8 w-36" />
    <USkeleton class="h-3 w-44" />
  </div>

  <div
    v-else-if="preset === 'table'"
    class="rounded-xl border border-(--border-default) overflow-hidden"
  >
    <div class="border-b border-(--border-default) bg-(--bg-elevated) px-4 py-3 flex gap-4">
      <USkeleton class="h-4 w-32" />
      <USkeleton class="h-4 w-40" />
      <USkeleton class="h-4 w-24" />
      <USkeleton class="ml-auto h-4 w-20" />
    </div>
    <div class="divide-y divide-(--border-default)">
      <div v-for="row in rows" :key="row" class="flex items-center gap-4 px-4 py-3.5">
        <USkeleton class="size-8 rounded-full shrink-0" />
        <USkeleton class="h-4 w-36" />
        <USkeleton class="h-4 w-44" />
        <USkeleton class="h-5 w-16 rounded-full" />
        <USkeleton class="ml-auto h-4 w-16" />
      </div>
    </div>
  </div>

  <div v-else-if="preset === 'chart'" class="rounded-xl border border-(--border-default) p-5">
    <div class="mb-4 flex items-center justify-between">
      <USkeleton class="h-4 w-32" />
      <USkeleton class="h-4 w-20" />
    </div>
    <div class="flex h-48 items-end gap-2 pt-4">
      <USkeleton class="h-24 flex-1 rounded-t" />
      <USkeleton class="h-36 flex-1 rounded-t" />
      <USkeleton class="h-28 flex-1 rounded-t" />
      <USkeleton class="h-44 flex-1 rounded-t" />
      <USkeleton class="h-32 flex-1 rounded-t" />
      <USkeleton class="h-40 flex-1 rounded-t" />
      <USkeleton class="h-20 flex-1 rounded-t" />
    </div>
  </div>

  <div v-else-if="preset === 'avatar'" class="flex items-center gap-3">
    <USkeleton class="size-10 rounded-full shrink-0" />
    <div class="space-y-2">
      <USkeleton class="h-4 w-28" />
      <USkeleton class="h-3 w-40" />
    </div>
  </div>

  <div v-else class="space-y-2.5">
    <USkeleton
      v-for="line in lines"
      :key="line"
      class="h-4"
      :class="line === lines ? 'w-3/4' : 'w-full'"
    />
  </div>
</template>
