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
  <div class="mx-auto max-w-7xl space-y-6">
    <AppPageHeader
      title="Analytics"
      subtitle="Deep-dive growth, traffic, and geographic distribution metrics."
    >
      <template #primary>
        <div class="flex items-center gap-2">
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
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <h2 class="mb-4 text-sm font-semibold text-(--fg-primary)">Growth Trend</h2>
        <AppChart
          variant="line"
          :labels="stats?.userGrowth.labels ?? []"
          :datasets="[
            { label: 'Current', data: stats?.userGrowth.current ?? [], color: '#2563eb' },
            { label: 'Previous', data: stats?.userGrowth.previous ?? [], color: '#64748b' },
          ]"
          :loading="pending"
        />
      </section>

      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <h2 class="mb-4 text-sm font-semibold text-(--fg-primary)">Traffic &amp; Audit Volume</h2>
        <AppChart
          variant="bar"
          :labels="stats?.activityTraffic.labels ?? []"
          :datasets="[
            { label: 'Logins', data: stats?.activityTraffic.logins ?? [], color: '#059669' },
            { label: 'Audits', data: stats?.activityTraffic.auditEvents ?? [], color: '#7c3aed' },
          ]"
          :loading="pending"
        />
      </section>
    </div>

    <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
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
