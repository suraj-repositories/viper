<script setup lang="ts">
const page = defineModel<number>('page', { default: 1 })
const pageSize = defineModel<number>('pageSize', { default: 20 })

const props = withDefaults(
  defineProps<{
    total: number
    pageSizeOptions?: number[]
  }>(),
  {
    pageSizeOptions: () => [10, 20, 50, 100],
  },
)

const rangeStart = computed(() => (props.total === 0 ? 0 : (page.value - 1) * pageSize.value + 1))
const rangeEnd = computed(() => Math.min(props.total, page.value * pageSize.value))

function onPageSizeChange(value: number) {
  pageSize.value = value
  page.value = 1
}
</script>

<template>
  <div
    class="flex flex-col gap-3 border-t border-(--border-default) px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
  >
    <div class="flex items-center gap-3 text-xs text-(--fg-muted)">
      <span>
        Showing <strong class="font-medium text-(--fg-primary)">{{ rangeStart }}</strong> to
        <strong class="font-medium text-(--fg-primary)">{{ rangeEnd }}</strong> of
        <strong class="font-medium text-(--fg-primary)">{{ total }}</strong> results
      </span>

      <div class="flex items-center gap-1.5">
        <label for="viper-page-size" class="sr-only">Rows per page</label>
        <USelect
          id="viper-page-size"
          :model-value="pageSize"
          :items="pageSizeOptions"
          size="xs"
          class="w-20"
          aria-label="Rows per page"
          @update:model-value="onPageSizeChange(Number($event))"
        />
      </div>
    </div>

    <UPagination
      v-model:page="page"
      :total="total"
      :items-per-page="pageSize"
      :sibling-count="1"
      show-edges
      size="sm"
    />
  </div>
</template>
