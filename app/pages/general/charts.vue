<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const toast = useAppToast()
const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
const barData = [{ label: 'Signups', data: [120, 190, 170, 240, 280, 340], color: '#ea580c' }]
const lineData = [
  { label: 'Active Users', data: [420, 510, 590, 640, 720, 840], color: '#ea580c' },
  { label: 'Sessions', data: [310, 390, 420, 480, 530, 610], color: '#059669' },
]
const areaData = [{ label: 'API Requests (k)', data: [45, 62, 58, 79, 92, 114], color: '#2563eb' }]
const pieData = [{ label: 'Traffic Source', data: [52, 28, 12, 8] }]

function exportAllToast() {
  toast.info({ title: 'Use the PNG or SVG button above any chart to download.' })
}
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader
      title="Charts"
      subtitle="Line, Area, Bar, Donut, and Pie visualizations with built-in PNG and SVG downloads."
    >
      <template #primary>
        <UButton
          size="sm"
          variant="outline"
          color="neutral"
          icon="i-lucide-download"
          @click="exportAllToast"
        >
          Export Guide
        </UButton>
      </template>
    </AppPageHeader>

    <div class="grid gap-5 lg:grid-cols-2">
      <div class="space-y-3 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <h3 class="text-sm font-semibold">Line Chart</h3>
        <AppChart
          variant="line"
          :labels="labels"
          :datasets="lineData"
          export-filename="demo-line"
        />
      </div>

      <div class="space-y-3 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <h3 class="text-sm font-semibold">Area Chart</h3>
        <AppChart
          variant="area"
          :labels="labels"
          :datasets="areaData"
          export-filename="demo-area"
        />
      </div>

      <div class="space-y-3 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <h3 class="text-sm font-semibold">Bar Chart</h3>
        <AppChart variant="bar" :labels="labels" :datasets="barData" export-filename="demo-bar" />
      </div>

      <div class="grid gap-5 sm:grid-cols-2">
        <div class="space-y-3 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
          <h3 class="text-sm font-semibold">Donut Chart</h3>
          <AppChart
            variant="donut"
            :labels="['Direct', 'Organic', 'Referral', 'Social']"
            :datasets="pieData"
            export-filename="demo-donut"
          />
        </div>
        <div class="space-y-3 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
          <h3 class="text-sm font-semibold">Pie Chart</h3>
          <AppChart
            variant="pie"
            :labels="['Direct', 'Organic', 'Referral', 'Social']"
            :datasets="pieData"
            export-filename="demo-pie"
          />
        </div>
      </div>
    </div>
  </div>
</template>
