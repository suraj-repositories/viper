<script setup lang="ts">
const modelValue = defineModel<string | null>({ default: null })

const props = withDefaults(
  defineProps<{
    name?: string
    maxSizeMb?: number
    outputSize?: number
    disabled?: boolean
  }>(),
  {
    name: '',
    maxSizeMb: 2,
    outputSize: 256,
    disabled: false,
  },
)

const emit = defineEmits<{
  change: [dataUrl: string | null]
  error: [message: string]
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const processing = ref(false)

function openPicker() {
  if (!props.disabled) {
    fileInput.value?.click()
  }
}

async function processImageFile(file: File) {
  if (!file.type.startsWith('image/')) {
    emit('error', 'Please select a valid image file (PNG, JPG, WebP).')
    return
  }

  if (file.size > props.maxSizeMb * 1024 * 1024) {
    emit('error', `Image must be smaller than ${props.maxSizeMb} MB.`)
    return
  }

  processing.value = true
  try {
    const objectUrl = URL.createObjectURL(file)
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('Failed to load image'))
      image.src = objectUrl
    })

    const canvas = document.createElement('canvas')
    canvas.width = props.outputSize
    canvas.height = props.outputSize
    const ctx = canvas.getContext('2d')

    if (ctx) {
      const side = Math.min(img.width, img.height)
      const sx = (img.width - side) / 2
      const sy = (img.height - side) / 2
      ctx.drawImage(img, sx, sy, side, side, 0, 0, props.outputSize, props.outputSize)
      const dataUrl = canvas.toDataURL('image/webp', 0.9)
      modelValue.value = dataUrl
      emit('change', dataUrl)
    }

    URL.revokeObjectURL(objectUrl)
  } catch {
    emit('error', 'Failed to process image.')
  } finally {
    processing.value = false
  }
}

function onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) {
    processImageFile(file)
  }
  input.value = ''
}

function onDrop(event: DragEvent) {
  isDragging.value = false
  if (props.disabled) return
  const file = event.dataTransfer?.files?.[0]
  if (file) {
    processImageFile(file)
  }
}

function removeAvatar() {
  modelValue.value = null
  emit('change', null)
}
</script>

<template>
  <div class="flex items-center gap-4">
    <AppAvatar :src="modelValue" :name="name" size="xl" />

    <div
      class="flex flex-1 flex-col gap-2 rounded-xl border border-dashed p-4 transition-colors"
      :class="
        isDragging
          ? 'border-primary bg-(--bg-subtle)'
          : 'border-(--border-default) bg-(--bg-elevated)'
      "
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="onDrop"
    >
      <input
        ref="fileInput"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        class="hidden"
        @change="onFileSelected"
      />

      <p class="text-xs text-(--fg-muted)">
        Drag and drop an image here, or choose a file. Automatically center-cropped to
        {{ outputSize }}x{{ outputSize }}px (max {{ maxSizeMb }}MB).
      </p>

      <div class="flex flex-wrap items-center gap-2">
        <UButton
          size="xs"
          variant="outline"
          color="neutral"
          icon="i-lucide-upload"
          :loading="processing"
          :disabled="disabled"
          @click="openPicker"
        >
          Upload Photo
        </UButton>

        <UButton
          v-if="modelValue"
          size="xs"
          variant="ghost"
          color="error"
          icon="i-lucide-trash-2"
          :disabled="disabled"
          @click="removeAvatar"
        >
          Remove
        </UButton>
      </div>
    </div>
  </div>
</template>
