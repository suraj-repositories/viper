<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const search = ref('')
const openIndex = ref<number | null>(0)

const faqs = [
  {
    q: 'How does Viper handle authentication and sessions?',
    a: 'Viper uses secure HTTP-only cookies backed by PostgreSQL sessions, Argon2id password hashing, optional TOTP 2FA with recovery codes, and Google/GitHub OAuth.',
  },
  {
    q: 'How do I customize the default theme and colors?',
    a: 'Visit Settings -> Appearance or update shared/constants/themes.ts and viper.config.ts. Orange (#EA580C) with true gray-black dark mode is enabled by default.',
  },
  {
    q: 'Can I export charts and reports?',
    a: 'Yes! Every chart includes PNG and SVG download buttons, maps support SVG export, and data tables & audit logs support CSV/JSON export.',
  },
  {
    q: 'How do I add a new protected page or sidebar item?',
    a: 'Create a page under app/pages/, add definePageMeta({ layout: "dashboard", middleware: "auth" }), and register the route in viper.config.ts.',
  },
]

const filteredFaqs = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return faqs
  return faqs.filter((f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q))
})
</script>

<template>
  <div class="w-full space-y-5">
    <AppPageHeader
      title="Frequently Asked Questions"
      subtitle="Quick answers about Viper architecture, security, theming, and deployment."
    >
      <template #primary>
        <UInput
          v-model="search"
          icon="i-lucide-search"
          placeholder="Search questions..."
          size="sm"
          class="w-64"
        />
      </template>
    </AppPageHeader>

    <div class="space-y-3">
      <div
        v-for="(item, idx) in filteredFaqs"
        :key="item.q"
        class="rounded-xl border border-(--border-default) bg-(--bg-surface)"
      >
        <button
          type="button"
          class="flex w-full items-center justify-between p-4 text-left text-sm font-medium"
          @click="openIndex = openIndex === idx ? null : idx"
        >
          <span>{{ item.q }}</span>
          <UIcon
            :name="openIndex === idx ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
            class="size-4 text-(--fg-muted)"
          />
        </button>
        <div
          v-if="openIndex === idx"
          class="border-t border-(--border-default) px-4 py-3 text-xs leading-relaxed text-(--fg-secondary)"
        >
          {{ item.a }}
        </div>
      </div>
    </div>
  </div>
</template>
