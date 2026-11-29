<script setup lang="ts">
definePageMeta({
  layout: false,
})

const authStore = useAuthStore()
const toast = useAppToast()
const password = ref('')
const unlocking = ref(false)

async function onUnlock() {
  if (!password.value) return
  unlocking.value = true
  try {
    await navigateTo('/dashboard')
    toast.success({ title: 'Session unlocked' })
  } finally {
    unlocking.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-(--bg-surface) p-4">
    <div
      class="w-full max-w-md space-y-6 rounded-xl border border-(--border-default) bg-(--bg-elevated) p-6 shadow-sm"
    >
      <div class="flex flex-col items-center space-y-2 text-center">
        <img src="/favicon.svg" alt="Viper" class="size-10" />
        <h1 class="text-lg font-semibold">Lock Screen</h1>
        <p class="text-xs text-(--fg-muted)">
          Enter your password to unlock your workspace session.
        </p>
      </div>

      <div class="flex flex-col items-center gap-2">
        <AppAvatar
          :src="authStore.profile?.avatarUrl"
          :name="authStore.profile?.fullName || authStore.user?.username || 'System Administrator'"
          size="lg"
          status="online"
        />
        <p class="text-sm font-medium">
          {{ authStore.profile?.fullName || authStore.user?.username || 'System Administrator' }}
        </p>
        <p class="text-xs text-(--fg-muted)">{{ authStore.user?.email || 'admin@viper.local' }}</p>
      </div>

      <form class="space-y-4" @submit.prevent="onUnlock">
        <AppFormField label="Password" name="password" required>
          <AppPasswordInput v-model="password" required placeholder="Enter password to unlock" />
        </AppFormField>

        <UButton type="submit" color="primary" block :loading="unlocking">Unlock</UButton>
      </form>

      <div class="text-center text-xs text-(--fg-muted)">
        Not you?
        <NuxtLink to="/auth/login" class="text-primary font-medium hover:underline">
          Sign in with another account
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
