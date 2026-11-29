<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const authStore = useAuthStore()
const toast = useAppToast()

const { data } = await useFetch<{
  success: boolean
  data: {
    user: { email: string; username: string }
    profile: {
      fullName?: string | null
      avatarUrl?: string | null
      phone?: string | null
      bio?: string | null
      timezone?: string
      language?: string
    } | null
  }
}>('/api/account/profile')

const form = reactive({
  fullName: data.value?.data.profile?.fullName ?? '',
  username: data.value?.data.user.username ?? '',
  email: data.value?.data.user.email ?? '',
  phone: data.value?.data.profile?.phone ?? '',
  bio: data.value?.data.profile?.bio ?? '',
  timezone: data.value?.data.profile?.timezone ?? 'UTC',
  language: data.value?.data.profile?.language ?? 'en',
  avatarUrl: data.value?.data.profile?.avatarUrl ?? null,
})

const saving = ref(false)

const timezoneOptions = [
  { label: 'UTC', value: 'UTC' },
  { label: 'America/New_York', value: 'America/New_York' },
  { label: 'America/Los_Angeles', value: 'America/Los_Angeles' },
  { label: 'Europe/London', value: 'Europe/London' },
  { label: 'Asia/Kolkata', value: 'Asia/Kolkata' },
  { label: 'Asia/Tokyo', value: 'Asia/Tokyo' },
]

const languageOptions = [
  { label: 'English (en)', value: 'en' },
  { label: 'Spanish (es)', value: 'es' },
  { label: 'French (fr)', value: 'fr' },
  { label: 'German (de)', value: 'de' },
]

async function onSubmit() {
  saving.value = true
  try {
    await $fetch('/api/account/profile', {
      method: 'PATCH',
      body: {
        fullName: form.fullName,
        username: form.username,
        email: form.email,
        phone: form.phone || null,
        bio: form.bio || null,
        timezone: form.timezone,
        language: form.language,
        avatarUrl: form.avatarUrl,
      },
    })
    await authStore.fetchMe(true)
    toast.success({ title: 'Profile updated' })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    toast.error({ title: fetchErr?.data?.error?.message || 'Failed to update profile' })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-6">
    <AppPageHeader
      title="Profile Settings"
      subtitle="Manage your personal information, avatar, and regional preferences."
    />

    <form
      class="space-y-6 rounded-xl border border-(--border-default) bg-(--bg-surface) p-6"
      @submit.prevent="onSubmit"
    >
      <AppFormField label="Profile Photo" name="avatar">
        <AppAvatarUpload v-model="form.avatarUrl" :name="form.fullName || form.username" />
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
          <UInput v-model="form.phone" placeholder="+1 555 0100" class="w-full" />
        </AppFormField>
      </div>

      <AppFormField label="Bio" name="bio">
        <UTextarea
          v-model="form.bio"
          placeholder="Tell us a little about yourself..."
          class="w-full"
        />
      </AppFormField>

      <div class="grid gap-4 sm:grid-cols-2">
        <AppFormField label="Timezone" name="timezone">
          <AppSelectMenu v-model="form.timezone" :items="timezoneOptions" />
        </AppFormField>

        <AppFormField label="Language" name="language">
          <AppSelectMenu v-model="form.language" :items="languageOptions" />
        </AppFormField>
      </div>

      <div class="flex justify-end pt-2">
        <UButton type="submit" :loading="saving">Save Profile</UButton>
      </div>
    </form>
  </div>
</template>
