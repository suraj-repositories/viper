<script setup lang="ts">
interface AvatarSizeItem {
  name: string
  sizeClass: string
  src: string
  alt: string
}

const imageErrored = ref(false)
const imageRetryKey = ref(0)
const brokenImageUrl = '/non-existent-preview.png'

const avatarSizes: AvatarSizeItem[] = [
  {
    name: '2XS',
    sizeClass: 'size-5',
    src: 'https://placehold.co/200x200',
    alt: 'Extra extra small avatar',
  },
  {
    name: 'XS',
    sizeClass: 'size-7',
    src: 'https://placehold.co/200x200',
    alt: 'Extra small avatar',
  },
  {
    name: 'SM',
    sizeClass: 'size-10',
    src: 'https://placehold.co/200x200',
    alt: 'Small avatar',
  },
  {
    name: 'MD',
    sizeClass: 'size-14',
    src: 'https://placehold.co/200x200',
    alt: 'Medium avatar',
  },
  {
    name: 'LG',
    sizeClass: 'size-20',
    src: 'https://placehold.co/200x200',
    alt: 'Large avatar',
  },
  {
    name: 'XL',
    sizeClass: 'size-32',
    src: 'https://placehold.co/240x240',
    alt: 'Extra large avatar',
  },
]

const imageVariants = [
  {
    name: 'Circular Image Sizes',
    className: 'rounded-full',
  },
  {
    name: 'Rounded Image Sizes',
    className: 'rounded-md',
  },
]

function retryBrokenImage() {
  imageErrored.value = false
  imageRetryKey.value++
}
</script>

<template>
  <div class="space-y-6">
    <!-- Image Containers -->
    <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <!-- Rounded Image -->
      <div
        class="space-y-3 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 shadow-xs"
      >
        <img
          src="/favicon.svg"
          alt="Rounded image"
          class="mx-auto size-24 rounded-xl border border-(--border-default) bg-(--bg-elevated) object-contain p-3"
        />

        <div class="space-y-1 text-center">
          <p class="text-sm font-medium text-(--fg-primary)">Rounded Image</p>
          <code class="text-xs text-(--fg-muted)">rounded-xl</code>
        </div>
      </div>

      <!-- Circular Image -->
      <div
        class="space-y-3 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 shadow-xs"
      >
        <img
          src="/favicon.svg"
          alt="Circular image"
          class="mx-auto size-24 rounded-full border border-(--border-default) bg-(--bg-elevated) object-contain p-3"
        />

        <div class="space-y-1 text-center">
          <p class="text-sm font-medium text-(--fg-primary)">Circular Image</p>
          <code class="text-xs text-(--fg-muted)">rounded-full</code>
        </div>
      </div>

      <!-- Image Fallback -->
      <div
        class="space-y-3 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 shadow-xs"
      >
        <div
          class="mx-auto flex size-24 items-center justify-center overflow-hidden rounded-xl border border-dashed border-(--border-strong) bg-(--bg-subtle)"
        >
          <img
            v-if="!imageErrored"
            :key="imageRetryKey"
            :src="brokenImageUrl"
            alt="Fallback demonstration"
            class="size-full object-cover"
            @error="imageErrored = true"
          />

          <UIcon v-else name="i-lucide-image-off" class="size-7 text-(--fg-muted)" />
        </div>

        <div class="space-y-1 text-center">
          <p class="text-sm font-medium text-(--fg-primary)">Image Fallback</p>

          <UButton
            v-if="imageErrored"
            label="Retry"
            icon="i-lucide-refresh-cw"
            color="neutral"
            variant="ghost"
            size="xs"
            @click="retryBrokenImage"
          />
        </div>
      </div>
    </div>

    <!-- Image Size Variants -->
    <section
      v-for="variant in imageVariants"
      :key="variant.className"
      class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
    >
      <div class="border-b border-(--border-default) px-5 py-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">
          {{ variant.name }}
        </h2>
      </div>

      <div class="grid grid-cols-2 gap-6 p-5 sm:grid-cols-3 xl:grid-cols-6">
        <div
          v-for="item in avatarSizes"
          :key="item.name"
          class="flex min-w-0 flex-col items-center gap-2"
        >
          <div class="flex h-32 items-center justify-center">
            <img
              :src="item.src"
              :alt="item.alt"
              :class="[item.sizeClass, variant.className]"
              class="shrink-0 border border-(--border-default) object-cover"
              loading="lazy"
            />
          </div>

          <span class="text-xs font-medium text-(--fg-primary)">
            {{ item.name }}
          </span>

          <code class="rounded-md bg-(--bg-subtle) px-2 py-1 text-[11px] text-(--fg-muted)">
            {{ item.sizeClass }}
          </code>

          <code class="text-[11px] text-(--fg-muted)">
            {{ variant.className }}
          </code>
        </div>
      </div>
    </section>

    <!-- Image Alignment -->
    <div class="grid gap-6 lg:grid-cols-2">
      <!-- Left and Right Alignment -->
      <section
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-4">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Left and Right Aligned Images</h2>
        </div>

        <div class="flex items-start justify-between gap-4 p-5">
          <div class="min-w-0 space-y-2">
            <img
              src="https://placehold.co/320x260"
              alt="Left aligned image"
              class="mr-auto aspect-[4/3] w-full max-w-48 rounded-md border border-(--border-default) object-cover"
              loading="lazy"
            />

            <code class="block text-xs text-(--fg-muted)"> mr-auto </code>
          </div>

          <div class="min-w-0 space-y-2">
            <img
              src="https://placehold.co/320x260"
              alt="Right aligned image"
              class="ml-auto aspect-[4/3] w-full max-w-48 rounded-md border border-(--border-default) object-cover"
              loading="lazy"
            />

            <code class="block text-right text-xs text-(--fg-muted)"> ml-auto </code>
          </div>
        </div>
      </section>

      <!-- Center Alignment -->
      <section
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-4">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Center Aligned Image</h2>
        </div>

        <div class="space-y-2 p-5">
          <img
            src="https://placehold.co/320x260"
            alt="Center aligned image"
            class="mx-auto aspect-[4/3] w-full max-w-48 rounded-md border border-(--border-default) object-cover"
            loading="lazy"
          />

          <code class="block text-center text-xs text-(--fg-muted)"> mx-auto </code>
        </div>
      </section>
    </div>
  </div>
</template>
