<script setup lang="ts">
const modelValue = defineModel<string>({ default: '' })

withDefaults(
  defineProps<{
    placeholder?: string
    disabled?: boolean
    autocomplete?: string
    id?: string
  }>(),
  {
    placeholder: 'Enter password',
    disabled: false,
    autocomplete: 'current-password',
    id: undefined,
  },
)

const showPassword = ref(false)
</script>

<template>
  <UInput
    :id="id"
    v-model="modelValue"
    :type="showPassword ? 'text' : 'password'"
    :placeholder="placeholder"
    :disabled="disabled"
    :autocomplete="autocomplete"
    icon="i-lucide-lock"
    class="w-full"
  >
    <template #trailing>
      <UButton
        variant="link"
        color="neutral"
        size="xs"
        :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
        :aria-label="showPassword ? 'Hide password' : 'Show password'"
        @click="showPassword = !showPassword"
      />
    </template>
  </UInput>
</template>
