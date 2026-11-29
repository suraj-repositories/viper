<script setup lang="ts">
withDefaults(
  defineProps<{
    icon?: string
    title: string
    description?: string
    actionLabel?: string
    actionIcon?: string
    actionTo?: string
  }>(),
  {
    icon: 'i-lucide-inbox',
    description: undefined,
    actionLabel: undefined,
    actionIcon: 'i-lucide-plus',
    actionTo: undefined,
  },
)

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <div
    class="flex flex-col items-center justify-center rounded-xl border border-dashed border-(--border-default) bg-(--bg-elevated) px-6 py-12 text-center"
  >
    <div
      class="mb-4 flex size-12 items-center justify-center rounded-lg border border-(--border-default) bg-(--bg-surface) text-(--fg-muted)"
    >
      <UIcon :name="icon" class="size-6" />
    </div>

    <h3 class="text-base font-medium text-(--fg-primary)">
      {{ title }}
    </h3>

    <p v-if="description" class="mt-1.5 max-w-sm text-sm text-(--fg-muted)">
      {{ description }}
    </p>

    <div v-if="actionLabel || $slots.action" class="mt-5 flex items-center gap-2">
      <slot name="action">
        <UButton
          v-if="actionLabel"
          :to="actionTo"
          :icon="actionIcon"
          @click="!actionTo && emit('action')"
        >
          {{ actionLabel }}
        </UButton>
      </slot>
    </div>
  </div>
</template>
