<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    message?: string
    retryLabel?: string
    loading?: boolean
  }>(),
  {
    title: 'Failed to Load Data',
    message: 'An error occurred while loading this content. Please try again.',
    retryLabel: 'Try Again',
    loading: false,
  },
)

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <div
    role="alert"
    class="flex flex-col items-center justify-center rounded-xl border border-(--status-error)/25 bg-(--status-error-bg) px-6 py-10 text-center"
  >
    <div
      class="mb-3 flex size-11 items-center justify-center rounded-lg border border-(--status-error)/30 bg-(--bg-surface) text-(--status-error)"
    >
      <UIcon name="i-lucide-alert-circle" class="size-5" />
    </div>

    <h3 class="text-base font-medium text-(--fg-primary)">
      {{ title }}
    </h3>

    <p class="mt-1.5 max-w-md text-sm text-(--fg-muted)">
      {{ message }}
    </p>

    <div v-if="$slots.action || retryLabel" class="mt-5 flex items-center gap-2">
      <slot name="action">
        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-refresh-cw"
          :loading="loading"
          @click="emit('retry')"
        >
          {{ retryLabel }}
        </UButton>
      </slot>
    </div>
  </div>
</template>
