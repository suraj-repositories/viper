export default defineNuxtRouteMiddleware(async () => {
  const authStore = useAuthStore()

  if (!authStore.hydrated) {
    await authStore.fetchMe()
  }

  if (authStore.isAuthenticated) {
    return navigateTo('/dashboard')
  }
})
