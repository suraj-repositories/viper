<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string
    name?: string
    description?: string
    hint?: string
    error?: string | boolean
    required?: boolean
  }>(),
  {
    label: undefined,
    name: undefined,
    description: undefined,
    hint: undefined,
    error: undefined,
    required: false,
  },
)
</script>

<template>
  <UFormField
    :label="label"
    :name="name"
    :description="description"
    :hint="hint"
    :error="error"
    :required="required"
  >
    <slot />
  </UFormField>
</template>
