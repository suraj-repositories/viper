<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'permission',
  permission: 'roles:read',
})

interface RoleItem {
  id: string
  name: string
  slug: string
  description?: string | null
  isSystem: boolean
  userCount: number
  permissionCount: number
}

const toast = useAppToast()
const { data, pending, error, refresh } = await useFetch<{ success: boolean; data: RoleItem[] }>(
  '/api/roles',
)

const rolesList = computed(() => data.value?.data ?? [])
const deleteTarget = ref<RoleItem | null>(null)
const deleteOpen = ref(false)
const deleting = ref(false)

function promptDelete(role: RoleItem) {
  deleteTarget.value = role
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await $fetch(`/api/roles/${deleteTarget.value.id}`, { method: 'DELETE' })
    toast.success({ title: 'Role deleted' })
    deleteOpen.value = false
    await refresh()
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    toast.error({ title: fetchErr?.data?.error?.message || 'Unable to delete role' })
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-6">
    <AppPageHeader title="Roles" subtitle="Manage access roles and their assigned permissions.">
      <template #primary>
        <AppPermissionGuard permission="roles:manage">
          <UButton to="/roles/create" icon="i-lucide-plus">Create Role</UButton>
        </AppPermissionGuard>
      </template>
    </AppPageHeader>

    <AppLoadingSkeleton v-if="pending" preset="table" />
    <AppErrorState v-else-if="error" message="Failed to load roles." @retry="refresh()" />
    <AppEmptyState
      v-else-if="rolesList.length === 0"
      title="No roles found"
      description="Create a custom role to get started."
      icon="i-lucide-shield"
    />

    <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="role in rolesList"
        :key="role.id"
        class="flex flex-col justify-between rounded-xl border border-(--border-default) bg-(--bg-surface) p-5"
      >
        <div>
          <div class="flex items-start justify-between gap-2">
            <div>
              <h2 class="text-base font-semibold text-(--fg-primary)">{{ role.name }}</h2>
              <p class="font-mono text-xs text-(--fg-muted)">{{ role.slug }}</p>
            </div>
            <UBadge v-if="role.isSystem" color="info" variant="subtle" size="xs">System</UBadge>
          </div>

          <p class="mt-3 line-clamp-2 text-xs text-(--fg-muted)">
            {{ role.description || 'No description provided.' }}
          </p>
        </div>

        <div class="mt-5 flex items-center justify-between border-t border-(--border-default) pt-3">
          <div class="flex items-center gap-3 text-xs text-(--fg-muted)">
            <span>{{ role.userCount }} users</span>
            <span>{{ role.permissionCount }} permissions</span>
          </div>

          <AppPermissionGuard permission="roles:manage">
            <div class="flex items-center gap-1">
              <UButton
                :to="`/roles/${role.id}/edit`"
                variant="ghost"
                color="neutral"
                size="xs"
                icon="i-lucide-pencil"
                aria-label="Edit role"
              />
              <UButton
                v-if="!role.isSystem"
                variant="ghost"
                color="error"
                size="xs"
                icon="i-lucide-trash-2"
                aria-label="Delete role"
                @click="promptDelete(role)"
              />
            </div>
          </AppPermissionGuard>
        </div>
      </div>
    </div>

    <AppConfirmDialog
      v-model:open="deleteOpen"
      variant="destructive"
      title="Delete Role"
      :description="`Are you sure you want to delete the '${deleteTarget?.name}' role?`"
      confirm-label="Delete Role"
      :loading="deleting"
      @confirm="confirmDelete"
    />
  </div>
</template>
