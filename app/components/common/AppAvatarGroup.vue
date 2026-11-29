<script setup lang="ts">
import type { AvatarSize } from './AppAvatar.vue'

export interface AvatarGroupUser {
  id?: string
  name: string
  src?: string | null
}

const props = withDefaults(
  defineProps<{
    users: AvatarGroupUser[]
    max?: number
    size?: AvatarSize
  }>(),
  {
    max: 4,
    size: 'sm',
  },
)

const visibleUsers = computed(() => props.users.slice(0, props.max))
const overflowCount = computed(() => Math.max(0, props.users.length - props.max))
</script>

<template>
  <div class="flex items-center -space-x-2">
    <AppAvatar
      v-for="(user, index) in visibleUsers"
      :key="user.id ?? `${user.name}-${index}`"
      :src="user.src"
      :name="user.name"
      :size="size"
      class="rounded-full ring-2 ring-(--bg-surface)"
    />
    <span
      v-if="overflowCount > 0"
      class="inline-flex size-7 items-center justify-center rounded-full border border-(--border-default) bg-(--bg-subtle) text-[11px] font-medium text-(--fg-muted) ring-2 ring-(--bg-surface)"
    >
      +{{ overflowCount }}
    </span>
  </div>
</template>
