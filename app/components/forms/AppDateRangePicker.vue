<script setup lang="ts">
export interface DateRangeValue {
  start: string
  end: string
}

const modelValue = defineModel<DateRangeValue>({
  default: () => ({ start: '', end: '' }),
})

function applyPreset(days: number) {
  const end = new Date()
  const start = new Date()
  start.setDate(end.getDate() - days)
  modelValue.value = {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  }
}

const presets = [
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
]
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <div class="flex items-center gap-1.5">
      <UInput v-model="modelValue.start" type="date" size="sm" aria-label="Start date" />
      <span class="text-xs text-(--fg-muted)">to</span>
      <UInput v-model="modelValue.end" type="date" size="sm" aria-label="End date" />
    </div>

    <div class="flex items-center gap-1">
      <UButton
        v-for="preset in presets"
        :key="preset.label"
        size="xs"
        variant="outline"
        color="neutral"
        @click="applyPreset(preset.days)"
      >
        {{ preset.label }}
      </UButton>
    </div>
  </div>
</template>
