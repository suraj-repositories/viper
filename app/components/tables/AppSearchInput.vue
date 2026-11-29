<script setup lang="ts">
const modelValue = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    placeholder?: string
    debounceMs?: number
    shortcutHint?: string
  }>(),
  {
    placeholder: 'Search...',
    debounceMs: 300,
    shortcutHint: undefined,
  },
)

const emit = defineEmits<{
  search: [value: string]
}>()

const localValue = ref(modelValue.value)
let timer: ReturnType<typeof setTimeout> | null = null

watch(modelValue, (val) => {
  if (val !== localValue.value) {
    localValue.value = val
  }
})

function onInput(val: string) {
  localValue.value = val
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    modelValue.value = val
    emit('search', val)
  }, props.debounceMs)
}

function clearSearch() {
  if (timer) clearTimeout(timer)
  localValue.value = ''
  modelValue.value = ''
  emit('search', '')
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<template>
  <UInput
    :model-value="localValue"
    :placeholder="placeholder"
    icon="i-lucide-search"
    class="w-full sm:w-72"
    aria-label="Search"
    @update:model-value="onInput(String($event ?? ''))"
  >
    <template #trailing>
      <div class="flex items-center gap-1">
        <UButton
          v-if="localValue"
          color="neutral"
          variant="link"
          size="xs"
          icon="i-lucide-x"
          aria-label="Clear search"
          @click="clearSearch"
        />
        <UKbd v-else-if="shortcutHint" size="sm">{{ shortcutHint }}</UKbd>
      </div>
    </template>
  </UInput>
</template>
