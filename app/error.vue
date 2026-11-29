<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const errorMeta = computed(() => {
  const code = props.error.statusCode ?? 500

  if (code === 403) {
    return {
      code: 403,
      icon: 'i-lucide-shield-alert',
      title: 'Access Denied',
      description: 'You do not have permission to view this resource.',
    }
  }

  if (code === 404) {
    return {
      code: 404,
      icon: 'i-lucide-file-question',
      title: 'Page Not Found',
      description: 'The page you are looking for does not exist or has been moved.',
    }
  }

  return {
    code,
    icon: 'i-lucide-server-crash',
    title: 'Something Went Wrong',
    description: props.error.message || 'An unexpected server error occurred. Please try again.',
  }
})

function handleGoHome() {
  clearError({ redirect: '/' })
}

function handleGoBack() {
  if (import.meta.client && window.history.length > 1) {
    window.history.back()
    return
  }
  clearError({ redirect: '/' })
}
</script>

<template>
  <UApp>
    <main class="flex min-h-screen items-center justify-center bg-default p-6">
      <div
        class="flex w-full max-w-md flex-col items-center rounded-xl border border-default bg-elevated p-8 text-center"
      >
        <div
          class="mb-4 flex size-12 items-center justify-center rounded-lg border border-default bg-default"
        >
          <UIcon :name="errorMeta.icon" class="size-6 text-primary" />
        </div>

        <span class="font-mono text-xs font-medium tracking-wider text-muted uppercase">
          Error {{ errorMeta.code }}
        </span>

        <h1 class="mt-2 text-xl font-semibold tracking-tight text-highlighted">
          {{ errorMeta.title }}
        </h1>

        <p class="mt-2 text-sm text-muted">
          {{ errorMeta.description }}
        </p>

        <div class="mt-6 flex items-center gap-3">
          <UButton
            variant="outline"
            color="neutral"
            icon="i-lucide-arrow-left"
            @click="handleGoBack"
          >
            Go Back
          </UButton>
          <UButton icon="i-lucide-home" @click="handleGoHome"> Return Home </UButton>
        </div>
      </div>
    </main>
  </UApp>
</template>
