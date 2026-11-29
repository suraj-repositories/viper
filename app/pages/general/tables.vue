<script setup lang="ts">
import type { DataTableColumn } from '~/components/tables/AppDataTable.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const search = ref('')
const page = ref(1)
const pageSize = ref(10)

const rows = [
  { id: '1', name: 'Alice Johnson', role: 'Admin', status: 'active', joined: '2026-01-12' },
  { id: '2', name: 'Bob Smith', role: 'Manager', status: 'active', joined: '2026-02-04' },
  { id: '3', name: 'Clara Chen', role: 'User', status: 'pending', joined: '2026-03-19' },
  { id: '4', name: 'David Patel', role: 'User', status: 'suspended', joined: '2026-04-02' },
]

const columns: DataTableColumn[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'joined', label: 'Joined', sortable: true },
]

const filteredRows = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return rows
  return rows.filter((r) => r.name.toLowerCase().includes(q) || r.role.toLowerCase().includes(q))
})
</script>

<template>
  <div class="w-full space-y-5">
    <AppPageHeader
      title="Tables"
      subtitle="Sortable, searchable, and CSV-exportable AppDataTable showcase."
    />

    <AppDataTable
      v-model:search="search"
      v-model:page="page"
      v-model:page-size="pageSize"
      :rows="filteredRows"
      :columns="columns"
      :total="filteredRows.length"
      searchable
      exportable
      export-filename="viper-demo-table"
    />
  </div>
</template>
