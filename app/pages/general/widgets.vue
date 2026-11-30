<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const metrics = [
  {
    title: 'Monthly Revenue',
    value: '$48,920',
    trend: '+14.2%',
    trendDirection: 'up' as const,
    icon: 'i-lucide-dollar-sign',
    sparkline: [32, 36, 35, 41, 44, 48],
  },
  {
    title: 'Active Workspaces',
    value: '1,284',
    trend: '+8.4%',
    trendDirection: 'up' as const,
    icon: 'i-lucide-layers',
    sparkline: [980, 1020, 1090, 1150, 1210, 1284],
  },
  {
    title: 'Avg Response Time',
    value: '142ms',
    trend: '-12ms',
    trendDirection: 'up' as const,
    icon: 'i-lucide-zap',
    sparkline: [180, 172, 165, 155, 148, 142],
  },
  {
    title: 'Open Incidents',
    value: '2',
    trend: '-50%',
    trendDirection: 'down' as const,
    icon: 'i-lucide-shield-alert',
    sparkline: [6, 5, 4, 4, 3, 2],
  },
  {
    title: 'Conversion Rate',
    value: '4.82%',
    trend: '+0.6%',
    trendDirection: 'up' as const,
    icon: 'i-lucide-trending-up',
    sparkline: [3.9, 4.1, 4.3, 4.5, 4.7, 4.82],
  },
  {
    title: 'Daily Active Users',
    value: '8,430',
    trend: '+11.8%',
    trendDirection: 'up' as const,
    icon: 'i-lucide-users',
    sparkline: [7100, 7400, 7650, 7900, 8150, 8430],
  },
  {
    title: 'API Requests / Min',
    value: '24.6k',
    trend: '+5.3%',
    trendDirection: 'up' as const,
    icon: 'i-lucide-activity',
    sparkline: [21, 22, 21.5, 23, 24, 24.6],
  },
  {
    title: 'Error Rate',
    value: '0.08%',
    trend: '-0.03%',
    trendDirection: 'up' as const,
    icon: 'i-lucide-alert-circle',
    sparkline: [0.14, 0.13, 0.11, 0.1, 0.09, 0.08],
  },
]

const systemResources = ref([
  { label: 'CPU Utilization', used: 64, total: '16 vCPU', status: 'Healthy' },
  { label: 'Memory Usage', used: 72, total: '64 GB', status: 'Optimal' },
  { label: 'Storage Volume', used: 48, total: '2 TB NVMe', status: 'Healthy' },
  { label: 'API Rate Quota', used: 84, total: '1M / day', status: 'Warning' },
])

const activityFeed = [
  {
    id: 1,
    user: 'Shubham Kumar',
    action: 'Deployed production release v2.4.0',
    time: '4m ago',
    icon: 'i-lucide-rocket',
    badge: 'Release',
    color: 'success' as const,
  },
  {
    id: 2,
    user: 'Aarav Mehta',
    action: 'Updated RBAC permissions for Billing team',
    time: '22m ago',
    icon: 'i-lucide-shield-check',
    badge: 'Security',
    color: 'warning' as const,
  },
  {
    id: 3,
    user: 'Priya Nair',
    action: 'Created 14 new workspace invite links',
    time: '1h ago',
    icon: 'i-lucide-user-plus',
    badge: 'Team',
    color: 'info' as const,
  },
  {
    id: 4,
    user: 'System Monitor',
    action: 'Automated PostgreSQL snapshot completed',
    time: '3h ago',
    icon: 'i-lucide-database',
    badge: 'Backup',
    color: 'neutral' as const,
  },
]

const teamMembers = [
  { name: 'Shubham Kumar', role: 'Lead Architect', status: 'online' as const },
  { name: 'Priya Nair', role: 'Product Designer', status: 'online' as const },
  { name: 'Aarav Mehta', role: 'Backend Engineer', status: 'away' as const },
  { name: 'Neha Verma', role: 'QA Lead', status: 'online' as const },
]

const tasks = ref([
  { id: 1, title: 'Review Q4 infrastructure budget', due: 'Today, 4:00 PM', done: true },
  { id: 2, title: 'Approve SSO SAML certificate rotation', due: 'Tomorrow', done: false },
  { id: 3, title: 'Audit webhook retry queue metrics', due: 'Thu, 11:00 AM', done: false },
  { id: 4, title: 'Publish Phase 3 UI component docs', due: 'Fri, 2:00 PM', done: false },
])

const trafficLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const trafficData = [1420, 1890, 1750, 2310, 2640, 2120, 2890]

function refreshResources() {
  systemResources.value = systemResources.value.map((r) => ({
    ...r,
    used: Math.max(20, Math.min(95, r.used + Math.floor(Math.random() * 11) - 5)),
  }))
}
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader
      title="Widgets"
      subtitle="KPI metric cards, sparklines, resource monitors, team status, and activity feed widgets."
    />

    <!-- KPI Metric Cards -->
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <AppMetricCard
        v-for="m in metrics"
        :key="m.title"
        :title="m.title"
        :value="m.value"
        :trend="m.trend"
        :trend-direction="m.trendDirection"
        :icon="m.icon"
        :sparkline="m.sparkline"
      />
    </div>

    <!-- Middle Row: Traffic Widget + System Resources + Monthly Goal -->
    <div class="grid gap-6 lg:grid-cols-12">
      <section
        class="rounded-xl border border-(--border-default) bg-gradient-to-br from-(--bg-surface) to-(--bg-elevated)/70 p-5 lg:col-span-5"
      >
        <AppChart
          variant="area"
          title="Weekly Traffic"
          subtitle="Sessions over the past 7 days"
          export-filename="weekly-traffic-widget"
          :labels="trafficLabels"
          :datasets="[{ label: 'Sessions', data: trafficData }]"
          :height="220"
        />
      </section>

      <section
        class="flex flex-col justify-between rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 lg:col-span-4"
      >
        <div class="mb-4 flex items-center justify-between">
          <div>
            <h2 class="text-sm font-semibold text-(--fg-primary)">System Resources</h2>
            <p class="text-xs text-(--fg-muted)">Live cluster utilization</p>
          </div>
          <UButton
            size="xs"
            variant="ghost"
            color="neutral"
            icon="i-lucide-refresh-cw"
            aria-label="Refresh resources"
            @click="refreshResources"
          />
        </div>

        <div class="space-y-4">
          <div v-for="res in systemResources" :key="res.label" class="space-y-1.5">
            <div class="flex items-center justify-between text-xs">
              <span class="font-medium text-(--fg-primary)">{{ res.label }}</span>
              <span class="text-(--fg-muted)">{{ res.used }}% · {{ res.total }}</span>
            </div>
            <div class="h-2 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
              <div
                class="h-full rounded-full transition-all duration-300"
                :class="res.used >= 80 ? 'bg-amber-500' : 'bg-primary'"
                :style="{ width: `${res.used}%` }"
              />
            </div>
          </div>
        </div>
      </section>

      <section
        class="flex flex-col justify-between rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 lg:col-span-3"
      >
        <div>
          <div class="flex items-center justify-between">
            <h2 class="text-sm font-semibold text-(--fg-primary)">Revenue Target</h2>
            <UBadge color="success" variant="subtle" size="xs">On Track</UBadge>
          </div>
          <p class="mt-1 text-xs text-(--fg-muted)">Q4 Goal: $60,000</p>
        </div>

        <div class="my-4 space-y-2">
          <div class="flex items-baseline justify-between">
            <span class="text-2xl font-bold text-(--fg-primary)">$48,920</span>
            <span class="text-xs font-medium text-primary">81.5%</span>
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[81.5%] rounded-full bg-primary" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2 border-t border-(--border-default) pt-3 text-xs">
          <div>
            <p class="text-(--fg-muted)">Remaining</p>
            <p class="font-semibold text-(--fg-primary)">$11,080</p>
          </div>
          <div>
            <p class="text-(--fg-muted)">Days Left</p>
            <p class="font-semibold text-(--fg-primary)">18 days</p>
          </div>
        </div>
      </section>
    </div>

    <!-- Bottom Row: Activity Feed + Team Status + Checklist -->
    <div class="grid gap-6 lg:grid-cols-12">
      <section
        class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 lg:col-span-5"
      >
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Recent Activity</h2>
          <UButton to="/audit-logs" variant="link" size="xs">View All</UButton>
        </div>
        <ul class="divide-y divide-(--border-default)">
          <li
            v-for="item in activityFeed"
            :key="item.id"
            class="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div class="flex items-start gap-3">
              <div
                class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--bg-subtle) text-(--fg-primary)"
              >
                <UIcon :name="item.icon" class="size-4" />
              </div>
              <div class="min-w-0">
                <p class="text-xs font-medium text-(--fg-primary)">{{ item.user }}</p>
                <p class="text-xs text-(--fg-muted)">{{ item.action }}</p>
              </div>
            </div>
            <div class="flex shrink-0 flex-col items-end gap-1">
              <UBadge :color="item.color" variant="subtle" size="xs">{{ item.badge }}</UBadge>
              <span class="text-[11px] text-(--fg-muted)">{{ item.time }}</span>
            </div>
          </li>
        </ul>
      </section>

      <section
        class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 lg:col-span-3"
      >
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Team Online</h2>
          <UBadge color="neutral" variant="subtle" size="xs">4 members</UBadge>
        </div>
        <ul class="space-y-3">
          <li
            v-for="member in teamMembers"
            :key="member.name"
            class="flex items-center justify-between gap-2"
          >
            <div class="flex items-center gap-2.5">
              <AppAvatar :name="member.name" size="sm" :status="member.status" />
              <div class="min-w-0">
                <p class="truncate text-xs font-medium text-(--fg-primary)">{{ member.name }}</p>
                <p class="truncate text-[11px] text-(--fg-muted)">{{ member.role }}</p>
              </div>
            </div>
            <UButton
              to="/apps/contacts"
              size="xs"
              variant="ghost"
              color="neutral"
              icon="i-lucide-message-square"
            />
          </li>
        </ul>
      </section>

      <section
        class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 lg:col-span-4"
      >
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Upcoming Tasks</h2>
          <UButton to="/apps/todo" variant="link" size="xs">Open Todo</UButton>
        </div>
        <ul class="space-y-2.5">
          <li
            v-for="task in tasks"
            :key="task.id"
            class="flex items-start gap-2.5 rounded-lg border border-(--border-default) p-2.5"
          >
            <UCheckbox v-model="task.done" class="mt-0.5" />
            <div class="min-w-0 flex-1">
              <p
                class="text-xs font-medium"
                :class="task.done ? 'text-(--fg-muted) line-through' : 'text-(--fg-primary)'"
              >
                {{ task.title }}
              </p>
              <p class="text-[11px] text-(--fg-muted)">{{ task.due }}</p>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
