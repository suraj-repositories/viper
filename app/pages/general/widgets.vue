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
]
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader
      title="Widgets"
      subtitle="KPI metric cards, sparklines, and activity feed widgets."
    />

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
  </div>
</template>
