<script setup lang="ts">
const route = useRoute()
const router = useRouter()

onMounted(async () => {
  if (route.query.status === 'success') {
    await router.replace('/dashboard')
  }
})
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-(--bg-surface) p-6">
    <div class="text-center space-y-2">
      <UIcon name="i-lucide-loader-2" class="mx-auto size-6 animate-spin text-primary" />
      <p class="text-sm text-(--fg-muted)">Completing sign in...</p>
    </div>
  </main>
</template>
