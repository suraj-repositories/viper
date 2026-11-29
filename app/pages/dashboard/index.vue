<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const authStore = useAuthStore()
const range = ref<'7d' | '30d' | '90d'>('30d')
const useDemo = ref(false)

interface DashboardStatsResponse {
  success: boolean
  data: {
    isDemo: boolean
    range: string
    kpis: {
      totalUsers: number
      activeSessions: number
      newSignups: number
      securityEvents: number
    }
    userGrowth: {
      labels: string[]
      current: number[]
      previous: number[]
    }
    activityTraffic: {
      labels: string[]
      logins: number[]
      auditEvents: number[]
    }
    statusBreakdown: {
      labels: string[]
      data: number[]
    }
    geo: {
      choropleth: Array<{ country: string; value: number }>
      markers: Array<{ id: string; label: string; lat: number; lng: number; value: number }>
    }
    recentUsers: Array<{
      id: string
      email: string
      username: string
      status: string
      fullName?: string | null
      avatarUrl?: string | null
      createdAt: string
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

const { data, pending, error, refresh } = await useFetch<DashboardStatsResponse>(
  '/api/dashboard/stats',
  {
    query: computed(() => ({
      range: range.value,
      demo: useDemo.value ? 'true' : 'false',
    })),
  },
)

const stats = computed(() => data.value?.data)

const displayName = computed(
  () => authStore.profile?.fullName || authStore.user?.username || 'there',
)
</script>

<template>
  <div class="mx-auto max-w-7xl space-y-6">
    <!-- Welcome Banner -->
    <div
      class="flex flex-col gap-4 rounded-xl border border-(--border-default) bg-(--bg-elevated) p-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-xl font-semibold tracking-tight text-(--fg-primary)">
            Welcome back, {{ displayName }}
          </h1>
          <UBadge v-if="stats?.isDemo" color="warning" variant="subtle" size="xs">
            Demo Data
          </UBadge>
        </div>
        <p class="mt-1 text-sm text-(--fg-muted)">
          Monitor user activity, active sessions, and system health across your workspace.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div
          class="flex items-center rounded-lg border border-(--border-default) bg-(--bg-surface) p-0.5"
        >
          <UButton
            v-for="opt in ['7d', '30d', '90d'] as const"
            :key="opt"
            size="xs"
            :variant="range === opt ? 'solid' : 'ghost'"
            color="neutral"
            @click="range = opt"
          >
            {{ opt.toUpperCase() }}
          </UButton>
        </div>

        <UButton
          size="xs"
          :variant="useDemo ? 'solid' : 'outline'"
          color="neutral"
          icon="i-lucide-sparkles"
          @click="useDemo = !useDemo"
        >
          {{ useDemo ? 'Demo On' : 'Demo Data' }}
        </UButton>

        <UButton to="/users/create" size="xs" icon="i-lucide-user-plus"> New User </UButton>
      </div>
    </div>

    <AppErrorState v-if="error" message="Unable to load dashboard metrics." @retry="refresh()" />

    <template v-else>
      <!-- KPI Metric Cards -->
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AppMetricCard
          title="Total Users"
          :value="stats?.kpis.totalUsers ?? 0"
          icon="i-lucide-users"
          :delta="12.4"
          :sparkline="stats?.userGrowth.current"
          :loading="pending"
        />
        <AppMetricCard
          title="Active Sessions"
          :value="stats?.kpis.activeSessions ?? 0"
          icon="i-lucide-activity"
          :delta="5.2"
          sparkline-color="#059669"
          :loading="pending"
        />
        <AppMetricCard
          title="New Signups"
          :value="stats?.kpis.newSignups ?? 0"
          icon="i-lucide-user-check"
          :delta="8.1"
          sparkline-color="#7c3aed"
          :loading="pending"
        />
        <AppMetricCard
          title="Security Events"
          :value="stats?.kpis.securityEvents ?? 0"
          icon="i-lucide-shield-alert"
          :delta="-2.4"
          sparkline-color="#ea580c"
          :loading="pending"
        />
      </div>

      <!-- Charts Row -->
      <div class="grid gap-6 lg:grid-cols-12">
        <section
          class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 lg:col-span-7"
        >
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h2 class="text-sm font-semibold text-(--fg-primary)">User Growth</h2>
              <p class="text-xs text-(--fg-muted)">Current vs previous period</p>
            </div>
          </div>
          <AppChart
            variant="area"
            :labels="stats?.userGrowth.labels ?? []"
            :datasets="[
              { label: 'Current', data: stats?.userGrowth.current ?? [], color: '#2563eb' },
              { label: 'Previous', data: stats?.userGrowth.previous ?? [], color: '#64748b' },
            ]"
            :loading="pending"
          />
        </section>

        <section
          class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 lg:col-span-5"
        >
          <div class="mb-4">
            <h2 class="text-sm font-semibold text-(--fg-primary)">Status Breakdown</h2>
            <p class="text-xs text-(--fg-muted)">User accounts by status</p>
          </div>
          <AppChart
            variant="donut"
            :labels="stats?.statusBreakdown.labels ?? []"
            :datasets="[{ label: 'Users', data: stats?.statusBreakdown.data ?? [] }]"
            :loading="pending"
          />
        </section>
      </div>

      <!-- Activity & Geo Map Row -->
      <div class="grid gap-6 lg:grid-cols-12">
        <section
          class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 lg:col-span-5"
        >
          <div class="mb-4">
            <h2 class="text-sm font-semibold text-(--fg-primary)">Activity &amp; Traffic</h2>
            <p class="text-xs text-(--fg-muted)">Logins and audit trail volume</p>
          </div>
          <AppChart
            variant="bar"
            :labels="stats?.activityTraffic.labels ?? []"
            :datasets="[
              { label: 'Logins', data: stats?.activityTraffic.logins ?? [], color: '#059669' },
              {
                label: 'Audit Events',
                data: stats?.activityTraffic.auditEvents ?? [],
                color: '#7c3aed',
              },
            ]"
            :loading="pending"
          />
        </section>

        <section
          class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 lg:col-span-7"
        >
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h2 class="text-sm font-semibold text-(--fg-primary)">Global Distribution</h2>
              <p class="text-xs text-(--fg-muted)">Active users and sessions by region</p>
            </div>
            <UButton to="/dashboard/analytics" variant="link" size="xs"> View Analytics </UButton>
          </div>
          <AppMap
            :choropleth="stats?.geo.choropleth"
            :markers="stats?.geo.markers"
            :loading="pending"
            :height="260"
          />
        </section>
      </div>

      <!-- Recent Users & Recent Activity Row -->
      <div class="grid gap-6 lg:grid-cols-12">
        <section
          class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 lg:col-span-7"
        >
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h2 class="text-sm font-semibold text-(--fg-primary)">Recent Users</h2>
              <p class="text-xs text-(--fg-muted)">Latest registered accounts</p>
            </div>
            <UButton to="/users" variant="link" size="xs">View All</UButton>
          </div>

          <AppLoadingSkeleton v-if="pending" preset="table" :rows="4" />
          <AppEmptyState
            v-else-if="!stats?.recentUsers?.length"
            title="No users yet"
            description="New user registrations will appear here."
            icon="i-lucide-users"
          />
          <div v-else class="divide-y divide-(--border-default)">
            <div
              v-for="u in stats.recentUsers"
              :key="u.id"
              class="flex items-center justify-between gap-3 py-3"
            >
              <div class="flex min-w-0 items-center gap-3">
                <AppAvatar :src="u.avatarUrl" :name="u.fullName || u.username" size="sm" />
                <div class="min-w-0">
                  <p class="truncate text-sm font-medium text-(--fg-primary)">
                    {{ u.fullName || u.username }}
                  </p>
                  <p class="truncate text-xs text-(--fg-muted)">{{ u.email }}</p>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <AppStatusBadge :status="u.status" />
                <UButton
                  :to="`/users/${u.id}`"
                  variant="ghost"
                  color="neutral"
                  size="xs"
                  icon="i-lucide-arrow-right"
                  aria-label="View user"
                />
              </div>
            </div>
          </div>
        </section>

        <section
          class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 lg:col-span-5"
        >
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h2 class="text-sm font-semibold text-(--fg-primary)">Recent Activity</h2>
              <p class="text-xs text-(--fg-muted)">Latest audit &amp; security events</p>
            </div>
            <UButton to="/audit-logs" variant="link" size="xs">Audit Trail</UButton>
          </div>

          <AppLoadingSkeleton v-if="pending" preset="text" :lines="5" />
          <AppEmptyState
            v-else-if="!stats?.recentActivity?.length"
            title="No activity recorded"
            description="Audit and authentication events will appear here."
            icon="i-lucide-activity"
          />
          <ul v-else class="space-y-3">
            <li
              v-for="eventItem in stats.recentActivity"
              :key="eventItem.id"
              class="flex items-start gap-3 rounded-lg border border-(--border-default) bg-(--bg-elevated) p-3"
            >
              <UIcon name="i-lucide-history" class="mt-0.5 size-4 shrink-0 text-primary" />
              <div class="min-w-0 flex-1">
                <p class="truncate font-mono text-xs font-medium text-(--fg-primary)">
                  {{ eventItem.action }}
                </p>
                <p class="text-xs text-(--fg-muted)">
                  {{ eventItem.resource }}
                  <span v-if="eventItem.resourceId">· {{ eventItem.resourceId }}</span>
                </p>
              </div>
            </li>
          </ul>
        </section>
      </div>
    </template>
  </div>
</template>
