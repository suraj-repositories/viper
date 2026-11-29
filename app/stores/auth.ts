import { defineStore } from 'pinia'

export interface AuthUser {
  id: string
  email: string
  username: string
  status: string
  emailVerifiedAt?: string | null
  twoFactorEnabled?: boolean
}

export interface AuthProfile {
  userId: string
  fullName?: string | null
  avatarUrl?: string | null
  phone?: string | null
  bio?: string | null
  timezone?: string
  language?: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const profile = ref<AuthProfile | null>(null)
  const roles = ref<string[]>([])
  const permissions = ref<string[]>([])
  const hydrated = ref(false)
  const loading = ref(false)

  const isAuthenticated = computed(() => Boolean(user.value))

  function hasRole(role: string | string[]): boolean {
    const required = Array.isArray(role) ? role : [role]
    return required.some((r) => roles.value.includes(r))
  }

  function hasPermission(permission: string | string[]): boolean {
    if (roles.value.includes('super-admin')) return true
    const required = Array.isArray(permission) ? permission : [permission]
    return required.some((p) => permissions.value.includes(p))
  }

  async function fetchMe(force = false) {
    if (hydrated.value && !force) return
    loading.value = true
    try {
      const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
      const res = await $fetch<{
        success: boolean
        data: {
          user: AuthUser
          profile: AuthProfile | null
          roles: string[]
          permissions: string[]
          preferences?: Record<string, unknown> | null
        }
      }>('/api/auth/me', { headers })

      user.value = res.data.user
      profile.value = res.data.profile
      roles.value = res.data.roles
      permissions.value = res.data.permissions

      if (res.data.preferences) {
        useThemeEngine().syncFromServer(
          res.data.preferences as Parameters<
            ReturnType<typeof useThemeEngine>['syncFromServer']
          >[0],
        )
      }
    } catch {
      clear()
    } finally {
      hydrated.value = true
      loading.value = false
    }
  }

  async function logout() {
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    } finally {
      clear()
      await navigateTo('/auth/login')
    }
  }

  function clear() {
    user.value = null
    profile.value = null
    roles.value = []
    permissions.value = []
  }

  return {
    user,
    profile,
    roles,
    permissions,
    hydrated,
    loading,
    isAuthenticated,
    hasRole,
    hasPermission,
    fetchMe,
    logout,
    clear,
  }
})
