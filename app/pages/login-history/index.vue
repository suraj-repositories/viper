<script setup lang="ts">
import type { DataTableColumn } from '~/components/tables/AppDataTable.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

interface LoginRow {
  id: string
  emailAttempted: string
  status: string
  ipAddress?: string | null
  userAgent?: string | null
  location?: string | null
  createdAt: string
  [key: string]: unknown
}

const page = ref(1)
const pageSize = ref(20)

const { data, pending, error, refresh } = await useFetch<{
  success: boolean
  data: LoginRow[]
  meta?: { total: number }
}>('/api/auth/login-history', {
  query: computed(() => ({
    page: page.value,
    limit: pageSize.value,
  })),
})

const rows = computed(() => data.value?.data ?? [])
const total = computed(() => data.value?.meta?.total ?? 0)

const columns: DataTableColumn<LoginRow>[] = [
  { key: 'emailAttempted', label: 'Identifier' },
  { key: 'status', label: 'Status' },
  { key: 'ipAddress', label: 'IP Address', formatter: (v) => (v ? String(v) : '—') },
  { key: 'location', label: 'Location', formatter: (v) => (v ? String(v) : '—') },
  {
    key: 'createdAt',
    label: 'Timestamp',
    formatter: (v) => new Date(String(v)).toLocaleString(),
  },
]
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-6">
    <AppPageHeader
      title="Login History"
      subtitle="Recent authentication attempts, IP addresses, and security statuses."
    />

    <AppDataTable
      v-model:page="page"
      v-model:page-size="pageSize"
      :rows="rows"
      :columns="columns"
      :total="total"
      :loading="pending"
      :error="error ? 'Failed to load login history.' : null"
      :searchable="false"
      export-filename="viper-login-history.csv"
      @retry="refresh()"
    >
      <template #cell-status="{ row }">
        <AppStatusBadge
          :status="row.status === 'success' || row.status === 'oauth_success' ? 'success' : 'error'"
          :label="row.status"
        />
      </template>
    </AppDataTable>
  </div>
</template>
