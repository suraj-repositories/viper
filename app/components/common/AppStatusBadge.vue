<script setup lang="ts">
export type StatusVariant =
  'active' | 'pending' | 'suspended' | 'error' | 'success' | 'warning' | 'info' | 'inactive'

const props = withDefaults(
  defineProps<{
    status: StatusVariant | string
    label?: string
    showDot?: boolean
  }>(),
  {
    label: undefined,
    showDot: true,
  },
)

type BadgeColor = 'success' | 'warning' | 'error' | 'info' | 'neutral'

const statusMap: Record<string, { color: BadgeColor; label: string }> = {
  active: { color: 'success', label: 'Active' },
  success: { color: 'success', label: 'Success' },
  pending: { color: 'warning', label: 'Pending' },
  warning: { color: 'warning', label: 'Warning' },
  suspended: { color: 'error', label: 'Suspended' },
  error: { color: 'error', label: 'Error' },
  info: { color: 'info', label: 'Info' },
  inactive: { color: 'neutral', label: 'Inactive' },
}

const resolved = computed(() => {
  const key = props.status.toLowerCase()
  const mapped = statusMap[key]
  return {
    color: mapped?.color ?? ('neutral' as BadgeColor),
    label: props.label ?? mapped?.label ?? props.status,
  }
})
</script>

<template>
  <UBadge
    :color="resolved.color"
    variant="subtle"
    size="sm"
    class="inline-flex items-center gap-1.5"
  >
    <span v-if="showDot" class="size-1.5 rounded-full bg-current" aria-hidden="true" />
    <span>{{ resolved.label }}</span>
  </UBadge>
</template>
