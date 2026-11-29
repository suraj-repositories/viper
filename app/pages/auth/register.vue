<script setup lang="ts">
const toast = useAppToast()
const router = useRouter()

const form = reactive({
  fullName: '',
  username: '',
  email: '',
  password: '',
  acceptTerms: false,
})

const loading = ref(false)
const errorMessage = ref<string | null>(null)

const passwordStrength = computed(() => {
  const pwd = form.password
  let score = 0
  if (pwd.length >= 8) score += 1
  if (/[A-Z]/.test(pwd)) score += 1
  if (/[a-z]/.test(pwd)) score += 1
  if (/[0-9]/.test(pwd)) score += 1
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1

  const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong']
  return {
    score,
    percent: (score / 5) * 100,
    label: pwd ? (labels[Math.max(0, score - 1)] ?? 'Weak') : '',
  }
})

async function onSubmit() {
  loading.value = true
  errorMessage.value = null

  try {
    await $fetch('/api/auth/register', {
      method: 'POST',
      body: form,
    })

    toast.success({
      title: 'Account created',
      description: 'Please check your email to verify your account.',
    })
    await router.push('/auth/login')
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    errorMessage.value =
      fetchErr?.data?.error?.message || 'Unable to register. Please check your details.'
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
          <UIcon name="i-lucide-user-plus" class="size-5 text-primary" />
        </div>
        <h1 class="text-xl font-semibold tracking-tight text-(--fg-primary)">Create an account</h1>
        <p class="mt-1 text-xs text-(--fg-muted)">Get started with Viper in seconds</p>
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
        <AppFormField label="Full Name" name="fullName" required>
          <UInput
            v-model="form.fullName"
            placeholder="Jane Doe"
            icon="i-lucide-user"
            autocomplete="name"
            required
            class="w-full"
          />
        </AppFormField>

        <AppFormField label="Username" name="username" required>
          <UInput
            v-model="form.username"
            placeholder="janedoe"
            icon="i-lucide-at-sign"
            autocomplete="username"
            required
            class="w-full"
          />
        </AppFormField>

        <AppFormField label="Email" name="email" required>
          <UInput
            v-model="form.email"
            type="email"
            placeholder="jane@example.com"
            icon="i-lucide-mail"
            autocomplete="email"
            required
            class="w-full"
          />
        </AppFormField>

        <AppFormField label="Password" name="password" required>
          <AppPasswordInput
            v-model="form.password"
            placeholder="At least 8 characters"
            autocomplete="new-password"
            required
          />
          <div v-if="form.password" class="mt-2 space-y-1">
            <UProgress :model-value="passwordStrength.percent" size="xs" />
            <p class="text-[11px] text-(--fg-muted)">
              Strength: <span class="font-medium">{{ passwordStrength.label }}</span>
            </p>
          </div>
        </AppFormField>

        <UCheckbox
          v-model="form.acceptTerms"
          label="I agree to the Terms of Service and Privacy Policy"
        />

        <UButton type="submit" block :loading="loading" :disabled="!form.acceptTerms">
          Create Account
        </UButton>
      </form>

      <p class="mt-6 text-center text-xs text-(--fg-muted)">
        Already have an account?
        <NuxtLink to="/auth/login" class="font-medium text-primary hover:underline">
          Sign in
        </NuxtLink>
      </p>
    </div>
  </main>
</template>
