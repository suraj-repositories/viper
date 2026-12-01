<script setup lang="ts">
export interface NotificationItem {
  id: string
  title: string
  message: string
  type?: 'info' | 'success' | 'warning' | 'error' | 'security'
  user?: {
    id: string
    name: string
    avatar?: string | null
  } | null
  link?: string | null
  readAt?: string | Date | null
  createdAt: string | Date
}

const props = withDefaults(
  defineProps<{
    notifications?: NotificationItem[]
    loading?: boolean
  }>(),
  {
    notifications: () => [],
    loading: false,
  },
)

const emit = defineEmits<{
  markRead: [id: string]
  markAllRead: []
}>()

const unreadCount = computed(() => props.notifications.filter((n) => !n.readAt).length)
</script>

<template>
  <UPopover>
    <UChip
      :text="unreadCount > 0 ? String(unreadCount) : undefined"
      :show="unreadCount > 0"
      color="error"
      :ui="{
        base: 'w-[16px] h-[16px] top-[5px] left-[9px] text-[10px]',
      }"
    >
      <UButton
        variant="ghost"
        color="neutral"
        icon="i-lucide-bell"
        aria-label="Open notifications"
      />
    </UChip>

    <template #content>
      <div class="w-90 divide-y divide-(--border-default)">
        <div class="flex items-center justify-between px-4 py-3">
          <span class="text-sm font-semibold text-(--fg-primary)">Notifications</span>
          <UButton v-if="unreadCount > 0" variant="link" size="xs" @click="emit('markAllRead')">
            Mark all read
          </UButton>
        </div>

        <div class="max-h-80 overflow-y-auto">
          <div v-if="loading" class="p-4">
            <AppLoadingSkeleton preset="text" :lines="3" />
          </div>

          <div
            v-else-if="notifications.length === 0"
            class="px-4 py-8 text-center text-xs text-(--fg-muted)"
          >
            You are all caught up.
          </div>

          <ul v-else class="divide-y divide-(--border-default)">
            <li
              v-for="item in notifications"
              :key="item.id"
              class="group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-(--bg-elevated)"
              :class="{ 'bg-primary/3': !item.readAt }"
            >
              <!-- Notification avatar or icon -->
              <div
                class="relative flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors"
                :class="
                  item.readAt
                    ? 'border-(--border-default) bg-(--bg-elevated) text-(--fg-muted)'
                    : 'border-primary/15 bg-primary/10 text-primary'
                "
              >
                <UAvatar
                  v-if="item.user"
                  :src="item.user.avatar || undefined"
                  :alt="item.user.name"
                  class="size-full rounded-lg"
                />

                <UIcon v-else name="i-lucide-bell" class="size-4" />

                <!-- Unread indicator -->
                <span
                  v-if="!item.readAt"
                  class="absolute -end-0.5 -top-0.5 size-2.5 rounded-full border-2 border-(--bg-surface) bg-primary"
                />
              </div>

              <!-- Notification content -->
              <div class="min-w-0 flex-1 space-y-1">
                <p
                  class="truncate text-xs text-(--fg-primary)"
                  :class="item.readAt ? 'font-medium' : 'font-semibold'"
                >
                  {{ item.title }}
                </p>

                <p class="line-clamp-2 text-xs leading-relaxed text-(--fg-muted)">
                  {{ item.message }}
                </p>
              </div>

              <!-- Notification action -->
              <UTooltip v-if="!item.readAt" text="Mark as read">
                <UButton
                  variant="ghost"
                  color="neutral"
                  size="xs"
                  icon="i-lucide-check"
                  aria-label="Mark notification as read"
                  class="shrink-0"
                  @click="emit('markRead', item.id)"
                />
              </UTooltip>
            </li>
          </ul>
        </div>

        <div class="px-4 py-2.5 text-center">
          <NuxtLink to="/notifications" class="text-xs font-medium text-primary hover:underline">
            View all notifications
          </NuxtLink>
        </div>
      </div>
    </template>
  </UPopover>
</template>
