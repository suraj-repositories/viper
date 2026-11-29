<script setup lang="ts">
import type { DataTableColumn, DataTableRowAction } from '~/components/tables/AppDataTable.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'permission',
  permission: 'audit:read',
})

interface AuditRow {
  id: string
  actorEmail?: string | null
  actorUsername?: string | null
  action: string
  resource: string
  resourceId?: string | null
  metadata?: Record<string, unknown> | null
  ipAddress?: string | null
  createdAt: string
  [key: string]: unknown
}

const page = ref(1)
const pageSize = ref(20)
const search = ref('')
const resourceFilter = ref('all')
const drawerOpen = ref(false)
const inspectedRow = ref<AuditRow | null>(null)

const { data, pending, error, refresh } = await useFetch<{
  success: boolean
  data: AuditRow[]
  meta?: { total: number }
}>('/api/audit-logs', {
  query: computed(() => ({
    page: page.value,
    limit: pageSize.value,
    search: search.value || undefined,
    resource: resourceFilter.value === 'all' ? undefined : resourceFilter.value,
  })),
})

const rows = computed(() => data.value?.data ?? [])
const total = computed(() => data.value?.meta?.total ?? 0)

const columns: DataTableColumn<AuditRow>[] = [
  { key: 'action', label: 'Action' },
  { key: 'actorEmail', label: 'Actor', formatter: (v) => (v ? String(v) : 'System') },
  { key: 'resource', label: 'Resource' },
  { key: 'ipAddress', label: 'IP Address', formatter: (v) => (v ? String(v) : '—') },
  {
    key: 'createdAt',
    label: 'Timestamp',
    formatter: (v) => new Date(String(v)).toLocaleString(),
  },
]

const rowActions: DataTableRowAction<AuditRow>[] = [
  {
    label: 'Inspect Metadata',
    icon: 'i-lucide-file-json',
    onSelect: (row) => {
      inspectedRow.value = row
      drawerOpen.value = true
    },
  },
]

const resourceOptions = [
  { label: 'All Resources', value: 'all' },
  { label: 'User', value: 'user' },
  { label: 'Role', value: 'role' },
  { label: 'Session', value: 'session' },
  { label: 'App Settings', value: 'app_settings' },
]
</script>

<template>
  <div class="mx-auto max-w-7xl space-y-6">
    <AppPageHeader
      title="Audit Logs"
      subtitle="System-wide security and administrative activity trail."
    >
      <template #secondary>
        <UButton
          to="/api/audit-logs/export?format=json"
          external
          variant="outline"
          color="neutral"
          icon="i-lucide-file-json"
        >
          Export JSON
        </UButton>
      </template>
      <template #primary>
        <UButton to="/api/audit-logs/export?format=csv" external icon="i-lucide-download">
          Export CSV
        </UButton>
      </template>
    </AppPageHeader>

    <AppDataTable
      v-model:page="page"
      v-model:page-size="pageSize"
      v-model:search="search"
      :rows="rows"
      :columns="columns"
      :total="total"
      :loading="pending"
      :error="error ? 'Failed to load audit logs.' : null"
      :exportable="false"
      :row-actions="rowActions"
      search-placeholder="Search action, resource, actor..."
      @retry="refresh()"
    >
      <template #filters>
        <AppSelectMenu v-model="resourceFilter" :items="resourceOptions" class="w-40" />
      </template>

      <template #cell-action="{ row }">
        <span class="font-mono text-xs font-medium text-(--fg-primary)">{{ row.action }}</span>
      </template>
    </AppDataTable>

    <AppDrawer
      v-model:open="drawerOpen"
      title="Audit Event Details"
      :description="inspectedRow?.action"
    >
      <div v-if="inspectedRow" class="space-y-4 text-xs">
        <div class="space-y-2 rounded-lg border border-(--border-default) bg-(--bg-elevated) p-4">
          <div class="flex justify-between">
            <span class="text-(--fg-muted)">Actor</span>
            <span class="font-medium">{{ inspectedRow.actorEmail || 'System' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-(--fg-muted)">Resource</span>
            <span class="font-mono">{{ inspectedRow.resource }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-(--fg-muted)">Resource ID</span>
            <span class="font-mono">{{ inspectedRow.resourceId || '—' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-(--fg-muted)">IP Address</span>
            <span class="font-mono">{{ inspectedRow.ipAddress || '—' }}</span>
          </div>
        </div>

        <div>
          <p class="mb-2 font-medium text-(--fg-primary)">Sanitized Metadata</p>
          <pre
            class="overflow-x-auto rounded-lg border border-(--border-default) bg-(--bg-subtle) p-3 font-mono text-[11px]"
            >{{ JSON.stringify(inspectedRow.metadata ?? {}, null, 2) }}</pre>
        </div>
      </div>
    </AppDrawer>
  </div>
</template>
