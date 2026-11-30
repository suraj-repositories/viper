<script setup lang="ts">
import type { NotificationItem } from '~/components/common/AppNotificationCenter.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const toast = useAppToast()
const filter = ref<'all' | 'unread'>('all')
const page = ref(1)

const { data, pending, error, refresh } = await useFetch<{
  success: boolean
  data: { items: NotificationItem[]; unreadCount: number }
  meta?: { total: number }
}>('/api/notifications', {
  query: computed(() => ({
    page: page.value,
    limit: 20,
    unread: filter.value === 'unread' ? 'true' : 'false',
  })),
})

const items = computed(() => data.value?.data.items ?? [])
const unreadCount = computed(() => data.value?.data.unreadCount ?? 0)
const total = computed(() => data.value?.meta?.total ?? 0)

async function markRead(id: string) {
  if (id.startsWith('demo-notif-')) {
    const item = data.value?.data.items.find((n) => n.id === id)
    if (item && !item.readAt) {
      item.readAt = new Date().toISOString()
      if (data.value?.data) {
        data.value.data.unreadCount = Math.max(0, data.value.data.unreadCount - 1)
      }
    }
    return
  }
  await $fetch(`/api/notifications/${id}/read`, { method: 'PATCH' })
  await refresh()
}

async function markAllRead() {
  const hasOnlyDemo = data.value?.data.items.every((n) => n.id.startsWith('demo-notif-'))
  if (hasOnlyDemo && data.value?.data) {
    const now = new Date().toISOString()
    for (const item of data.value.data.items) {
      item.readAt = now
    }
    data.value.data.unreadCount = 0
    toast.success({ title: 'All notifications marked read' })
    return
  }
  await $fetch('/api/notifications/read-all', { method: 'POST' })
  toast.success({ title: 'All notifications marked read' })
  await refresh()
}

async function deleteNotification(id: string) {
  if (id.startsWith('demo-notif-') && data.value?.data) {
    const idx = data.value.data.items.findIndex((n) => n.id === id)
    if (idx !== -1) {
      const [removed] = data.value.data.items.splice(idx, 1)
      if (removed && !removed.readAt) {
        data.value.data.unreadCount = Math.max(0, data.value.data.unreadCount - 1)
      }
    }
    toast.success({ title: 'Notification deleted' })
    return
  }
  await $fetch(`/api/notifications/${id}`, { method: 'DELETE' })
  toast.success({ title: 'Notification deleted' })
  await refresh()
}
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader
      title="Notifications"
      subtitle="Stay updated on security alerts, system events, and account activity."
    >
      <template #secondary>
        <UButton
          v-if="unreadCount > 0"
          variant="outline"
          color="neutral"
          icon="i-lucide-check-check"
          @click="markAllRead"
        >
          Mark All Read
        </UButton>
      </template>
      <template #primary>
        <UButton
          to="/settings/notifications"
          variant="outline"
          color="neutral"
          icon="i-lucide-settings"
        >
          Preferences
        </UButton>
      </template>
    </AppPageHeader>

    <div class="flex items-center gap-2">
      <UButton
        size="xs"
        :variant="filter === 'all' ? 'solid' : 'outline'"
        color="neutral"
        @click="filter = 'all'"
      >
        All
      </UButton>
      <UButton
        size="xs"
        :variant="filter === 'unread' ? 'solid' : 'outline'"
        color="neutral"
        @click="filter = 'unread'"
      >
        Unread ({{ unreadCount }})
      </UButton>
    </div>

    <AppLoadingSkeleton v-if="pending" preset="table" :rows="5" />
    <AppErrorState v-else-if="error" message="Failed to load notifications." @retry="refresh()" />
    <AppEmptyState
      v-else-if="items.length === 0"
      title="No notifications"
      description="You have no notifications matching this filter."
      icon="i-lucide-bell-off"
    />

    <div
      v-else
      class="divide-y divide-(--border-default) overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface)"
    >
      <div
        v-for="item in items"
        :key="item.id"
        class="flex items-start justify-between gap-4 px-5 py-4 transition-colors hover:bg-(--bg-elevated)"
        :class="{ 'bg-(--bg-subtle)/40': !item.readAt }"
      >
        <div class="flex min-w-0 items-start gap-3">
          <span
            class="mt-1.5 size-2 shrink-0 rounded-full"
            :class="item.readAt ? 'bg-transparent' : 'bg-primary'"
          />
          <div class="min-w-0 space-y-1">
            <p class="text-sm font-medium text-(--fg-primary)">{{ item.title }}</p>
            <p class="text-xs text-(--fg-muted)">{{ item.message }}</p>
            <p class="font-mono text-[11px] text-(--fg-muted)">
              {{ new Date(item.createdAt).toLocaleString() }}
            </p>
          </div>
        </div>

        <div class="flex shrink-0 items-center gap-1">
          <UButton
            v-if="!item.readAt"
            size="xs"
            variant="ghost"
            color="neutral"
            icon="i-lucide-check"
            aria-label="Mark as read"
            @click="markRead(item.id)"
          />
          <UButton
            size="xs"
            variant="ghost"
            color="error"
            icon="i-lucide-trash-2"
            aria-label="Delete notification"
            @click="deleteNotification(item.id)"
          />
        </div>
      </div>

      <AppPagination v-if="total > 20" v-model:page="page" :total="total" />
    </div>
  </div>
</template>
