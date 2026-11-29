<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title: string
    value: string | number
    icon?: string
    delta?: number
    deltaLabel?: string
    sparkline?: number[]
    sparklineColor?: string
    loading?: boolean
  }>(),
  {
    icon: undefined,
    delta: undefined,
    deltaLabel: 'vs last period',
    sparkline: undefined,
    sparklineColor: '#2563eb',
    loading: false,
  },
)

const isPositive = computed(() => (props.delta ?? 0) >= 0)

const sparklineLabels = computed(() => (props.sparkline ?? []).map((_, index) => String(index + 1)))
</script>

<template>
  <AppLoadingSkeleton v-if="loading" preset="card" />
  <div
    v-else
    class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 transition-colors hover:border-(--border-strong)"
  >
    <div class="flex items-center justify-between gap-2">
      <span class="text-xs font-medium tracking-wide text-(--fg-muted) uppercase">
        {{ title }}
      </span>
      <div
        v-if="icon"
        class="flex size-8 items-center justify-center rounded-lg border border-(--border-default) bg-(--bg-elevated) text-(--fg-muted)"
      >
        <UIcon :name="icon" class="size-4" />
      </div>
    </div>

    <div class="mt-3 flex items-end justify-between gap-4">
      <div class="min-w-0">
        <div class="font-mono text-2xl font-semibold tracking-tight text-(--fg-primary)">
          {{ value }}
        </div>

        <div v-if="delta !== undefined" class="mt-1.5 flex items-center gap-1.5 text-xs">
          <UBadge
            :color="isPositive ? 'success' : 'error'"
            variant="subtle"
            size="xs"
            :icon="isPositive ? 'i-lucide-trending-up' : 'i-lucide-trending-down'"
          >
            {{ isPositive ? '+' : '' }}{{ delta }}%
          </UBadge>
          <span class="text-(--fg-muted)">{{ deltaLabel }}</span>
        </div>
      </div>

      <div v-if="sparkline && sparkline.length > 1" class="w-24 shrink-0">
        <AppChart
          variant="sparkline"
          :labels="sparklineLabels"
          :datasets="[{ label: title, data: sparkline, color: sparklineColor }]"
          :height="44"
          :show-legend="false"
        />
      </div>
    </div>
  </div>
</template>
