<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'permission',
  permission: 'permissions:read',
})

interface RoleItem {
  id: string
  name: string
  slug: string
  isSystem: boolean
}

interface PermissionItem {
  id: string
  name: string
  slug: string
  module: string
}

interface RolePermMapping {
  roleId: string
  permissionId: string
}

const toast = useAppToast()
const { hasPermission } = usePermissions()
const canManage = computed(() => hasPermission('roles:manage'))

const [{ data: rolesRes }, { data: permsRes, pending, refresh }] = await Promise.all([
  useFetch<{ success: boolean; data: RoleItem[] }>('/api/roles'),
  useFetch<{
    success: boolean
    data: { permissions: PermissionItem[]; roleMappings: RolePermMapping[] }
  }>('/api/permissions'),
])

const rolesList = computed(() => rolesRes.value?.data ?? [])
const permissionsList = computed(() => permsRes.value?.data.permissions ?? [])

const matrix = reactive<Record<string, Set<string>>>({})

watch(
  () => permsRes.value?.data.roleMappings,
  (mappings) => {
    for (const role of rolesList.value) {
      matrix[role.id] = new Set()
    }
    for (const m of mappings ?? []) {
      if (!matrix[m.roleId]) matrix[m.roleId] = new Set()
      matrix[m.roleId]!.add(m.permissionId)
    }
  },
  { immediate: true },
)

const savingRoleId = ref<string | null>(null)

async function toggleMatrixCell(roleId: string, permissionId: string, checked: boolean) {
  if (!canManage.value) return
  if (!matrix[roleId]) matrix[roleId] = new Set()

  if (checked) {
    matrix[roleId]!.add(permissionId)
  } else {
    matrix[roleId]!.delete(permissionId)
  }

  savingRoleId.value = roleId
  try {
    await $fetch(`/api/roles/${roleId}/permissions`, {
      method: 'PUT',
      body: { permissionIds: Array.from(matrix[roleId]!) },
    })
    toast.success({ title: 'Permissions updated' })
  } catch {
    toast.error({ title: 'Failed to update permissions' })
    await refresh()
  } finally {
    savingRoleId.value = null
  }
}
</script>

<template>
  <div class="mx-auto max-w-7xl space-y-6">
    <AppPageHeader
      title="Permissions Matrix"
      subtitle="View and toggle permissions across all roles."
    />

    <AppLoadingSkeleton v-if="pending" preset="table" />

    <div
      v-else
      class="overflow-x-auto rounded-xl border border-(--border-default) bg-(--bg-surface)"
    >
      <table class="w-full border-collapse text-left text-sm">
        <thead class="border-b border-(--border-default) bg-(--bg-elevated)">
          <tr>
            <th class="px-4 py-3 text-xs font-medium tracking-wide text-(--fg-muted) uppercase">
              Permission
            </th>
            <th
              v-for="role in rolesList"
              :key="role.id"
              class="px-4 py-3 text-center text-xs font-medium tracking-wide text-(--fg-muted) uppercase"
            >
              {{ role.name }}
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-(--border-default)">
          <tr
            v-for="perm in permissionsList"
            :key="perm.id"
            class="transition-colors hover:bg-(--bg-elevated)"
          >
            <td class="px-4 py-3">
              <p class="text-xs font-medium text-(--fg-primary)">{{ perm.name }}</p>
              <p class="font-mono text-[11px] text-(--fg-muted)">{{ perm.slug }}</p>
            </td>
            <td v-for="role in rolesList" :key="role.id" class="px-4 py-3 text-center">
              <div class="flex justify-center">
                <UCheckbox
                  :model-value="Boolean(matrix[role.id]?.has(perm.id))"
                  :disabled="!canManage || role.slug === 'super-admin' || savingRoleId === role.id"
                  :aria-label="`${role.name} - ${perm.slug}`"
                  @update:model-value="toggleMatrixCell(role.id, perm.id, Boolean($event))"
                />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
