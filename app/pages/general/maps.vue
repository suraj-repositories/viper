<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const choropleth = [
  { country: 'United States of America', value: 940 },
  { country: 'India', value: 620 },
  { country: 'United Kingdom', value: 380 },
  { country: 'Germany', value: 310 },
  { country: 'Canada', value: 210 },
  { country: 'Australia', value: 185 },
]

const markers = [
  { id: 'us', label: 'New York, US', lat: 40.71, lng: -74.0, value: 520 },
  { id: 'uk', label: 'London, UK', lat: 51.5, lng: -0.12, value: 380 },
  { id: 'in', label: 'Bengaluru, IN', lat: 12.97, lng: 77.59, value: 620 },
  { id: 'de', label: 'Frankfurt, DE', lat: 50.11, lng: 8.68, value: 310 },
]
</script>

<template>
  <div class="w-full space-y-5">
    <AppPageHeader
      title="Maps"
      subtitle="Interactive world choropleth and marker map with SVG export."
    />

    <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
      <AppMap
        :choropleth="choropleth"
        :markers="markers"
        :height="420"
        export-filename="viper-world-map"
      />
    </div>
  </div>
</template>
