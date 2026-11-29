export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore()

  if (!authStore.hydrated) {
    await authStore.fetchMe()
  }

  if (!authStore.isAuthenticated) {
    return navigateTo({
      path: '/auth/login',
      query: { redirect: to.fullPath },
    })
  }

  const requiredPermission = to.meta.permission as string | string[] | undefined
  const requiredRole = to.meta.role as string | string[] | undefined

  if (requiredRole && !authStore.hasRole(requiredRole)) {
    return navigateTo('/403')
  }

  if (requiredPermission && !authStore.hasPermission(requiredPermission)) {
    return navigateTo('/403')
  }
})
