<script setup lang="ts">
export interface SelectOption {
  label: string
  value: string
  icon?: string
  disabled?: boolean
}

const modelValue = defineModel<string | string[] | undefined>()

withDefaults(
  defineProps<{
    items: SelectOption[]
    placeholder?: string
    multiple?: boolean
    searchable?: boolean
    disabled?: boolean
  }>(),
  {
    placeholder: 'Select an option...',
    multiple: false,
    searchable: false,
    disabled: false,
  },
)
</script>

<template>
  <USelectMenu
    v-model="modelValue"
    :items="items"
    value-key="value"
    :placeholder="placeholder"
    :multiple="multiple"
    :search-input="searchable"
    :disabled="disabled"
    class="w-full"
  />
</template>
