<script setup lang="ts">
export type DrawerSide = 'left' | 'right'

const open = defineModel<boolean>('open', { default: false })

withDefaults(
  defineProps<{
    title?: string
    description?: string
    side?: DrawerSide
    dismissible?: boolean
  }>(),
  {
    title: undefined,
    description: undefined,
    side: 'right',
    dismissible: true,
  },
)
</script>

<template>
  <USlideover
    v-model:open="open"
    :title="title"
    :description="description"
    :side="side"
    :dismissible="dismissible"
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
  </USlideover>
</template>
