<script setup lang="ts">
type AspectOption = 'aspect-video' | 'aspect-[21/9]' | 'aspect-[4/3]' | 'aspect-square'

interface VideoCardItem {
  id: string
  heading: string
  ratioClass: string
  customStyle?: Record<string, string>
  youtubeId: string
  title: string
}

const videoAspect = ref<'aspect-video' | 'aspect-[4/3]' | 'aspect-square'>('aspect-video')
const youtubeId = ref('gtwGLTDfUzA')

const embedUrl = computed(() => `https://www.youtube.com/embed/${youtubeId.value}?rel=0`)

const showcaseVideos: VideoCardItem[] = [
  {
    id: 'ratio-16-9',
    heading: 'Ratio Video 16:9',
    ratioClass: 'aspect-video',
    youtubeId: 'gtwGLTDfUzA',
    title: 'Ratio Video 16:9 YouTube player',
  },
  {
    id: 'ratio-1-1',
    heading: 'Ratio Video 1:1',
    ratioClass: 'aspect-square',
    youtubeId: 'gtwGLTDfUzA',
    title: 'Ratio Video 1:1 YouTube player',
  },
  {
    id: 'ratio-21-9',
    heading: 'Ratio Video 21:9',
    ratioClass: 'aspect-[21/9]',
    youtubeId: 'gtwGLTDfUzA',
    title: 'Ratio Video 21:9 YouTube player',
  },
  {
    id: 'ratio-4-3',
    heading: 'Ratio Video 4:3',
    ratioClass: 'aspect-[4/3]',
    youtubeId: 'gtwGLTDfUzA',
    title: 'Ratio Video 4:3 YouTube player',
  },
  {
    id: 'custom-ratio',
    heading: 'Custom ratios',
    ratioClass: '',
    customStyle: { aspectRatio: '16 / 10' },
    youtubeId: 'gtwGLTDfUzA',
    title: 'Custom ratio YouTube player',
  },
]

function buildEmbedUrl(id: string) {
  return `https://www.youtube.com/embed/${id}?rel=0`
}
</script>

<template>
  <div class="space-y-6">
    <!-- Interactive Aspect-Ratio Locked Media Container -->
    <div
      class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 shadow-xs"
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-sm font-semibold text-(--fg-primary)">
          Aspect-Ratio Locked Media Container
        </h2>
        <div class="flex flex-wrap items-center gap-2">
          <UInput v-model="youtubeId" size="xs" placeholder="YouTube Video ID" class="w-36" />
          <div class="flex gap-1.5">
            <UButton
              size="xs"
              :variant="videoAspect === 'aspect-video' ? 'solid' : 'outline'"
              color="neutral"
              @click="videoAspect = 'aspect-video'"
            >
              16:9
            </UButton>
            <UButton
              size="xs"
              :variant="videoAspect === 'aspect-[4/3]' ? 'solid' : 'outline'"
              color="neutral"
              @click="videoAspect = 'aspect-[4/3]'"
            >
              4:3
            </UButton>
            <UButton
              size="xs"
              :variant="videoAspect === 'aspect-square' ? 'solid' : 'outline'"
              color="neutral"
              @click="videoAspect = 'aspect-square'"
            >
              1:1
            </UButton>
          </div>
        </div>
      </div>

      <div
        class="mx-auto max-w-xl overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-elevated)"
        :class="videoAspect"
      >
        <iframe
          :src="embedUrl"
          title="YouTube video player"
          class="h-full w-full border-0"
          allow="
            accelerometer;
            autoplay;
            clipboard-write;
            encrypted-media;
            gyroscope;
            picture-in-picture;
            web-share;
          "
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
        />
      </div>
    </div>

    <!-- 2-Column Masonry / Ratio Showcase Grid -->
    <div class="columns-1 gap-6 space-y-6 lg:columns-2">
      <div
        v-for="item in showcaseVideos"
        :key="item.id"
        class="break-inside-avoid overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">{{ item.heading }}</h2>
        </div>
        <div class="p-5">
          <div
            class="w-full overflow-hidden rounded-lg bg-(--bg-elevated)"
            :class="item.ratioClass"
            :style="item.customStyle"
          >
            <iframe
              :src="buildEmbedUrl(item.youtubeId)"
              :title="item.title"
              class="h-full w-full border-0"
              allow="
                accelerometer;
                autoplay;
                clipboard-write;
                encrypted-media;
                gyroscope;
                picture-in-picture;
                web-share;
              "
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
