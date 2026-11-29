<script setup lang="ts">
import type { DataTableColumn, DataTableRowAction } from '~/components/tables/AppDataTable.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'permission',
  permission: 'users:read',
})

interface UserRow {
  id: string
  email: string
  username: string
  fullName?: string | null
  avatarUrl?: string | null
  status: string
  roles: Array<{ id: string; name: string; slug: string }>
  createdAt: string
  [key: string]: unknown
}

const router = useRouter()
const toast = useAppToast()
const { hasPermission } = usePermissions()

const page = ref(1)
const pageSize = ref(20)
const search = ref('')
const statusFilter = ref<string>('all')
const roleFilter = ref<string>('all')
const sortBy = ref<string | undefined>('createdAt')
const sortOrder = ref<'asc' | 'desc'>('desc')
const selectedIds = ref<string[]>([])

const { data: rolesRes } = await useFetch<{
  success: boolean
  data: Array<{ id: string; name: string; slug: string }>
}>('/api/roles')

const { data, pending, error, refresh } = await useFetch<{
  success: boolean
  data: UserRow[]
  meta?: { total: number }
}>('/api/users', {
  query: computed(() => ({
    page: page.value,
    limit: pageSize.value,
    search: search.value || undefined,
    status: statusFilter.value === 'all' ? undefined : statusFilter.value,
    role: roleFilter.value === 'all' ? undefined : roleFilter.value,
    sortBy: sortBy.value,
    sortOrder: sortOrder.value,
  })),
})

const rows = computed(() => data.value?.data ?? [])
const total = computed(() => data.value?.meta?.total ?? 0)

const columns: DataTableColumn<UserRow>[] = [
  { key: 'user', label: 'User', sortable: true },
  { key: 'username', label: 'Username', sortable: true },
  { key: 'roles', label: 'Roles' },
  { key: 'status', label: 'Status', sortable: true },
  {
    key: 'createdAt',
    label: 'Joined',
    sortable: true,
    formatter: (v) => new Date(String(v)).toLocaleDateString(),
  },
]

const confirmDialog = reactive<{
  open: boolean
  title: string
  description: string
  confirmLabel: string
  variant: 'standard' | 'destructive'
  loading: boolean
  action: (() => Promise<void>) | null
}>({
  open: false,
  title: '',
  description: '',
  confirmLabel: 'Confirm',
  variant: 'standard',
  loading: false,
  action: null,
})

function openConfirm(opts: {
  title: string
  description: string
  confirmLabel: string
  variant?: 'standard' | 'destructive'
  action: () => Promise<void>
}) {
  confirmDialog.title = opts.title
  confirmDialog.description = opts.description
  confirmDialog.confirmLabel = opts.confirmLabel
  confirmDialog.variant = opts.variant ?? 'standard'
  confirmDialog.action = opts.action
  confirmDialog.open = true
}

async function executeConfirm() {
  if (!confirmDialog.action) return
  confirmDialog.loading = true
  try {
    await confirmDialog.action()
    confirmDialog.open = false
    selectedIds.value = []
    await refresh()
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    toast.error({ title: fetchErr?.data?.error?.message || 'Action failed' })
  } finally {
    confirmDialog.loading = false
  }
}

const rowActions = computed<DataTableRowAction<UserRow>[]>(() => {
  const actions: DataTableRowAction<UserRow>[] = [
    {
      label: 'View Details',
      icon: 'i-lucide-eye',
      onSelect: (row) => router.push(`/users/${row.id}`),
    },
  ]

  if (hasPermission('users:update')) {
    actions.push({
      label: 'Edit User',
      icon: 'i-lucide-pencil',
      onSelect: (row) => router.push(`/users/${row.id}/edit`),
    })
    actions.push({
      label: 'Toggle Suspend',
      icon: 'i-lucide-ban',
      onSelect: (row) => {
        const nextStatus = row.status === 'suspended' ? 'active' : 'suspended'
        openConfirm({
          title: nextStatus === 'suspended' ? 'Suspend User' : 'Activate User',
          description: `Set ${row.email} status to ${nextStatus}?`,
          confirmLabel: nextStatus === 'suspended' ? 'Suspend' : 'Activate',
          variant: nextStatus === 'suspended' ? 'destructive' : 'standard',
          action: async () => {
            await $fetch(`/api/users/${row.id}/status`, {
              method: 'PATCH',
              body: { status: nextStatus },
            })
            toast.success({ title: `User ${nextStatus}` })
          },
        })
      },
    })
  }

  if (hasPermission('users:delete')) {
    actions.push({
      label: 'Delete User',
      icon: 'i-lucide-trash-2',
      color: 'error',
      onSelect: (row) => {
        openConfirm({
          title: 'Delete User',
          description: `Soft-delete ${row.email}? Their active sessions will be revoked.`,
          confirmLabel: 'Delete',
          variant: 'destructive',
          action: async () => {
            await $fetch(`/api/users/${row.id}`, { method: 'DELETE' })
            toast.success({ title: 'User deleted' })
          },
        })
      },
    })
  }

  return actions
})

function runBulk(action: 'activate' | 'suspend' | 'delete') {
  openConfirm({
    title: `Bulk ${action}`,
    description: `Apply '${action}' to ${selectedIds.value.length} selected users?`,
    confirmLabel: 'Confirm',
    variant: action === 'activate' ? 'standard' : 'destructive',
    action: async () => {
      await $fetch('/api/users/bulk', {
        method: 'POST',
        body: { userIds: selectedIds.value, action },
      })
      toast.success({ title: `Bulk ${action} completed` })
    },
  })
}

const roleOptions = computed(() => [
  { label: 'All Roles', value: 'all' },
  ...(rolesRes.value?.data ?? []).map((r) => ({ label: r.name, value: r.slug })),
])

const statusOptions = [
  { label: 'All Statuses', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Pending', value: 'pending' },
  { label: 'Suspended', value: 'suspended' },
]
</script>

<template>
  <div class="mx-auto max-w-7xl space-y-6">
    <AppPageHeader title="Users" subtitle="Manage user accounts, roles, and access status.">
      <template #secondary>
        <UButton
          to="/api/users/export"
          external
          variant="outline"
          color="neutral"
          icon="i-lucide-download"
        >
          Export CSV
        </UButton>
      </template>
      <template #primary>
        <AppPermissionGuard permission="users:create">
          <UButton to="/users/create" icon="i-lucide-user-plus">Create User</UButton>
        </AppPermissionGuard>
      </template>
    </AppPageHeader>

    <AppDataTable
      v-model:page="page"
      v-model:page-size="pageSize"
      v-model:search="search"
      v-model:sort-by="sortBy"
      v-model:sort-order="sortOrder"
      v-model:selected-ids="selectedIds"
      :rows="rows"
      :columns="columns"
      :total="total"
      :loading="pending"
      :error="error ? 'Failed to load users.' : null"
      selectable
      :exportable="false"
      :row-actions="rowActions"
      search-placeholder="Search name, email, username..."
      @retry="refresh()"
    >
      <template #filters>
        <AppSelectMenu v-model="statusFilter" :items="statusOptions" class="w-36" />
        <AppSelectMenu v-model="roleFilter" :items="roleOptions" class="w-36" />
      </template>

      <template #bulk-actions>
        <UButton size="xs" variant="outline" color="neutral" @click="runBulk('activate')">
          Activate
        </UButton>
        <UButton size="xs" variant="outline" color="warning" @click="runBulk('suspend')">
          Suspend
        </UButton>
        <UButton size="xs" variant="outline" color="error" @click="runBulk('delete')">
          Delete
        </UButton>
      </template>

      <template #cell-user="{ row }">
        <NuxtLink :to="`/users/${row.id}`" class="flex items-center gap-3 hover:underline">
          <AppAvatar :src="row.avatarUrl" :name="row.fullName || row.username" size="sm" />
          <div class="min-w-0">
            <p class="truncate text-sm font-medium text-(--fg-primary)">
              {{ row.fullName || row.username }}
            </p>
            <p class="truncate text-xs text-(--fg-muted)">{{ row.email }}</p>
          </div>
        </NuxtLink>
      </template>

      <template #cell-roles="{ row }">
        <div class="flex flex-wrap gap-1">
          <UBadge
            v-for="role in row.roles"
            :key="role.id"
            color="neutral"
            variant="subtle"
            size="xs"
          >
            {{ role.name }}
          </UBadge>
        </div>
      </template>

      <template #cell-status="{ row }">
        <AppStatusBadge :status="row.status" />
      </template>
    </AppDataTable>

    <AppConfirmDialog
      v-model:open="confirmDialog.open"
      :title="confirmDialog.title"
      :description="confirmDialog.description"
      :confirm-label="confirmDialog.confirmLabel"
      :variant="confirmDialog.variant"
      :loading="confirmDialog.loading"
      @confirm="executeConfirm"
    />
  </div>
</template>
