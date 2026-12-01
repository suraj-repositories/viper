<script setup lang="ts">
// Scrollspy state
const scrollContainerRef = ref<HTMLElement | null>(null)
const activeSpySection = ref('section-intro')
const spySections = [
  {
    id: 'section-intro',
    title: 'Introduction',
    content:
      'Scrollspy tracks the scroll position inside a container or viewport and highlights the matching navigation item automatically.',
  },
  {
    id: 'section-setup',
    title: 'Configuration',
    content:
      'Attach an @scroll listener to the scrollable container and compare each section offsetTop against scrollTop + threshold.',
  },
  {
    id: 'section-usage',
    title: 'Usage & Accessibility',
    content:
      'Clicking a navigation link smoothly scrolls to the target section using scrollIntoView({ behavior: "smooth" }) while updating aria-current.',
  },
  {
    id: 'section-api',
    title: 'API Reference',
    content:
      'Supports custom offset thresholds, smooth scrolling, and responsive sticky sidebars across desktop and mobile layouts.',
  },
]
function onSpyScroll() {
  const el = scrollContainerRef.value
  if (!el) return
  const scrollTop = el.scrollTop + 40
  for (let i = spySections.length - 1; i >= 0; i--) {
    const sec = spySections[i]!
    const target = el.querySelector<HTMLElement>(`#${sec.id}`)
    if (target && target.offsetTop - el.offsetTop <= scrollTop) {
      activeSpySection.value = sec.id
      break
    }
  }
}
function scrollToSpySection(id: string) {
  activeSpySection.value = id
  const target = scrollContainerRef.value?.querySelector<HTMLElement>(`#${id}`)
  target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div
    class="grid gap-6 lg:grid-cols-12 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5"
  >
    <nav class="space-y-1 lg:col-span-3">
      <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-(--fg-muted)">
        On this page
      </p>
      <button
        v-for="sec in spySections"
        :key="sec.id"
        type="button"
        class="flex w-full rounded-lg px-3 py-2 text-left text-xs transition-colors"
        :class="
          activeSpySection === sec.id
            ? 'bg-primary/10 font-medium text-primary'
            : 'text-(--fg-muted) hover:text-(--fg-primary)'
        "
        @click="scrollToSpySection(sec.id)"
      >
        {{ sec.title }}
      </button>
    </nav>
    <div
      ref="scrollContainerRef"
      class="h-64 space-y-6 overflow-y-auto rounded-lg border border-(--border-default) bg-(--bg-elevated) p-5 lg:col-span-9"
      @scroll="onSpyScroll"
    >
      <section v-for="sec in spySections" :id="sec.id" :key="sec.id" class="min-h-36 space-y-1.5">
        <h3 class="text-sm font-semibold text-(--fg-primary)">{{ sec.title }}</h3>
        <p class="text-xs leading-relaxed text-(--fg-muted)">{{ sec.content }}</p>
      </section>
    </div>
  </div>
</template>
