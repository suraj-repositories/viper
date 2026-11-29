export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore()

  if (!authStore.hydrated) {
    await authStore.fetchMe()
  }

  if (!authStore.isAuthenticated) {
    return navigateTo({
      path: '/auth/login',
      query: to.fullPath !== '/' ? { redirect: to.fullPath } : undefined,
    })
  }
})
