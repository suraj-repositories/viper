<script setup lang="ts">
const email = ref('')
const loading = ref(false)
const submitted = ref(false)

async function onSubmit() {
  loading.value = true
  try {
    await $fetch('/api/auth/forgot-password', {
      method: 'POST',
      body: { email: email.value },
    })
    submitted.value = true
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
          <UIcon name="i-lucide-key-round" class="size-5 text-primary" />
        </div>
        <h1 class="text-xl font-semibold tracking-tight text-(--fg-primary)">
          Reset your password
        </h1>
        <p class="mt-1 text-xs text-(--fg-muted)">
          Enter your email and we will send you a password reset link
        </p>
      </div>

      <UAlert
        v-if="submitted"
        color="success"
        variant="subtle"
        icon="i-lucide-mail-check"
        title="Check your inbox"
        description="If an account with that email exists, a password reset link has been sent."
      />

      <form v-else class="space-y-4" @submit.prevent="onSubmit">
        <AppFormField label="Email Address" name="email" required>
          <UInput
            v-model="email"
            type="email"
            placeholder="you@example.com"
            icon="i-lucide-mail"
            autocomplete="email"
            required
            class="w-full"
          />
        </AppFormField>

        <UButton type="submit" block :loading="loading">Send Reset Link</UButton>
      </form>

      <p class="mt-6 text-center text-xs text-(--fg-muted)">
        Remember your password?
        <NuxtLink to="/auth/login" class="font-medium text-primary hover:underline">
          Back to sign in
        </NuxtLink>
      </p>
    </div>
  </main>
</template>
