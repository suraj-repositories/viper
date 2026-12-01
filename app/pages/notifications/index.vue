<script setup lang="ts">
import type { NotificationItem } from '~/components/common/AppNotificationCenter.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const toast = useAppToast()

const filter = ref<'all' | 'unread'>('all')
const page = ref(1)
const pageSize = 20

const activeAction = ref<string | null>(null)

const { data, pending, error, refresh } = await useFetch<{
  success: boolean
  data: {
    items: NotificationItem[]
    unreadCount: number
  }
  meta?: {
    total: number
  }
}>('/api/notifications', {
  query: computed(() => ({
    page: page.value,
    limit: pageSize,
    unread: filter.value === 'unread' ? 'true' : 'false',
  })),
})

const items = computed(() => data.value?.data.items ?? [])
const unreadCount = computed(() => data.value?.data.unreadCount ?? 0)
const total = computed(() => data.value?.meta?.total ?? items.value.length)

const filters = [
  {
    label: 'All notifications',
    value: 'all',
    icon: 'i-lucide-inbox',
  },
  {
    label: 'Unread',
    value: 'unread',
    icon: 'i-lucide-mail',
  },
] as const

function changeFilter(value: 'all' | 'unread') {
  if (filter.value === value) return

  page.value = 1
  filter.value = value
}

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Unknown date'
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short',
  }).format(date)
}

/**
 * Update demo notifications without making API requests.
 */
function updateDemoNotifications(
  updatedItems: NotificationItem[],
  updatedUnreadCount: number,
  removedCount = 0,
) {
  if (!data.value) return

  data.value = {
    ...data.value,
    data: {
      ...data.value.data,
      items: updatedItems,
      unreadCount: Math.max(0, updatedUnreadCount),
    },
    meta: {
      total: Math.max(0, total.value - removedCount),
    },
  }
}

function toIsoDatetime(value: string | Date | undefined): string | undefined {
  if (!value) return undefined
  return value instanceof Date ? value.toISOString() : value
}

/**
 * Mark an individual notification as read.
 */
async function markRead(id: string) {
  if (activeAction.value) return

  const item = items.value.find((notification) => notification.id === id)

  if (!item || item.readAt) return

  activeAction.value = `read-${id}`

  try {
    if (id.startsWith('demo-notif-')) {
      const updatedItems = items.value.map((notification) =>
        notification.id === id
          ? {
              ...notification,
              readAt: new Date().toISOString(),
            }
          : notification,
      )

      updateDemoNotifications(
        filter.value === 'unread'
          ? updatedItems.filter((notification) => !notification.readAt)
          : updatedItems,
        unreadCount.value - 1,
        filter.value === 'unread' ? 1 : 0,
      )

      return
    }

    await $fetch(`/api/notifications/${id}/read`, {
      method: 'PATCH',
    })

    await refresh()
  } catch {
    toast.error({
      title: 'Unable to mark notification as read',
    })
  } finally {
    activeAction.value = null
  }
}

/**
 * Mark every notification as read.
 */
async function markAllRead() {
  if (activeAction.value || unreadCount.value === 0) return

  activeAction.value = 'read-all'

  try {
    const hasOnlyDemo =
      items.value.length > 0 && items.value.every((item) => item.id.startsWith('demo-notif-'))

    if (hasOnlyDemo) {
      const now = new Date().toISOString()

      updateDemoNotifications(
        filter.value === 'unread'
          ? []
          : items.value.map((item) => ({
              ...item,
              readAt: item.readAt ?? now,
            })),
        0,
        filter.value === 'unread' ? total.value : 0,
      )
    } else {
      await $fetch('/api/notifications/read-all', {
        method: 'POST',
      })

      await refresh()
    }

    toast.success({
      title: 'All caught up',
      description: 'All notifications have been marked as read.',
    })
  } catch {
    toast.error({
      title: 'Unable to update notifications',
    })
  } finally {
    activeAction.value = null
  }
}

/**
 * Delete an individual notification.
 */
async function deleteNotification(id: string) {
  if (activeAction.value) return

  activeAction.value = `delete-${id}`

  try {
    if (id.startsWith('demo-notif-')) {
      const item = items.value.find((notification) => notification.id === id)

      if (!item) return

      updateDemoNotifications(
        items.value.filter((notification) => notification.id !== id),
        unreadCount.value - (item.readAt ? 0 : 1),
        1,
      )
    } else {
      await $fetch(`/api/notifications/${id}`, {
        method: 'DELETE',
      })

      if (items.value.length === 1 && page.value > 1) {
        page.value--
      } else {
        await refresh()
      }
    }

    toast.success({
      title: 'Notification deleted',
    })
  } catch {
    toast.error({
      title: 'Unable to delete notification',
    })
  } finally {
    activeAction.value = null
  }
}
</script>

<template>
  <div class="w-full space-y-6">
    <!-- Page header -->
    <AppPageHeader
      title="Notifications"
      subtitle="Manage your notifications and stay up to date with your account."
    >
      <template #secondary>
        <UButton
          variant="outline"
          color="neutral"
          icon="i-lucide-check-check"
          :loading="activeAction === 'read-all'"
          :disabled="!unreadCount || !!activeAction || pending"
          @click="markAllRead"
        >
          Mark all as read
        </UButton>
      </template>

      <template #primary>
        <UButton
          to="/settings/notifications"
          variant="outline"
          color="neutral"
          icon="i-lucide-settings-2"
        >
          Preferences
        </UButton>
      </template>
    </AppPageHeader>

    <!-- Notification overview -->
    <div
      class="flex flex-col gap-5 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="flex items-center gap-4">
        <div
          class="relative flex size-12 shrink-0 items-center justify-center rounded-xl border border-(--border-default) bg-(--bg-elevated)"
        >
          <UIcon name="i-lucide-bell" class="size-6 text-(--fg-primary)" />

          <span
            v-if="unreadCount > 0"
            class="absolute -end-1 -top-1 size-3 rounded-full border-2 border-(--bg-surface) bg-primary"
          />
        </div>

        <div>
          <h2 class="text-sm font-semibold text-(--fg-primary)">
            {{ unreadCount > 0 ? 'You have new notifications' : 'You’re all caught up' }}
          </h2>

          <p class="mt-1 text-xs leading-relaxed text-(--fg-muted)">
            {{
              unreadCount > 0
                ? `You have ${unreadCount} unread notification${unreadCount === 1 ? '' : 's'} waiting for your attention.`
                : 'There are no unread notifications at the moment.'
            }}
          </p>
        </div>
      </div>

      <div class="flex shrink-0 items-center gap-3">
        <div class="flex items-center gap-2 rounded-lg border border-(--border-default) px-3 py-2">
          <span class="size-2 rounded-full bg-primary" />

          <span class="text-xs font-medium text-(--fg-muted)"> Unread </span>

          <span class="text-sm font-semibold text-(--fg-primary)">
            {{ unreadCount }}
          </span>
        </div>

        <UTooltip text="Refresh notifications">
          <UButton
            color="neutral"
            variant="outline"
            icon="i-lucide-refresh-cw"
            aria-label="Refresh notifications"
            :loading="pending"
            :disabled="!!activeAction"
            @click="refresh()"
          />
        </UTooltip>
      </div>
    </div>

    <!-- Notification inbox -->
    <section class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface)">
      <!-- Inbox header -->
      <div
        class="flex flex-wrap items-center justify-between gap-3 border-b border-(--border-default) px-4 py-4 sm:px-5"
      >
        <!-- Filters -->
        <div
          class="inline-flex items-center gap-1 rounded-lg border border-(--border-default) bg-(--bg-elevated) p-1"
        >
          <button
            v-for="tab in filters"
            :key="tab.value"
            type="button"
            :aria-pressed="filter === tab.value"
            :disabled="!!activeAction"
            class="flex items-center gap-2 rounded-md border border-transparent px-3 py-2 text-xs font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
            :class="
              filter === tab.value
                ? 'border-(--border-default) bg-(--bg-surface) text-(--fg-primary) shadow-sm'
                : 'text-(--fg-muted) hover:text-(--fg-primary)'
            "
            @click="changeFilter(tab.value)"
          >
            <UIcon :name="tab.icon" class="size-4" />

            <span>{{ tab.label }}</span>

            <span
              v-if="tab.value === 'unread' && unreadCount > 0"
              class="inline-flex min-w-5 items-center justify-center rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary"
            >
              {{ unreadCount > 99 ? '99+' : unreadCount }}
            </span>
          </button>
        </div>

        <!-- Result count -->
        <span class="text-xs text-(--fg-muted)">
          {{ total }} notification{{ total === 1 ? '' : 's' }}
        </span>
      </div>

      <!-- Loading state -->
      <div v-if="pending" class="divide-y divide-(--border-default)">
        <div v-for="index in 5" :key="index" class="flex items-start gap-4 p-5">
          <USkeleton class="size-11 shrink-0 rounded-xl" />

          <div class="flex-1 space-y-3">
            <USkeleton class="h-4 w-40" />
            <USkeleton class="h-3 w-full max-w-md" />
            <USkeleton class="h-3 w-28" />
          </div>

          <USkeleton class="size-8 rounded-lg" />
        </div>
      </div>

      <!-- Error state -->
      <div v-else-if="error" class="p-6">
        <AppErrorState message="Failed to load notifications." @retry="refresh()" />
      </div>

      <!-- Empty state -->
      <div
        v-else-if="items.length === 0"
        class="flex flex-col items-center justify-center px-6 py-20 text-center"
      >
        <div
          class="mb-5 flex size-16 items-center justify-center rounded-2xl border border-(--border-default) bg-(--bg-elevated)"
        >
          <UIcon
            :name="filter === 'unread' ? 'i-lucide-check-check' : 'i-lucide-bell-off'"
            class="size-7 text-(--fg-muted)"
          />
        </div>

        <h3 class="text-base font-semibold text-(--fg-primary)">
          {{ filter === 'unread' ? 'You’re all caught up!' : 'No notifications yet' }}
        </h3>

        <p class="mt-2 max-w-xs text-sm leading-relaxed text-(--fg-muted)">
          {{
            filter === 'unread'
              ? 'You have no unread notifications. New updates will appear here.'
              : 'When you receive notifications about your account, they will appear here.'
          }}
        </p>

        <UButton
          v-if="filter === 'unread'"
          class="mt-5"
          color="neutral"
          variant="outline"
          icon="i-lucide-inbox"
          @click="changeFilter('all')"
        >
          View all notifications
        </UButton>
      </div>

      <!-- Notification list -->
      <div v-else class="divide-y divide-(--border-default)">
        <article
          v-for="item in items"
          :key="item.id"
          class="group relative flex items-start gap-3 px-4 py-5 transition-colors duration-200 hover:bg-(--bg-elevated) sm:gap-4 sm:px-5"
          :class="{
            'bg-primary/3': !item.readAt,
          }"
        >
          <!-- Unread accent -->
          <div v-if="!item.readAt" class="absolute bottom-0 start-0 top-0 w-0.5 bg-primary" />

          <!-- Notification avatar or icon -->
          <div
            class="relative flex size-11 shrink-0 items-center justify-center rounded-xl border transition-colors"
            :class="
              item.readAt
                ? 'border-(--border-default) bg-(--bg-elevated) text-(--fg-muted)'
                : 'border-primary/15 bg-primary/10 text-primary'
            "
          >
            <!-- User avatar with automatic initials fallback -->
            <UAvatar
              v-if="item.user"
              :src="item.user.avatar || undefined"
              :alt="item.user.name"
              class="size-full rounded-xl"
            />

            <!-- Default notification icon -->
            <UIcon v-else name="i-lucide-bell" class="size-5" />

            <!-- Unread indicator -->
            <span
              v-if="!item.readAt"
              class="absolute -end-0.5 -top-0.5 size-2.5 rounded-full border-2 border-(--bg-surface) bg-primary"
            />
          </div>

          <!-- Notification content -->
          <div class="min-w-0 flex-1 space-y-2">
            <!-- Title -->
            <div class="flex flex-wrap items-center gap-2">
              <h3
                class="break-words text-sm leading-relaxed text-(--fg-primary)"
                :class="item.readAt ? 'font-medium' : 'font-semibold'"
              >
                {{ item.title }}
              </h3>

              <UBadge v-if="!item.readAt" color="primary" variant="soft" size="sm"> New </UBadge>
            </div>

            <!-- Message -->
            <p
              class="max-w-3xl whitespace-pre-wrap break-words text-sm leading-relaxed text-(--fg-muted)"
            >
              {{ item.message }}
            </p>

            <!-- Timestamp and status -->
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-(--fg-muted)">
              <time
                :datetime="toIsoDatetime(item.createdAt)"
                class="inline-flex items-center gap-1.5"
              >
                <UIcon name="i-lucide-clock-3" class="size-3.5" />
                {{
                  formatDate(
                    item.createdAt instanceof Date ? item.createdAt.toISOString() : item.createdAt,
                  )
                }}
              </time>

              <span class="size-1 rounded-full bg-(--fg-muted)/40" />

              <span class="inline-flex items-center gap-1">
                <UIcon
                  :name="item.readAt ? 'i-lucide-check' : 'i-lucide-circle'"
                  class="size-3.5"
                  :class="{ 'text-primary': !item.readAt }"
                />

                {{ item.readAt ? 'Read' : 'Unread' }}
              </span>
            </div>
          </div>

          <!-- Notification actions -->
          <div class="flex shrink-0 items-center gap-1">
            <UTooltip v-if="!item.readAt" text="Mark as read">
              <UButton
                color="neutral"
                variant="ghost"
                size="sm"
                icon="i-lucide-check"
                aria-label="Mark as read"
                :loading="activeAction === `read-${item.id}`"
                :disabled="!!activeAction"
                @click="markRead(item.id)"
              />
            </UTooltip>

            <UTooltip text="Delete notification">
              <UButton
                color="neutral"
                variant="ghost"
                size="sm"
                icon="i-lucide-trash-2"
                aria-label="Delete notification"
                class="hover:bg-error/10 hover:text-error"
                :loading="activeAction === `delete-${item.id}`"
                :disabled="!!activeAction"
                @click="deleteNotification(item.id)"
              />
            </UTooltip>
          </div>
        </article>
      </div>

      <!-- Pagination footer -->
      <div
        v-if="!pending && !error && total > pageSize"
        class="flex flex-wrap items-center justify-between gap-4 border-t border-(--border-default) px-5 py-4"
      >
        <p class="text-xs text-(--fg-muted)">
          Showing
          <span class="font-medium text-(--fg-primary)">
            {{ (page - 1) * pageSize + 1 }}–{{ Math.min(page * pageSize, total) }}
          </span>
          of
          <span class="font-medium text-(--fg-primary)">
            {{ total }}
          </span>
          notifications
        </p>

        <AppPagination v-model:page="page" :total="total" />
      </div>
    </section>

    <!-- Preferences footer -->
    <div class="flex flex-wrap items-center justify-between gap-3 px-1">
      <div class="flex items-center gap-2 text-xs text-(--fg-muted)">
        <UIcon name="i-lucide-info" class="size-4 shrink-0" />

        <span> You can customize which notifications you receive. </span>
      </div>

      <NuxtLink
        to="/settings/notifications"
        class="inline-flex items-center gap-1.5 text-xs font-medium text-primary transition-colors hover:underline"
      >
        Manage preferences

        <UIcon name="i-lucide-arrow-up-right" class="size-3.5" />
      </NuxtLink>
    </div>
  </div>
</template>
