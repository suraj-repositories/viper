<script setup lang="ts">
const { syncFromServer } = useThemeEngine()
const toast = useAppToast()
const router = useRouter()

const code = ref('')
const loading = ref(false)
const errorMessage = ref<string | null>(null)

async function onSubmit() {
  loading.value = true
  errorMessage.value = null

  try {
    const res = await $fetch<{
      success: boolean
      data: { preferences?: Record<string, unknown> | null }
    }>('/api/auth/2fa/verify', {
      method: 'POST',
      body: { code: code.value },
    })

    if (res.data.preferences) {
      syncFromServer(res.data.preferences as Parameters<typeof syncFromServer>[0])
    }

    toast.success({ title: 'Verified successfully' })
    await router.push('/dashboard')
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    errorMessage.value = fetchErr?.data?.error?.message || 'Invalid verification code.'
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
          <UIcon name="i-lucide-shield-check" class="size-5 text-primary" />
        </div>
        <h1 class="text-xl font-semibold tracking-tight text-(--fg-primary)">
          Two-Factor Authentication
        </h1>
        <p class="mt-1 text-xs text-(--fg-muted)">
          Enter the 6-digit code from your authenticator app or a recovery code
        </p>
      </div>

      <UAlert
        v-if="errorMessage"
        color="error"
        variant="subtle"
        icon="i-lucide-alert-circle"
        :title="errorMessage"
        class="mb-4"
      />

      <form class="space-y-4" @submit.prevent="onSubmit">
        <AppFormField label="Verification or Recovery Code" name="code" required>
          <UInput
            v-model="code"
            placeholder="123456 or ABCD-EFGH"
            icon="i-lucide-key"
            class="w-full font-mono"
            autocomplete="one-time-code"
            required
          />
        </AppFormField>

        <UButton type="submit" block :loading="loading">Verify &amp; Sign In</UButton>
      </form>

      <p class="mt-6 text-center text-xs text-(--fg-muted)">
        <NuxtLink to="/auth/login" class="font-medium text-primary hover:underline">
          Back to sign in
        </NuxtLink>
      </p>
    </div>
  </main>
</template>
