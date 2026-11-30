<script setup lang="ts">
const { syncFromServer } = useThemeEngine()
const toast = useAppToast()
const router = useRouter()
const route = useRoute()

const form = reactive({
  identifier: 'user@gmail.com',
  password: 'Abc$123#xyZ',
  rememberMe: false,
})

const loading = ref(false)
const errorMessage = ref<string | null>(null)

async function onSubmit() {
  loading.value = true
  errorMessage.value = null

  try {
    const res = await $fetch<{
      success: boolean
      data: {
        requiresTwoFactor: boolean
        preferences?: Record<string, unknown> | null
      }
      error?: { message: string }
    }>('/api/auth/login', {
      method: 'POST',
      body: form,
    })

    if (res.data.requiresTwoFactor) {
      await router.push('/auth/two-factor')
      return
    }

    if (res.data.preferences) {
      syncFromServer(res.data.preferences as Parameters<typeof syncFromServer>[0])
    }

    toast.success({ title: 'Welcome back!' })
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
    await router.push(redirect)
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    errorMessage.value = fetchErr?.data?.error?.message || 'Unable to sign in. Please try again.'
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
        <h1 class="text-xl font-semibold tracking-tight text-(--fg-primary)">Sign in to Viper</h1>
        <p class="mt-1 text-xs text-(--fg-muted)">
          Enter your credentials to access your workspace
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
        <AppFormField label="Email or Username" name="identifier" required>
          <UInput
            v-model="form.identifier"
            placeholder="you@example.com or username"
            icon="i-lucide-user"
            autocomplete="username"
            required
            class="w-full"
          />
        </AppFormField>

        <AppFormField label="Password" name="password" required>
          <AppPasswordInput v-model="form.password" required />
        </AppFormField>

        <div class="flex items-center justify-between text-xs">
          <UCheckbox v-model="form.rememberMe" label="Remember me for 30 days" />
          <NuxtLink to="/auth/forgot-password" class="font-medium text-primary hover:underline">
            Forgot password?
          </NuxtLink>
        </div>

        <UButton type="submit" block :loading="loading"> Sign In </UButton>
      </form>

      <div class="my-5 flex items-center gap-3">
        <div class="h-px flex-1 bg-(--border-default)" />
        <span class="text-[11px] text-(--fg-muted) uppercase">Or continue with</span>
        <div class="h-px flex-1 bg-(--border-default)" />
      </div>

      <div class="grid grid-cols-2 gap-2">
        <UButton
          to="/api/auth/oauth/google"
          external
          variant="outline"
          color="neutral"
          icon="i-lucide-globe"
          class="justify-center"
        >
          Google
        </UButton>
        <UButton
          to="/api/auth/oauth/github"
          external
          variant="outline"
          color="neutral"
          icon="i-lucide-github"
          class="justify-center"
        >
          GitHub
        </UButton>
      </div>

      <p class="mt-6 text-center text-xs text-(--fg-muted)">
        Do not have an account?
        <NuxtLink to="/auth/register" class="font-medium text-primary hover:underline">
          Create one
        </NuxtLink>
      </p>
    </div>
  </main>
</template>
