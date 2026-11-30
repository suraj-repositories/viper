<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const range = ref<'7d' | '30d' | '90d'>('30d')
const useDemo = ref(true)

const { data, pending, refresh } = await useFetch<{
  success: boolean
  data: {
    kpis: { totalUsers: number; activeSessions: number; newSignups: number; securityEvents: number }
    userGrowth: { labels: string[]; current: number[]; previous: number[] }
    activityTraffic: { labels: string[]; logins: number[]; auditEvents: number[] }
    geo: {
      choropleth: Array<{ country: string; value: number }>
      markers: Array<{ id: string; label: string; lat: number; lng: number; value: number }>
    }
  }
}>('/api/dashboard/stats', {
  query: computed(() => ({
    range: range.value,
    demo: useDemo.value ? 'true' : 'false',
  })),
})

const stats = computed(() => data.value?.data)

function exportReport() {
  if (import.meta.server || !stats.value) return
  const rows = [
    ['Metric', 'Value'],
    ['Total Users', String(stats.value.kpis.totalUsers)],
    ['Active Sessions', String(stats.value.kpis.activeSessions)],
    ['New Signups', String(stats.value.kpis.newSignups)],
    ['Security Events', String(stats.value.kpis.securityEvents)],
  ]
  const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `viper-analytics-${range.value}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader
      title="Analytics"
      subtitle="Deep-dive growth, traffic, and geographic distribution metrics."
    >
      <template #primary>
        <div class="flex flex-wrap items-center gap-2">
          <UButton
            v-for="opt in ['7d', '30d', '90d'] as const"
            :key="opt"
            size="xs"
            :variant="range === opt ? 'solid' : 'outline'"
            color="neutral"
            @click="range = opt"
          >
            {{ opt.toUpperCase() }}
          </UButton>
          <UButton
            size="xs"
            variant="outline"
            color="neutral"
            icon="i-lucide-download"
            @click="exportReport"
          >
            Export Report
          </UButton>
          <UButton size="xs" icon="i-lucide-refresh-cw" @click="refresh()"> Refresh </UButton>
        </div>
      </template>
    </AppPageHeader>

    <div class="grid gap-6 lg:grid-cols-2">
      <section
        class="min-w-0 overflow-hidden rounded-xl border border-(--border-default) bg-gradient-to-br from-(--bg-surface) to-(--bg-elevated)/70 p-4 sm:p-5"
      >
        <AppChart
          variant="line"
          title="Growth Trend"
          subtitle="Current vs previous period"
          export-filename="growth-trend"
          :labels="stats?.userGrowth.labels ?? []"
          :datasets="[
            { label: 'Current', data: stats?.userGrowth.current ?? [] },
            { label: 'Previous', data: stats?.userGrowth.previous ?? [], color: '#94a3b8' },
          ]"
          :loading="pending"
        />
      </section>

      <section
        class="min-w-0 overflow-hidden rounded-xl border border-(--border-default) bg-gradient-to-br from-(--bg-surface) to-(--bg-elevated)/70 p-4 sm:p-5"
      >
        <AppChart
          variant="bar"
          title="Traffic & Audit Volume"
          subtitle="Logins and audit events"
          export-filename="traffic-audit-volume"
          :labels="stats?.activityTraffic.labels ?? []"
          :datasets="[
            { label: 'Logins', data: stats?.activityTraffic.logins ?? [] },
            { label: 'Audits', data: stats?.activityTraffic.auditEvents ?? [], color: '#0ea5e9' },
          ]"
          :loading="pending"
        />
      </section>
    </div>

    <section
      class="min-w-0 overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) p-4 sm:p-5"
    >
      <h2 class="mb-4 text-sm font-semibold text-(--fg-primary)">Geographic Distribution</h2>
      <AppMap
        :choropleth="stats?.geo.choropleth"
        :markers="stats?.geo.markers"
        :loading="pending"
        :height="360"
      />
    </section>
  </div>
</template>
