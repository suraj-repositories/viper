<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    permission?: string | string[]
    role?: string | string[]
    requireAll?: boolean
  }>(),
  {
    permission: undefined,
    role: undefined,
    requireAll: false,
  },
)

// Uses auth store when available in Phase 5; falls back to empty sets until then.
const userPermissions = computed<Set<string>>(() => {
  const nuxtApp = useNuxtApp()
  const auth = (nuxtApp.$pinia as { state?: { value?: { auth?: { permissions?: string[] } } } })
    ?.state?.value?.auth
  return new Set(auth?.permissions ?? [])
})

const userRoles = computed<Set<string>>(() => {
  const nuxtApp = useNuxtApp()
  const auth = (nuxtApp.$pinia as { state?: { value?: { auth?: { roles?: string[] } } } })?.state
    ?.value?.auth
  return new Set(auth?.roles ?? [])
})

const isAllowed = computed(() => {
  const requiredPerms = props.permission
    ? Array.isArray(props.permission)
      ? props.permission
      : [props.permission]
    : []

  const requiredRoles = props.role ? (Array.isArray(props.role) ? props.role : [props.role]) : []

  if (requiredPerms.length === 0 && requiredRoles.length === 0) {
    return true
  }

  const permOk =
    requiredPerms.length === 0 ||
    (props.requireAll
      ? requiredPerms.every((p) => userPermissions.value.has(p))
      : requiredPerms.some((p) => userPermissions.value.has(p)))

  const roleOk =
    requiredRoles.length === 0 ||
    (props.requireAll
      ? requiredRoles.every((r) => userRoles.value.has(r))
      : requiredRoles.some((r) => userRoles.value.has(r)))

  return props.requireAll ? permOk && roleOk : permOk && roleOk
})
</script>

<template>
  <slot v-if="isAllowed" />
  <slot v-else name="fallback" />
</template>
