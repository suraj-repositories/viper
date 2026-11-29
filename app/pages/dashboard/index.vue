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
    </template>
  </div>
</template>
