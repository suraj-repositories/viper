<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const toast = useAppToast()

const token = computed(() => (typeof route.query.token === 'string' ? route.query.token : ''))
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const errorMessage = ref<string | null>(null)

async function onSubmit() {
  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match.'
    return
  }

  loading.value = true
  errorMessage.value = null

  try {
    await $fetch('/api/auth/reset-password', {
      method: 'POST',
      body: {
        token: token.value,
        password: password.value,
      },
    })
    toast.success({ title: 'Password reset successfully' })
    await router.push('/auth/login')
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    errorMessage.value = fetchErr?.data?.error?.message || 'Unable to reset password.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-(--bg-surface) p-6">
    <div class="w-full max-w-md rounded-xl border border-(--border-default) bg-(--bg-elevated) p-8">
      <div class="mb-6 flex flex-col items-center text-center">
        <div
          class="mb-3 flex size-10 items-center justify-center rounded-lg border border-(--border-default) bg-(--bg-surface)"
        >
          <UIcon name="i-lucide-lock-reset" class="size-5 text-primary" />
        </div>
        <h1 class="text-xl font-semibold tracking-tight text-(--fg-primary)">Set new password</h1>
        <p class="mt-1 text-xs text-(--fg-muted)">Choose a strong password for your account</p>
      </div>

      <UAlert
        v-if="!token"
        color="error"
        variant="subtle"
        icon="i-lucide-alert-circle"
        title="Missing reset token"
        description="Please use the password reset link sent to your email."
      />

      <template v-else>
        <UAlert
          v-if="errorMessage"
          color="error"
          variant="subtle"
          icon="i-lucide-alert-circle"
          :title="errorMessage"
          class="mb-4"
        />

        <form class="space-y-4" @submit.prevent="onSubmit">
          <AppFormField label="New Password" name="password" required>
            <AppPasswordInput
              v-model="password"
              placeholder="At least 8 characters"
              autocomplete="new-password"
              required
            />
          </AppFormField>

          <AppFormField label="Confirm New Password" name="confirmPassword" required>
            <AppPasswordInput
              v-model="confirmPassword"
              placeholder="Repeat new password"
              autocomplete="new-password"
              required
            />
          </AppFormField>

          <UButton type="submit" block :loading="loading">Reset Password</UButton>
        </form>
      </template>
    </div>
  </main>
</template>
