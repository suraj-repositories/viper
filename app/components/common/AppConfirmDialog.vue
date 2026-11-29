<script setup lang="ts">
const open = defineModel<boolean>('open', { default: false })

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    confirmLabel?: string
    cancelLabel?: string
    variant?: 'standard' | 'destructive'
    loading?: boolean
  }>(),
  {
    title: 'Confirm Action',
    description: 'Are you sure you want to continue? This action cannot be undone.',
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
    variant: 'standard',
    loading: false,
  },
)

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

function handleCancel() {
  if (props.loading) return
  open.value = false
  emit('cancel')
}

function handleConfirm() {
  emit('confirm')
}
</script>

<template>
  <AppModal
    v-model:open="open"
    :title="title"
    :description="description"
    size="sm"
    :dismissible="!loading"
  >
    <div class="flex items-start gap-3">
      <div
        class="flex size-10 shrink-0 items-center justify-center rounded-lg border"
        :class="
          variant === 'destructive'
            ? 'border-(--status-error)/30 bg-(--status-error-bg) text-(--status-error)'
            : 'border-(--border-default) bg-(--bg-subtle) text-(--fg-primary)'
        "
      >
        <UIcon
          :name="variant === 'destructive' ? 'i-lucide-alert-triangle' : 'i-lucide-help-circle'"
          class="size-5"
        />
      </div>
      <p class="text-sm leading-relaxed text-(--fg-muted)">
        {{ description }}
      </p>
    </div>

    <template #footer>
      <UButton variant="outline" color="neutral" :disabled="loading" @click="handleCancel">
        {{ cancelLabel }}
      </UButton>
      <UButton
        :color="variant === 'destructive' ? 'error' : 'primary'"
        :loading="loading"
        @click="handleConfirm"
      >
        {{ confirmLabel }}
      </UButton>
    </template>
  </AppModal>
</template>
