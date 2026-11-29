<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'permission',
  permission: 'users:create',
})

const router = useRouter()
const toast = useAppToast()

const { data: rolesRes } = await useFetch<{
  success: boolean
  data: Array<{ id: string; name: string; slug: string }>
}>('/api/roles')

const form = reactive({
  fullName: '',
  username: '',
  email: '',
  password: '',
  status: 'active' as 'active' | 'pending' | 'suspended',
  roleIds: [] as string[],
  avatarUrl: null as string | null,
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

async function onSubmit() {
  saving.value = true
  try {
    const res = await $fetch<{ success: boolean; data: { id: string } }>('/api/users', {
      method: 'POST',
      body: {
        fullName: form.fullName,
        username: form.username,
        email: form.email,
        password: form.password,
        status: form.status,
        roleIds: form.roleIds,
      },
    })

    if (form.avatarUrl && res.data?.id) {
      await $fetch(`/api/users/${res.data.id}/avatar`, {
        method: 'POST',
        body: { avatarUrl: form.avatarUrl },
      })
    }

    toast.success({ title: 'User created' })
    await router.push('/users')
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    toast.error({ title: fetchErr?.data?.error?.message || 'Unable to create user' })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-6">
    <AppPageHeader title="Create User" subtitle="Add a new user account and assign roles." />

    <form
      class="space-y-6 rounded-xl border border-(--border-default) bg-(--bg-surface) p-6"
      @submit.prevent="onSubmit"
    >
      <AppFormField label="Avatar" name="avatar">
        <AppAvatarUpload v-model="form.avatarUrl" :name="form.fullName || form.username" />
      </AppFormField>

      <div class="grid gap-4 sm:grid-cols-2">
        <AppFormField label="Full Name" name="fullName" required>
          <UInput v-model="form.fullName" placeholder="Jane Doe" required class="w-full" />
        </AppFormField>

        <AppFormField label="Username" name="username" required>
          <UInput v-model="form.username" placeholder="janedoe" required class="w-full" />
        </AppFormField>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <AppFormField label="Email" name="email" required>
          <UInput
            v-model="form.email"
            type="email"
            placeholder="jane@example.com"
            required
            class="w-full"
          />
        </AppFormField>

        <AppFormField label="Password" name="password" required>
          <AppPasswordInput v-model="form.password" autocomplete="new-password" required />
        </AppFormField>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <AppFormField label="Status" name="status">
          <AppSelectMenu v-model="form.status" :items="statusOptions" />
        </AppFormField>

        <AppFormField label="Roles" name="roleIds">
          <AppSelectMenu
            v-model="form.roleIds"
            :items="roleOptions"
            multiple
            placeholder="Select roles..."
          />
        </AppFormField>
      </div>

      <div class="flex items-center justify-end gap-2 pt-2">
        <UButton to="/users" variant="outline" color="neutral">Cancel</UButton>
        <UButton type="submit" :loading="saving">Create User</UButton>
      </div>
    </form>
  </div>
</template>
