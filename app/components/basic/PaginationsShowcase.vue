<script setup lang="ts">
// Pagination state
const currentPage = ref(3)
const totalPages = 8
</script>

<template>
  <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-sm font-semibold text-(--fg-primary)">Page Navigation Controls</h2>
      <span class="text-xs text-(--fg-muted)">Page {{ currentPage }} of {{ totalPages }}</span>
    </div>
    <div class="flex flex-wrap items-center gap-1.5">
      <UButton
        size="xs"
        variant="outline"
        color="neutral"
        icon="i-lucide-chevron-left"
        :disabled="currentPage <= 1"
        @click="currentPage--"
      >
        Prev
      </UButton>
      <UButton
        v-for="p in totalPages"
        :key="p"
        size="xs"
        :variant="currentPage === p ? 'solid' : 'ghost'"
        :color="currentPage === p ? 'primary' : 'neutral'"
        @click="currentPage = p"
      >
        {{ p }}
      </UButton>
      <UButton
        size="xs"
        variant="outline"
        color="neutral"
        trailing-icon="i-lucide-chevron-right"
        :disabled="currentPage >= totalPages"
        @click="currentPage++"
      >
        Next
      </UButton>
    </div>
  </div>
</template>
