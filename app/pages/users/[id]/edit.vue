<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'permission',
  permission: 'users:update',
})

const route = useRoute()
const router = useRouter()
const toast = useAppToast()
const userId = computed(() => String(route.params.id))

const [{ data: userRes }, { data: rolesRes }] = await Promise.all([
  useFetch<{
    success: boolean
    data: {
      user: {
        id: string
        email: string
        username: string
        status: 'active' | 'pending' | 'suspended'
      }
      profile: {
        fullName?: string | null
        avatarUrl?: string | null
        phone?: string | null
        bio?: string | null
      } | null
      roles: Array<{ id: string; name: string }>
    }
  }>(`/api/users/${userId.value}`),
  useFetch<{ success: boolean; data: Array<{ id: string; name: string }> }>('/api/roles'),
])

const form = reactive({
  fullName: userRes.value?.data.profile?.fullName ?? '',
  username: userRes.value?.data.user.username ?? '',
  email: userRes.value?.data.user.email ?? '',
  phone: userRes.value?.data.profile?.phone ?? '',
  bio: userRes.value?.data.profile?.bio ?? '',
  status: userRes.value?.data.user.status ?? 'active',
  roleIds: (userRes.value?.data.roles ?? []).map((r) => r.id),
  avatarUrl: userRes.value?.data.profile?.avatarUrl ?? null,
})

const saving = ref(false)

const roleOptions = computed(() =>
  (rolesRes.value?.data ?? []).map((r) => ({ label: r.name, value: r.id })),
)

const statusOptions = [
  { label: 'Active', value: 'active' },
  { label: 'Pending', value: 'pending' },
  { label: 'Suspended', value: 'suspended' },
]

async function onAvatarChange(dataUrl: string | null) {
  if (dataUrl) {
    await $fetch(`/api/users/${userId.value}/avatar`, {
      method: 'POST',
      body: { avatarUrl: dataUrl },
    })
    toast.success({ title: 'Avatar updated' })
  } else {
    await $fetch(`/api/users/${userId.value}/avatar`, { method: 'DELETE' })
    toast.success({ title: 'Avatar removed' })
  }
}

async function onSubmit() {
  saving.value = true
  try {
    await $fetch(`/api/users/${userId.value}`, {
      method: 'PATCH',
      body: {
        fullName: form.fullName,
        username: form.username,
        email: form.email,
        phone: form.phone || null,
        bio: form.bio || null,
        status: form.status,
        roleIds: form.roleIds,
      },
    })
    toast.success({ title: 'User updated' })
    await router.push(`/users/${userId.value}`)
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    toast.error({ title: fetchErr?.data?.error?.message || 'Unable to update user' })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-6">
    <AppPageHeader title="Edit User" :subtitle="form.email" />

    <form
      class="space-y-6 rounded-xl border border-(--border-default) bg-(--bg-surface) p-6"
      @submit.prevent="onSubmit"
    >
      <AppFormField label="Avatar" name="avatar">
        <AppAvatarUpload
          v-model="form.avatarUrl"
          :name="form.fullName || form.username"
          @change="onAvatarChange"
        />
      </AppFormField>

      <div class="grid gap-4 sm:grid-cols-2">
        <AppFormField label="Full Name" name="fullName" required>
          <UInput v-model="form.fullName" required class="w-full" />
        </AppFormField>

        <AppFormField label="Username" name="username" required>
          <UInput v-model="form.username" required class="w-full" />
        </AppFormField>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <AppFormField label="Email" name="email" required>
          <UInput v-model="form.email" type="email" required class="w-full" />
        </AppFormField>

        <AppFormField label="Phone" name="phone">
          <UInput v-model="form.phone" class="w-full" />
        </AppFormField>
      </div>

      <AppFormField label="Bio" name="bio">
        <UTextarea v-model="form.bio" class="w-full" />
      </AppFormField>

      <div class="grid gap-4 sm:grid-cols-2">
        <AppFormField label="Status" name="status">
          <AppSelectMenu v-model="form.status" :items="statusOptions" />
        </AppFormField>

        <AppFormField label="Roles" name="roleIds">
          <AppSelectMenu v-model="form.roleIds" :items="roleOptions" multiple />
        </AppFormField>
      </div>

      <div class="flex items-center justify-end gap-2 pt-2">
        <UButton :to="`/users/${userId}`" variant="outline" color="neutral">Cancel</UButton>
        <UButton type="submit" :loading="saving">Save Changes</UButton>
      </div>
    </form>
  </div>
</template>
