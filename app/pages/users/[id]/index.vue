<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'permission',
  permission: 'users:read',
})

const route = useRoute()
const userId = computed(() => String(route.params.id))

interface UserDetailResponse {
  success: boolean
  data: {
    user: {
      id: string
      email: string
      username: string
      status: string
      emailVerifiedAt?: string | null
      createdAt: string
    }
    profile: {
      fullName?: string | null
      avatarUrl?: string | null
      phone?: string | null
      bio?: string | null
      timezone?: string
      language?: string
    } | null
    roles: Array<{ id: string; name: string; slug: string }>
    sessions: Array<{
      id: string
      ipAddress?: string | null
      deviceName?: string | null
      lastActiveAt: string
    }>
    recentActivity: Array<{
      id: string
      action: string
      resource: string
      resourceId?: string | null
      createdAt: string
    }>
  }
}

const { data, pending, error, refresh } = await useFetch<UserDetailResponse>(
  `/api/users/${userId.value}`,
)

const detail = computed(() => data.value?.data)
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-6">
    <AppPageHeader
      :title="detail?.profile?.fullName || detail?.user.username || 'User Details'"
      :subtitle="detail?.user.email"
    >
      <template #primary>
        <AppPermissionGuard permission="users:update">
          <UButton :to="`/users/${userId}/edit`" icon="i-lucide-pencil">Edit User</UButton>
        </AppPermissionGuard>
      </template>
    </AppPageHeader>

    <AppLoadingSkeleton v-if="pending" preset="card" />
    <AppErrorState v-else-if="error" message="Failed to load user." @retry="refresh()" />

    <div v-else-if="detail" class="grid gap-6 lg:grid-cols-12">
      <!-- Profile Summary -->
      <section
        class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-6 lg:col-span-5"
      >
        <div class="flex items-center gap-4">
          <AppAvatar
            :src="detail.profile?.avatarUrl"
            :name="detail.profile?.fullName || detail.user.username"
            size="xl"
          />
          <div class="min-w-0">
            <h2 class="truncate text-base font-semibold text-(--fg-primary)">
              {{ detail.profile?.fullName || detail.user.username }}
            </h2>
            <p class="truncate font-mono text-xs text-(--fg-muted)">@{{ detail.user.username }}</p>
            <div class="mt-2">
              <AppStatusBadge :status="detail.user.status" />
            </div>
          </div>
        </div>

        <div class="space-y-2 border-t border-(--border-default) pt-4 text-xs">
          <div class="flex justify-between">
            <span class="text-(--fg-muted)">Email</span>
            <span class="font-medium text-(--fg-primary)">{{ detail.user.email }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-(--fg-muted)">Phone</span>
            <span class="text-(--fg-primary)">{{ detail.profile?.phone || '—' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-(--fg-muted)">Timezone</span>
            <span class="text-(--fg-primary)">{{ detail.profile?.timezone || 'UTC' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-(--fg-muted)">Joined</span>
            <span class="text-(--fg-primary)">
              {{ new Date(detail.user.createdAt).toLocaleDateString() }}
            </span>
          </div>
        </div>

        <div class="border-t border-(--border-default) pt-4">
          <p class="mb-2 text-xs font-medium text-(--fg-muted) uppercase">Assigned Roles</p>
          <div class="flex flex-wrap gap-1.5">
            <UBadge v-for="role in detail.roles" :key="role.id" color="neutral" variant="subtle">
              {{ role.name }}
            </UBadge>
          </div>
        </div>
      </section>

      <!-- Sessions & Activity -->
      <div class="space-y-6 lg:col-span-7">
        <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-6">
          <h3 class="mb-3 text-sm font-semibold text-(--fg-primary)">Active Sessions</h3>
          <p v-if="detail.sessions.length === 0" class="text-xs text-(--fg-muted)">
            No active sessions.
          </p>
          <ul v-else class="divide-y divide-(--border-default)">
            <li
              v-for="sess in detail.sessions"
              :key="sess.id"
              class="flex items-center justify-between py-2.5 text-xs"
            >
              <div>
                <p class="font-medium text-(--fg-primary)">
                  {{ sess.deviceName || 'Web Browser' }}
                </p>
                <p class="font-mono text-(--fg-muted)">{{ sess.ipAddress || 'Unknown IP' }}</p>
              </div>
              <span class="text-(--fg-muted)">
                {{ new Date(sess.lastActiveAt).toLocaleString() }}
              </span>
            </li>
          </ul>
        </section>

        <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-6">
          <h3 class="mb-3 text-sm font-semibold text-(--fg-primary)">Recent Activity</h3>
          <p v-if="detail.recentActivity.length === 0" class="text-xs text-(--fg-muted)">
            No recent audit events.
          </p>
          <ul v-else class="space-y-2">
            <li
              v-for="act in detail.recentActivity"
              :key="act.id"
              class="flex items-center justify-between rounded-lg border border-(--border-default) bg-(--bg-elevated) px-3 py-2 text-xs"
            >
              <span class="font-mono font-medium text-(--fg-primary)">{{ act.action }}</span>
              <span class="text-(--fg-muted)">
                {{ new Date(act.createdAt).toLocaleString() }}
              </span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </div>
</template>
