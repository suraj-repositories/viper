<script setup lang="ts">
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away'

const props = withDefaults(
  defineProps<{
    src?: string | null
    alt?: string
    name?: string
    size?: AvatarSize
    status?: AvatarStatus
  }>(),
  {
    src: undefined,
    alt: undefined,
    name: '',
    size: 'md',
    status: undefined,
  },
)

const initials = computed(() => {
  const parts = props.name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  if (parts.length === 1) return (parts[0] ?? 'U').slice(0, 2).toUpperCase()
  return `${parts[0]?.[0] ?? ''}${parts[parts.length - 1]?.[0] ?? ''}`.toUpperCase()
})

const statusColorMap: Record<AvatarStatus, string> = {
  online: 'bg-emerald-500',
  away: 'bg-amber-500',
  busy: 'bg-rose-500',
  offline: 'bg-zinc-400',
}

const dotSizeMap: Record<AvatarSize, string> = {
  xs: 'size-1.5',
  sm: 'size-2',
  md: 'size-2.5',
  lg: 'size-3',
  xl: 'size-3.5',
}
</script>

<template>
  <div class="relative inline-flex shrink-0">
    <UAvatar
      :src="src || undefined"
      :alt="alt || name || 'User avatar'"
      :text="initials"
      :size="size"
    />
    <span
      v-if="status"
      class="absolute right-0 bottom-0 rounded-full ring-2 ring-(--bg-surface)"
      :class="[statusColorMap[status], dotSizeMap[size]]"
      :aria-label="`Status: ${status}`"
    />
  </div>
</template>
