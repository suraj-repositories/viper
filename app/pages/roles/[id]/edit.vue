<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'permission',
  permission: 'roles:manage',
})

const route = useRoute()
const router = useRouter()
const toast = useAppToast()
const roleId = computed(() => String(route.params.id))

interface PermissionItem {
  id: string
  name: string
  slug: string
  module: string
}

const [{ data: roleRes }, { data: permsRes }] = await Promise.all([
  useFetch<{
    success: boolean
    data: {
      id: string
      name: string
      slug: string
      description?: string | null
      permissionIds: string[]
    }
  }>(`/api/roles/${roleId.value}`),
  useFetch<{ success: boolean; data: { permissions: PermissionItem[] } }>('/api/permissions'),
])

const form = reactive({
  name: roleRes.value?.data.name ?? '',
  description: roleRes.value?.data.description ?? '',
  permissionIds: [...(roleRes.value?.data.permissionIds ?? [])],
})

const saving = ref(false)

const groupedPermissions = computed(() => {
  const groups = new Map<string, PermissionItem[]>()
  for (const perm of permsRes.value?.data.permissions ?? []) {
    const list = groups.get(perm.module) ?? []
    list.push(perm)
    groups.set(perm.module, list)
  }
  return Array.from(groups.entries())
})

function togglePermission(id: string, checked: boolean) {
  if (checked) {
    if (!form.permissionIds.includes(id)) form.permissionIds.push(id)
  } else {
    form.permissionIds = form.permissionIds.filter((item) => item !== id)
  }
}

async function onSubmit() {
  saving.value = true
  try {
    await $fetch(`/api/roles/${roleId.value}`, {
      method: 'PATCH',
      body: {
        name: form.name,
        description: form.description || null,
        permissionIds: form.permissionIds,
      },
    })
    toast.success({ title: 'Role updated' })
    await router.push('/roles')
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    toast.error({ title: fetchErr?.data?.error?.message || 'Unable to update role' })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-6">
    <AppPageHeader
      :title="`Edit Role: ${roleRes?.data.name || ''}`"
      subtitle="Update role details and assigned permissions."
    />

    <form class="space-y-6" @submit.prevent="onSubmit">
      <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-6 space-y-4">
        <AppFormField label="Role Name" name="name" required>
          <UInput v-model="form.name" required class="w-full" />
        </AppFormField>

        <AppFormField label="Description" name="description">
          <UTextarea v-model="form.description" class="w-full" />
        </AppFormField>
      </div>

      <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-6 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Assigned Permissions</h2>
        <div class="grid gap-5 sm:grid-cols-2">
          <div
            v-for="[moduleName, perms] in groupedPermissions"
            :key="moduleName"
            class="rounded-lg border border-(--border-default) bg-(--bg-elevated) p-4 space-y-2.5"
          >
            <p class="text-xs font-semibold tracking-wider text-(--fg-muted) uppercase">
              {{ moduleName }}
            </p>
            <div class="space-y-2">
              <UCheckbox
                v-for="perm in perms"
                :key="perm.id"
                :model-value="form.permissionIds.includes(perm.id)"
                :label="perm.name"
                :description="perm.slug"
                @update:model-value="togglePermission(perm.id, Boolean($event))"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-end gap-2">
        <UButton to="/roles" variant="outline" color="neutral">Cancel</UButton>
        <UButton type="submit" :loading="saving">Save Changes</UButton>
      </div>
    </form>
  </div>
</template>
