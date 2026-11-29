<script setup lang="ts">
const authStore = useAuthStore()

if (!authStore.hydrated) {
  await authStore.fetchMe()
}

await navigateTo(authStore.isAuthenticated ? '/dashboard' : '/auth/login', { replace: true })
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-(--bg-surface) p-6">
    <UIcon name="i-lucide-loader-2" class="size-6 animate-spin text-primary" />
  </main>
</template>
