export function usePermissions() {
  const authStore = useAuthStore()

  function hasRole(role: string | string[]): boolean {
    return authStore.hasRole(role)
  }

  function hasPermission(permission: string | string[]): boolean {
    return authStore.hasPermission(permission)
  }

  function hasAnyPermission(perms: string[]): boolean {
    return perms.some((p) => authStore.hasPermission(p))
  }

  function hasAllPermissions(perms: string[]): boolean {
    return perms.every((p) => authStore.hasPermission(p))
  }

  return {
    roles: computed(() => authStore.roles),
    permissions: computed(() => authStore.permissions),
    hasRole,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  }
}
