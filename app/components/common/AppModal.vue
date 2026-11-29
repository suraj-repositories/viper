<script setup lang="ts">
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl'

const open = defineModel<boolean>('open', { default: false })

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    size?: ModalSize
    dismissible?: boolean
  }>(),
  {
    title: undefined,
    description: undefined,
    size: 'md',
    dismissible: true,
  },
)

const sizeClassMap: Record<ModalSize, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
}

const contentClass = computed(() => sizeClassMap[props.size])
</script>

<template>
  <UModal
    v-model:open="open"
    :title="title"
    :description="description"
    :dismissible="dismissible"
    :ui="{ content: contentClass }"
  >
    <template v-if="$slots.trigger" #default>
      <slot name="trigger" />
    </template>

    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>

    <template #body>
      <slot />
      <slot name="body" />
    </template>

    <template v-if="$slots.footer" #footer>
      <div class="flex w-full items-center justify-end gap-2">
        <slot name="footer" />
      </div>
    </template>
  </UModal>
</template>
