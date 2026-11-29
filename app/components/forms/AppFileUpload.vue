<script setup lang="ts">
export interface UploadedFileItem {
  id: string
  file: File
  name: string
  size: number
  progress: number
}

const files = defineModel<UploadedFileItem[]>({ default: () => [] })

const props = withDefaults(
  defineProps<{
    multiple?: boolean
    accept?: string
    maxSizeMb?: number
    maxFiles?: number
    disabled?: boolean
  }>(),
  {
    multiple: false,
    accept: undefined,
    maxSizeMb: 10,
    maxFiles: 5,
    disabled: false,
  },
)

const emit = defineEmits<{
  error: [message: string]
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function validateAndAdd(fileList: FileList | null) {
  if (!fileList || props.disabled) return
  const incoming = Array.from(fileList)
  const acceptedTypes = props.accept
    ? props.accept.split(',').map((t) => t.trim().toLowerCase())
    : []

  const nextItems: UploadedFileItem[] = props.multiple ? [...files.value] : []

  for (const file of incoming) {
    if (props.multiple && nextItems.length >= props.maxFiles) {
      emit('error', `Maximum ${props.maxFiles} files allowed.`)
      break
    }

    if (file.size > props.maxSizeMb * 1024 * 1024) {
      emit('error', `"${file.name}" exceeds the ${props.maxSizeMb} MB limit.`)
      continue
    }

    if (acceptedTypes.length > 0) {
      const ext = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`
      const mime = file.type.toLowerCase()
      const matches = acceptedTypes.some(
        (rule) =>
          rule === ext ||
          rule === mime ||
          (rule.endsWith('/*') && mime.startsWith(rule.slice(0, -1))),
      )
      if (!matches) {
        emit('error', `"${file.name}" has an unsupported file type.`)
        continue
      }
    }

    nextItems.push({
      id: `${file.name}-${file.size}-${Date.now()}`,
      file,
      name: file.name,
      size: file.size,
      progress: 100,
    })

    if (!props.multiple) break
  }

  files.value = nextItems
}

function onInputChange(event: Event) {
  const input = event.target as HTMLInputElement
  validateAndAdd(input.files)
  input.value = ''
}

function onDrop(event: DragEvent) {
  isDragging.value = false
  validateAndAdd(event.dataTransfer?.files ?? null)
}

function removeFile(id: string) {
  files.value = files.value.filter((item) => item.id !== id)
}
</script>

<template>
  <div class="space-y-3">
    <div
      class="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center transition-colors"
      :class="[
        isDragging
          ? 'border-primary bg-(--bg-subtle)'
          : 'border-(--border-default) bg-(--bg-elevated) hover:border-(--border-strong)',
        disabled ? 'cursor-not-allowed opacity-60' : '',
      ]"
      @click="!disabled && inputRef?.click()"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="onDrop"
    >
      <input
        ref="inputRef"
        type="file"
        :multiple="multiple"
        :accept="accept"
        class="hidden"
        @change="onInputChange"
      />

      <UIcon name="i-lucide-upload-cloud" class="mb-2 size-8 text-(--fg-muted)" />
      <p class="text-sm font-medium text-(--fg-primary)">Click to upload or drag and drop</p>
      <p class="mt-1 text-xs text-(--fg-muted)">
        Max file size {{ maxSizeMb }}MB<span v-if="multiple"> (up to {{ maxFiles }} files)</span>
      </p>
    </div>

    <ul v-if="files.length > 0" class="space-y-2">
      <li
        v-for="item in files"
        :key="item.id"
        class="flex items-center gap-3 rounded-lg border border-(--border-default) bg-(--bg-surface) px-3 py-2"
      >
        <UIcon name="i-lucide-file" class="size-4 shrink-0 text-(--fg-muted)" />
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-2">
            <span class="truncate text-xs font-medium text-(--fg-primary)">{{ item.name }}</span>
            <span class="shrink-0 font-mono text-[11px] text-(--fg-muted)">
              {{ formatBytes(item.size) }}
            </span>
          </div>
          <UProgress :model-value="item.progress" size="xs" class="mt-1.5" />
        </div>
        <UButton
          variant="ghost"
          color="neutral"
          size="xs"
          icon="i-lucide-x"
          aria-label="Remove file"
          @click="removeFile(item.id)"
        />
      </li>
    </ul>
  </div>
</template>
