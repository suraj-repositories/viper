<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const toast = useAppToast()

const { data } = await useFetch<{
  success: boolean
  data: {
    notificationsJson?: {
      emailSecurityAlerts: boolean
      emailProductUpdates: boolean
      inAppAll: boolean
    }
  } | null
}>('/api/preferences')

const prefs = reactive({
  emailSecurityAlerts: data.value?.data?.notificationsJson?.emailSecurityAlerts ?? true,
  emailProductUpdates: data.value?.data?.notificationsJson?.emailProductUpdates ?? false,
  inAppAll: data.value?.data?.notificationsJson?.inAppAll ?? true,
})

const saving = ref(false)

async function savePreferences() {
  saving.value = true
  try {
    await $fetch('/api/preferences', {
      method: 'PATCH',
      body: { notificationsJson: prefs },
    })
    toast.success({ title: 'Notification preferences saved' })
  } catch {
    toast.error({ title: 'Failed to save preferences' })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-6">
    <AppPageHeader
      title="Notification Preferences"
      subtitle="Control how and when you receive email and in-app notifications."
    />

    <form
      class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-6"
      @submit.prevent="savePreferences"
    >
      <div class="flex items-center justify-between py-2">
        <div>
          <p class="text-sm font-medium text-(--fg-primary)">Security Alerts (Email)</p>
          <p class="text-xs text-(--fg-muted)">
            Receive email alerts for new logins, password resets, and 2FA changes.
          </p>
        </div>
        <USwitch v-model="prefs.emailSecurityAlerts" />
      </div>

      <div class="flex items-center justify-between border-t border-(--border-default) py-3">
        <div>
          <p class="text-sm font-medium text-(--fg-primary)">Product Updates (Email)</p>
          <p class="text-xs text-(--fg-muted)">
            Receive occasional release notes and feature announcements.
          </p>
        </div>
        <USwitch v-model="prefs.emailProductUpdates" />
      </div>

      <div class="flex items-center justify-between border-t border-(--border-default) py-3">
        <div>
          <p class="text-sm font-medium text-(--fg-primary)">In-App Notifications</p>
          <p class="text-xs text-(--fg-muted)">
            Show notifications in the top navigation bell center.
          </p>
        </div>
        <USwitch v-model="prefs.inAppAll" />
      </div>

      <div class="flex justify-end pt-2">
        <UButton type="submit" :loading="saving">Save Preferences</UButton>
      </div>
    </form>
  </div>
</template>
