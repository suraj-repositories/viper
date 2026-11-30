<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue?: string
    placeholder?: string
    minHeight?: string
  }>(),
  {
    modelValue: '',
    placeholder: 'Write formatted content here...',
    minHeight: '140px',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:text': [value: string]
}>()

const editorRef = ref<HTMLElement | null>(null)

onMounted(() => {
  if (editorRef.value && props.modelValue) {
    editorRef.value.innerHTML = props.modelValue
  }
})

watch(
  () => props.modelValue,
  (val) => {
    if (editorRef.value && editorRef.value.innerHTML !== val) {
      editorRef.value.innerHTML = val
    }
  },
)

function exec(command: string, value?: string) {
  if (!import.meta.client) return
  editorRef.value?.focus()
  document.execCommand(command, false, value)
  syncContent()
}

function syncContent() {
  if (!editorRef.value) return
  const html = editorRef.value.innerHTML
  const text = editorRef.value.innerText.trim()
  emit('update:modelValue', text ? html : '')
  emit('update:text', text)
}

const toolbarActions = [
  { label: 'Bold', icon: 'i-lucide-bold', cmd: 'bold' },
  { label: 'Italic', icon: 'i-lucide-italic', cmd: 'italic' },
  { label: 'Underline', icon: 'i-lucide-underline', cmd: 'underline' },
  { label: 'Bullet List', icon: 'i-lucide-list', cmd: 'insertUnorderedList' },
  { label: 'Numbered List', icon: 'i-lucide-list-ordered', cmd: 'insertOrderedList' },
  { label: 'Clear Formatting', icon: 'i-lucide-eraser', cmd: 'removeFormat' },
]
</script>

<template>
  <div class="overflow-hidden rounded-lg border border-(--border-default) bg-(--bg-surface)">
    <div
      class="flex flex-wrap items-center gap-1 border-b border-(--border-default) bg-(--bg-elevated) px-2 py-1.5"
      role="toolbar"
      aria-label="Rich text formatting"
    >
      <UButton
        v-for="action in toolbarActions"
        :key="action.cmd"
        type="button"
        size="xs"
        variant="ghost"
        color="neutral"
        :icon="action.icon"
        :aria-label="action.label"
        :title="action.label"
        @click="exec(action.cmd)"
      />
    </div>

    <div
      ref="editorRef"
      contenteditable="true"
      class="prose prose-sm max-w-none px-3 py-3 text-sm text-(--fg-primary) outline-none"
      :style="{ minHeight }"
      :data-placeholder="placeholder"
      @input="syncContent"
      @blur="syncContent"
    />
  </div>
</template>

<style scoped>
[contenteditable='true']:empty::before {
  content: attr(data-placeholder);
  color: var(--fg-muted);
  pointer-events: none;
}
</style>
