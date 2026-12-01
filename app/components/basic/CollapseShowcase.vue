<script setup lang="ts">
// Collapse state
const collapseOne = ref(true)
const collapseTwo = ref(false)
</script>

<template>
  <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
    <div class="flex flex-wrap gap-2">
      <UButton size="sm" @click="collapseOne = !collapseOne">
        {{ collapseOne ? 'Hide' : 'Show' }} Section A
      </UButton>
      <UButton size="sm" variant="outline" color="neutral" @click="collapseTwo = !collapseTwo">
        {{ collapseTwo ? 'Hide' : 'Show' }} Section B
      </UButton>
    </div>
    <div
      v-show="collapseOne"
      class="rounded-lg border border-(--border-default) bg-(--bg-elevated) p-4 text-xs text-(--fg-secondary)"
    >
      <strong>Section A:</strong> Standalone collapsible content block with instant toggle state.
    </div>
    <div
      v-show="collapseTwo"
      class="rounded-lg border border-(--border-default) bg-(--bg-elevated) p-4 text-xs text-(--fg-secondary)"
    >
      <strong>Section B:</strong> Secondary collapsible block that operates independently.
    </div>
  </div>
</template>
