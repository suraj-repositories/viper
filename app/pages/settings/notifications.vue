<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

interface NotificationPreferences {
  emailSecurityAlerts: boolean
  emailProductUpdates: boolean
  inAppAll: boolean
}

const toast = useAppToast()

const { data, status, refresh, error } = await useFetch<{
  success: boolean
  data: {
    notificationsJson?: NotificationPreferences
  } | null
}>('/api/preferences')

const defaultPreferences: NotificationPreferences = {
  emailSecurityAlerts: true,
  emailProductUpdates: false,
  inAppAll: true,
}

const prefs = reactive<NotificationPreferences>({
  ...defaultPreferences,
})

const savedPreferences = ref<NotificationPreferences>({
  ...defaultPreferences,
})

const saving = ref(false)

watch(
  data,
  (response) => {
    const preferences = {
      ...defaultPreferences,
      ...response?.data?.notificationsJson,
    }

    Object.assign(prefs, preferences)
    savedPreferences.value = { ...preferences }
  },
  { immediate: true },
)

const hasChanges = computed(() => {
  return (
    prefs.emailSecurityAlerts !== savedPreferences.value.emailSecurityAlerts ||
    prefs.emailProductUpdates !== savedPreferences.value.emailProductUpdates ||
    prefs.inAppAll !== savedPreferences.value.inAppAll
  )
})

const enabledCount = computed(() => {
  return Object.values(prefs).filter(Boolean).length
})

function resetPreferences() {
  Object.assign(prefs, savedPreferences.value)
}

async function savePreferences() {
  if (!hasChanges.value || saving.value || error.value) return

  saving.value = true

  const preferences = { ...prefs }

  try {
    await $fetch('/api/preferences', {
      method: 'PATCH',
      body: {
        notificationsJson: preferences,
      },
    })

    savedPreferences.value = preferences

    toast.success({
      title: 'Preferences saved',
      description: 'Your notification preferences have been updated.',
    })
  } catch {
    toast.error({
      title: 'Unable to save preferences',
      description: 'Something went wrong. Please try again.',
    })
  } finally {
    saving.value = false
  }
}

const notificationGroups = [
  {
    title: 'Email notifications',
    description: 'Manage the notifications delivered to your email address.',
    icon: 'i-lucide-mail',
    items: [
      {
        key: 'emailSecurityAlerts',
        title: 'Security alerts',
        description:
          'Receive alerts about new logins, password resets, and two-factor authentication changes.',
        icon: 'i-lucide-shield-check',
        recommended: true,
      },
      {
        key: 'emailProductUpdates',
        title: 'Product updates',
        description:
          'Stay informed about new features, improvements, and important product announcements.',
        icon: 'i-lucide-megaphone',
      },
    ],
  },
  {
    title: 'In-app notifications',
    description: 'Manage notifications displayed within your dashboard.',
    icon: 'i-lucide-bell',
    items: [
      {
        key: 'inAppAll',
        title: 'Dashboard notifications',
        description: 'Receive notifications through the notification center in your dashboard.',
        icon: 'i-lucide-bell-ring',
      },
    ],
  },
] satisfies {
  title: string
  description: string
  icon: string
  items: {
    key: keyof NotificationPreferences
    title: string
    description: string
    icon: string
    recommended?: boolean
  }[]
}[]
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader
      title="Notification Preferences"
      subtitle="Choose what you want to hear about and how you receive notifications."
    />

    <!-- Loading state -->
    <div v-if="status === 'pending'" class="space-y-4">
      <USkeleton class="h-24 w-full rounded-xl" />
      <USkeleton class="h-64 w-full rounded-xl" />
      <USkeleton class="h-44 w-full rounded-xl" />
    </div>

    <!-- Error state -->
    <div
      v-else-if="error"
      class="flex flex-col items-center rounded-xl border border-(--border-default) bg-(--bg-surface) px-6 py-12 text-center"
    >
      <UIcon name="i-lucide-circle-alert" class="mb-4 size-9 text-error" />

      <h3 class="font-semibold text-(--fg-primary)">Unable to load preferences</h3>

      <p class="mt-1 text-sm text-(--fg-muted)">
        Your notification preferences could not be loaded.
      </p>

      <UButton class="mt-5" icon="i-lucide-refresh-cw" variant="outline" @click="refresh()">
        Try again
      </UButton>
    </div>

    <form v-else class="space-y-6" @submit.prevent="savePreferences">
      <!-- Notification overview -->
      <div
        class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5"
      >
        <div class="flex items-center gap-4">
          <div
            class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
          >
            <UIcon name="i-lucide-bell" class="size-6" />
          </div>

          <div>
            <h3 class="text-sm font-semibold text-(--fg-primary)">Notification overview</h3>

            <p class="mt-1 text-xs text-(--fg-muted)">
              You're in control of the notifications you receive.
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2 rounded-lg border border-(--border-default) px-3 py-2">
          <span
            class="size-2 rounded-full"
            :class="enabledCount > 0 ? 'bg-success' : 'bg-neutral-400'"
          />

          <span class="text-xs font-medium text-(--fg-primary)">
            {{ enabledCount }} of 3 enabled
          </span>
        </div>
      </div>

      <!-- Notification groups -->
      <section
        v-for="group in notificationGroups"
        :key="group.title"
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface)"
      >
        <!-- Section header -->
        <div class="flex items-start gap-3 border-b border-(--border-default) px-5 py-4 sm:px-6">
          <UIcon :name="group.icon" class="mt-0.5 size-5 shrink-0 text-(--fg-muted)" />

          <div>
            <h2 class="text-sm font-semibold text-(--fg-primary)">
              {{ group.title }}
            </h2>

            <p class="mt-1 text-xs leading-relaxed text-(--fg-muted)">
              {{ group.description }}
            </p>
          </div>
        </div>

        <!-- Notification settings -->
        <div class="divide-y divide-(--border-default)">
          <div
            v-for="item in group.items"
            :key="item.key"
            class="flex items-start justify-between gap-4 px-5 py-5 transition-colors hover:bg-neutral-500/3 sm:px-6"
          >
            <div class="flex min-w-0 items-start gap-3 sm:gap-4">
              <!-- Setting icon -->
              <div
                class="hidden size-10 shrink-0 items-center justify-center rounded-lg border border-(--border-default) text-(--fg-muted) sm:flex"
              >
                <UIcon :name="item.icon" class="size-5" />
              </div>

              <!-- Setting details -->
              <div class="min-w-0 space-y-1.5">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 :id="`${item.key}-label`" class="text-sm font-medium text-(--fg-primary)">
                    {{ item.title }}
                  </h3>

                  <UBadge
                    v-if="'recommended' in item && item.recommended"
                    color="primary"
                    variant="soft"
                    size="sm"
                  >
                    Recommended
                  </UBadge>
                </div>

                <p
                  :id="`${item.key}-description`"
                  class="max-w-lg text-xs leading-relaxed text-(--fg-muted)"
                >
                  {{ item.description }}
                </p>

                <div class="flex items-center gap-1.5">
                  <span
                    class="size-1.5 rounded-full transition-colors"
                    :class="prefs[item.key] ? 'bg-success' : 'bg-neutral-400'"
                  />

                  <span
                    class="text-xs"
                    :class="prefs[item.key] ? 'text-success' : 'text-(--fg-muted)'"
                  >
                    {{ prefs[item.key] ? 'Enabled' : 'Disabled' }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Toggle -->
            <USwitch
              v-model="prefs[item.key]"
              :aria-labelledby="`${item.key}-label`"
              :aria-describedby="`${item.key}-description`"
              :disabled="saving"
              size="lg"
              class="mt-1 shrink-0"
            />
          </div>
        </div>
      </section>

      <!-- Information banner -->
      <div
        class="flex items-start gap-3 rounded-xl border border-(--border-default) bg-(--bg-surface) p-4"
      >
        <UIcon name="i-lucide-info" class="mt-0.5 size-5 shrink-0 text-(--fg-muted)" />

        <div>
          <p class="text-sm font-medium text-(--fg-primary)">About your notifications</p>

          <p class="mt-1 text-xs leading-relaxed text-(--fg-muted)">
            We recommend keeping security alerts enabled to stay informed about important changes
            and activity on your account. You can update your preferences at any time.
          </p>
        </div>
      </div>

      <!-- Form actions -->
      <div
        class="flex flex-col gap-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <!-- Save status -->
        <div class="flex items-center gap-2">
          <UIcon
            :name="hasChanges ? 'i-lucide-circle-alert' : 'i-lucide-circle-check'"
            class="size-4"
            :class="hasChanges ? 'text-warning' : 'text-success'"
          />

          <p class="text-xs text-(--fg-muted)" aria-live="polite">
            {{ hasChanges ? 'You have unsaved changes.' : 'All preferences are up to date.' }}
          </p>
        </div>

        <!-- Action buttons -->
        <div class="flex items-center justify-end gap-2">
          <UButton
            type="button"
            color="neutral"
            variant="outline"
            icon="i-lucide-rotate-ccw"
            :disabled="!hasChanges || saving"
            @click="resetPreferences"
          >
            Reset
          </UButton>

          <UButton
            type="submit"
            icon="i-lucide-check"
            :loading="saving"
            :disabled="!hasChanges || saving"
          >
            Save preferences
          </UButton>
        </div>
      </div>
    </form>
  </div>
</template>
