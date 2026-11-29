<script setup lang="ts" generic="T extends Record<string, unknown>">
export interface DataTableColumn<Row = Record<string, unknown>> {
  key: string
  label: string
  sortable?: boolean
  visible?: boolean
  class?: string
  formatter?: (value: unknown, row: Row) => string
}

export interface DataTableRowAction<Row = Record<string, unknown>> {
  label: string
  icon?: string
  color?: 'neutral' | 'error' | 'primary'
  onSelect: (row: Row) => void
}

const page = defineModel<number>('page', { default: 1 })
const pageSize = defineModel<number>('pageSize', { default: 20 })
const search = defineModel<string>('search', { default: '' })
const sortBy = defineModel<string | undefined>('sortBy', { default: undefined })
const sortOrder = defineModel<'asc' | 'desc'>('sortOrder', { default: 'desc' })
const selectedIds = defineModel<string[]>('selectedIds', { default: () => [] })

const props = withDefaults(
  defineProps<{
    rows: T[]
    columns: DataTableColumn<T>[]
    total: number
    rowKey?: string
    loading?: boolean
    error?: string | null
    selectable?: boolean
    searchable?: boolean
    searchPlaceholder?: string
    exportable?: boolean
    exportFilename?: string
    rowActions?: DataTableRowAction<T>[]
    emptyTitle?: string
    emptyDescription?: string
  }>(),
  {
    rowKey: 'id',
    loading: false,
    error: null,
    selectable: false,
    searchable: true,
    searchPlaceholder: 'Search...',
    exportable: true,
    exportFilename: 'export.csv',
    rowActions: () => [],
    emptyTitle: 'No records found',
    emptyDescription: 'Try adjusting your search or filter criteria.',
  },
)

const emit = defineEmits<{
  retry: []
  search: [value: string]
}>()

const hiddenColumns = ref<Set<string>>(
  new Set(props.columns.filter((c) => c.visible === false).map((c) => c.key)),
)

const visibleColumns = computed(() =>
  props.columns.filter((col) => !hiddenColumns.value.has(col.key)),
)

const columnVisibilityItems = computed(() =>
  props.columns.map((col) => ({
    label: col.label,
    type: 'checkbox' as const,
    checked: !hiddenColumns.value.has(col.key),
    onUpdateChecked: (checked: boolean) => {
      const next = new Set(hiddenColumns.value)
      if (checked) {
        next.delete(col.key)
      } else if (next.size < props.columns.length - 1) {
        next.add(col.key)
      }
      hiddenColumns.value = next
    },
  })),
)

function getRowId(row: T): string {
  return String(row[props.rowKey] ?? '')
}

const allSelected = computed(
  () =>
    props.rows.length > 0 && props.rows.every((row) => selectedIds.value.includes(getRowId(row))),
)

function toggleSelectAll(checked: boolean) {
  if (checked) {
    selectedIds.value = props.rows.map(getRowId)
  } else {
    selectedIds.value = []
  }
}

function toggleSelectRow(id: string, checked: boolean) {
  if (checked) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value = [...selectedIds.value, id]
    }
  } else {
    selectedIds.value = selectedIds.value.filter((item) => item !== id)
  }
}

function toggleSort(column: DataTableColumn<T>) {
  if (!column.sortable) return
  if (sortBy.value === column.key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortBy.value = column.key
    sortOrder.value = 'asc'
  }
  page.value = 1
}

function sanitizeCsvCell(raw: unknown): string {
  const str = raw == null ? '' : String(raw)
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str
  return `"${safe.replace(/"/g, '""')}"`
}

function exportCsv() {
  if (import.meta.server) return
  const cols = visibleColumns.value
  const header = cols.map((c) => sanitizeCsvCell(c.label)).join(',')
  const body = props.rows.map((row) =>
    cols
      .map((col) => {
        const val = col.formatter ? col.formatter(row[col.key], row) : row[col.key]
        return sanitizeCsvCell(val)
      })
      .join(','),
  )

  const csv = [header, ...body].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', props.exportFilename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function buildRowMenuItems(row: T) {
  return props.rowActions.map((action) => ({
    label: action.label,
    icon: action.icon,
    color: action.color,
    onSelect: () => action.onSelect(row),
  }))
}
</script>

<template>
  <div class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface)">
    <!-- Toolbar -->
    <div
      class="flex flex-col gap-3 border-b border-(--border-default) bg-(--bg-elevated) px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="flex flex-wrap items-center gap-2">
        <AppSearchInput
          v-if="searchable"
          v-model="search"
          :placeholder="searchPlaceholder"
          @search="emit('search', $event)"
        />
        <slot name="filters" />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <slot name="toolbar-actions" />

        <UDropdownMenu :items="[columnVisibilityItems]">
          <UButton
            variant="outline"
            color="neutral"
            size="sm"
            icon="i-lucide-columns-3"
            aria-label="Toggle columns"
          >
            Columns
          </UButton>
        </UDropdownMenu>

        <UButton
          v-if="exportable && rows.length > 0"
          variant="outline"
          color="neutral"
          size="sm"
          icon="i-lucide-download"
          @click="exportCsv"
        >
          Export CSV
        </UButton>
      </div>
    </div>

    <!-- Bulk Action Bar -->
    <div
      v-if="selectable && selectedIds.length > 0"
      class="flex items-center justify-between border-b border-(--border-default) bg-(--bg-subtle) px-4 py-2.5 text-sm"
    >
      <span class="font-medium text-(--fg-primary)"> {{ selectedIds.length }} selected </span>
      <div class="flex items-center gap-2">
        <slot name="bulk-actions" :selected-ids="selectedIds" />
        <UButton variant="ghost" color="neutral" size="xs" @click="selectedIds = []">
          Clear
        </UButton>
      </div>
    </div>

    <!-- States -->
    <div v-if="loading" class="p-4">
      <AppLoadingSkeleton preset="table" />
    </div>

    <div v-else-if="error" class="p-4">
      <AppErrorState :message="error" @retry="emit('retry')" />
    </div>

    <div v-else-if="rows.length === 0" class="p-4">
      <AppEmptyState :title="emptyTitle" :description="emptyDescription" icon="i-lucide-table-2" />
    </div>

    <!-- Table -->
    <div v-else class="max-h-[600px] overflow-auto">
      <table class="w-full border-collapse text-left text-sm">
        <thead class="sticky top-0 z-10 border-b border-(--border-default) bg-(--bg-elevated)">
          <tr>
            <th v-if="selectable" class="w-10 px-4 py-3">
              <UCheckbox
                :model-value="allSelected"
                aria-label="Select all rows"
                @update:model-value="toggleSelectAll(Boolean($event))"
              />
            </th>
            <th
              v-for="col in visibleColumns"
              :key="col.key"
              class="px-4 py-3 text-xs font-medium tracking-wide text-(--fg-muted) uppercase"
              :class="col.class"
            >
              <button
                v-if="col.sortable"
                type="button"
                class="inline-flex items-center gap-1 hover:text-(--fg-primary)"
                @click="toggleSort(col)"
              >
                <span>{{ col.label }}</span>
                <UIcon
                  :name="
                    sortBy === col.key
                      ? sortOrder === 'asc'
                        ? 'i-lucide-arrow-up'
                        : 'i-lucide-arrow-down'
                      : 'i-lucide-chevrons-up-down'
                  "
                  class="size-3.5"
                />
              </button>
              <span v-else>{{ col.label }}</span>
            </th>
            <th
              v-if="rowActions.length > 0 || $slots.actions"
              class="w-14 px-4 py-3 text-right text-xs font-medium tracking-wide text-(--fg-muted) uppercase"
            >
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>

        <tbody class="divide-y divide-(--border-default)">
          <tr
            v-for="row in rows"
            :key="getRowId(row)"
            class="transition-colors hover:bg-(--bg-elevated)"
          >
            <td v-if="selectable" class="px-4 py-3">
              <UCheckbox
                :model-value="selectedIds.includes(getRowId(row))"
                :aria-label="`Select row ${getRowId(row)}`"
                @update:model-value="toggleSelectRow(getRowId(row), Boolean($event))"
              />
            </td>
            <td
              v-for="col in visibleColumns"
              :key="col.key"
              class="px-4 py-3 text-(--fg-primary)"
              :class="col.class"
            >
              <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">
                {{ col.formatter ? col.formatter(row[col.key], row) : row[col.key] }}
              </slot>
            </td>
            <td v-if="rowActions.length > 0 || $slots.actions" class="px-4 py-3 text-right">
              <slot name="actions" :row="row">
                <UDropdownMenu :items="[buildRowMenuItems(row)]">
                  <UButton
                    variant="ghost"
                    color="neutral"
                    size="xs"
                    icon="i-lucide-more-horizontal"
                    aria-label="Row actions"
                  />
                </UDropdownMenu>
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <AppPagination
      v-if="!loading && !error && total > 0"
      v-model:page="page"
      v-model:page-size="pageSize"
      :total="total"
    />
  </div>
</template>
