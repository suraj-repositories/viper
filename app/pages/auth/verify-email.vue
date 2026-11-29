<script setup lang="ts">
const route = useRoute()
const toast = useAppToast()

const token = computed(() => (typeof route.query.token === 'string' ? route.query.token : ''))
const status = ref<'idle' | 'verifying' | 'success' | 'error'>(token.value ? 'verifying' : 'idle')
const message = ref('')
const resendEmail = ref('')
const resending = ref(false)

async function verifyToken(rawToken: string) {
  status.value = 'verifying'
  try {
    await $fetch('/api/auth/verify-email', {
      method: 'POST',
      body: { token: rawToken },
    })
    status.value = 'success'
    message.value = 'Your email address has been verified. You can now sign in.'
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    status.value = 'error'
    message.value = fetchErr?.data?.error?.message || 'Verification link is invalid or expired.'
  }
}

async function handleResend() {
  if (!resendEmail.value) return
  resending.value = true
  try {
    await $fetch('/api/auth/resend-verification', {
      method: 'POST',
      body: { email: resendEmail.value },
    })
    toast.success({ title: 'Verification email sent if an unverified account exists.' })
  } catch {
    toast.error({ title: 'Unable to resend verification email right now.' })
  } finally {
    resending.value = false
  }
}

onMounted(() => {
  if (token.value) {
    verifyToken(token.value)
  }
})
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-(--bg-surface) p-6">
    <div
      class="w-full max-w-md rounded-xl border border-(--border-default) bg-(--bg-elevated) p-8 text-center"
    >
      <div
        class="mx-auto mb-4 flex size-11 items-center justify-center rounded-lg border border-(--border-default) bg-(--bg-surface)"
      >
        <UIcon
          :name="
            status === 'success'
              ? 'i-lucide-check-circle-2'
              : status === 'error'
                ? 'i-lucide-alert-circle'
                : 'i-lucide-mail-check'
          "
          class="size-5 text-primary"
        />
      </div>

      <h1 class="text-xl font-semibold text-(--fg-primary)">Email Verification</h1>

      <p v-if="status === 'verifying'" class="mt-2 text-sm text-(--fg-muted)">
        Verifying your email address...
      </p>

      <div v-else-if="status === 'success'" class="mt-3 space-y-4">
        <p class="text-sm text-(--fg-muted)">{{ message }}</p>
        <UButton to="/auth/login" block>Continue to Sign In</UButton>
      </div>

      <div v-else class="mt-3 space-y-4 text-left">
        <p class="text-center text-sm text-(--fg-muted)">
          {{ message || 'Enter your email below to receive a new verification link.' }}
        </p>

        <form class="space-y-3" @submit.prevent="handleResend">
          <AppFormField label="Email Address" name="email" required>
            <UInput
              v-model="resendEmail"
              type="email"
              placeholder="you@example.com"
              icon="i-lucide-mail"
              required
              class="w-full"
            />
          </AppFormField>
          <UButton type="submit" block :loading="resending">Resend Verification Link</UButton>
        </form>
      </div>
    </div>
  </main>
</template>
