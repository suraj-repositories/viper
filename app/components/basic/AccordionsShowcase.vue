<script setup lang="ts">
// Accordions state
const openFaq = ref<number | null>(0)
const faqItems = [
  {
    icon: 'i-lucide-rocket',
    title: 'What makes Viper Admin production ready?',
    badge: 'Popular',
    body: 'Viper Admin ships with typed data, reusable UI primitives, responsive layouts, dashboard variants, auth screens, charts, maps, dark mode, and documentation prepared for real product teams.',
  },
  {
    icon: 'i-lucide-wand-sparkles',
    title: 'Can I customize branding and colors?',
    body: 'Yes. Update design tokens, primary accent palettes, font families, border radius, and sidebar styles from the Theme Engine or viper.config.ts.',
  },
  {
    icon: 'i-lucide-shield-check',
    title: 'Does it support commercial projects?',
    body: 'Viper Admin is structured for commercial SaaS, internal admin consoles, and client deliverables with clean licensing and modular architecture.',
  },
]

const openSpotlight = ref<number | null>(0)
const spotlightItems = [
  {
    icon: 'i-lucide-bar-chart-3',
    title: 'Dashboard analytics',
    subtitle: 'Charts, stats, insights',
    body: 'Use KPI cards, trend charts, activity streams, and compact tables to build executive-level dashboard experiences with polished responsive behavior.',
  },
  {
    icon: 'i-lucide-package',
    title: 'Ecommerce operations',
    subtitle: 'Orders, products, billing',
    body: 'Manage order fulfillment, product catalogs, customer invoices, and subscription lifecycles in one unified workspace.',
  },
  {
    icon: 'i-lucide-code-2',
    title: 'Developer handoff',
    subtitle: 'Typed, documented, scalable',
    body: 'Clean TypeScript schemas, modular composables, and consistent design tokens make onboarding new engineers effortless.',
  },
]

const openSettings = ref<number | null>(0)
const settingsItems = [
  {
    icon: 'i-lucide-users',
    title: 'Account permissions',
    tag: 'Team',
    highlight: true,
    body: 'Create role-based access panels with readable grouping, status indicators, and clear permission descriptions for every module.',
  },
  {
    icon: 'i-lucide-lock',
    title: 'Security controls',
    tag: 'Secure',
    highlight: false,
    body: 'Enforce two-factor authentication, session timeouts, IP allowlists, and audit log retention policies across your workspace.',
  },
  {
    icon: 'i-lucide-credit-card',
    title: 'Billing preferences',
    tag: 'Billing',
    highlight: false,
    body: 'Configure automated invoices, payment methods, seat limits, and usage alerts for your organization.',
  },
  {
    icon: 'i-lucide-key-round',
    title: 'API access',
    tag: 'API',
    highlight: false,
    body: 'Issue scoped API tokens, rotate webhook signing secrets, and monitor per-key rate limits in real time.',
  },
]

const openTimeline = ref<number | null>(0)
const timelineItems = [
  {
    step: 'STEP 01',
    icon: 'i-lucide-layers',
    title: 'Prepare the source package',
    body: 'Clean local files, remove generated folders, verify documentation, and make sure the release zip contains only buyer-safe source assets.',
  },
  {
    step: 'STEP 02',
    icon: 'i-lucide-check-circle-2',
    title: 'Run release validation',
    body: 'Execute typechecking, linting, unit tests, and end-to-end smoke checks to confirm zero regressions before tagging.',
  },
  {
    step: 'STEP 03',
    icon: 'i-lucide-globe',
    title: 'Publish and support',
    body: 'Deploy the updated build, publish release notes, and monitor telemetry and customer feedback channels.',
  },
]
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-2">
    <!-- Design 01: Classic FAQ -->
    <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Classic FAQ</h2>
        <span
          class="rounded-full border border-(--border-default) bg-(--bg-elevated) px-2.5 py-0.5 text-[11px] font-medium text-(--fg-muted)"
        >
          Design 01
        </span>
      </div>
      <div class="space-y-3">
        <div
          v-for="(item, idx) in faqItems"
          :key="item.title"
          class="overflow-hidden rounded-xl border transition-colors"
          :class="
            openFaq === idx
              ? 'border-(--border-strong) bg-(--bg-surface) shadow-xs'
              : 'border-(--border-default) bg-(--bg-surface)'
          "
        >
          <button
            type="button"
            class="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-(--bg-subtle)/40"
            :aria-expanded="openFaq === idx"
            @click="openFaq = openFaq === idx ? null : idx"
          >
            <span class="flex min-w-0 items-center gap-3">
              <span
                class="flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors"
                :class="
                  openFaq === idx
                    ? 'bg-primary/12 text-primary'
                    : 'bg-(--bg-subtle) text-(--fg-muted)'
                "
              >
                <UIcon :name="item.icon" class="size-3.5" />
              </span>
              <span class="truncate text-xs font-semibold text-(--fg-primary)">
                {{ item.title }}
              </span>
            </span>
            <span class="flex shrink-0 items-center gap-2">
              <span
                v-if="item.badge"
                class="rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-medium text-primary"
              >
                {{ item.badge }}
              </span>
              <UIcon
                name="i-lucide-chevron-down"
                class="size-4 text-(--fg-muted) transition-transform duration-200"
                :class="openFaq === idx ? 'rotate-180' : ''"
              />
            </span>
          </button>
          <div
            v-show="openFaq === idx"
            class="px-4 pb-4 pl-14 text-xs leading-relaxed text-(--fg-muted)"
          >
            {{ item.body }}
          </div>
        </div>
      </div>
    </section>

    <!-- Design 02: Feature Spotlight -->
    <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Feature Spotlight</h2>
        <span
          class="rounded-full border border-(--border-default) bg-(--bg-elevated) px-2.5 py-0.5 text-[11px] font-medium text-(--fg-muted)"
        >
          Design 02
        </span>
      </div>
      <div class="space-y-3">
        <div
          v-for="(item, idx) in spotlightItems"
          :key="item.title"
          class="overflow-hidden rounded-xl border transition-all"
          :class="
            openSpotlight === idx
              ? 'border-primary/30 bg-primary/6'
              : 'border-(--border-default) bg-(--bg-surface)'
          "
        >
          <button
            type="button"
            class="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-(--bg-subtle)/30"
            :aria-expanded="openSpotlight === idx"
            @click="openSpotlight = openSpotlight === idx ? null : idx"
          >
            <span class="flex min-w-0 items-center gap-3.5">
              <span
                class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80 text-white shadow-xs"
              >
                <UIcon :name="item.icon" class="size-4.5" />
              </span>
              <span class="min-w-0">
                <span class="block truncate text-xs font-semibold text-(--fg-primary)">
                  {{ item.title }}
                </span>
                <span class="block truncate text-[11px] text-(--fg-muted)">
                  {{ item.subtitle }}
                </span>
              </span>
            </span>
            <UIcon
              name="i-lucide-chevron-down"
              class="size-4 shrink-0 text-(--fg-muted) transition-transform duration-200"
              :class="openSpotlight === idx ? 'rotate-180' : ''"
            />
          </button>
          <div
            v-show="openSpotlight === idx"
            class="px-4 pb-4 pl-[4.25rem] text-xs leading-relaxed text-(--fg-muted)"
          >
            {{ item.body }}
          </div>
        </div>
      </div>
    </section>

    <!-- Design 03: Settings Disclosure -->
    <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Settings Disclosure</h2>
        <span
          class="rounded-full border border-(--border-default) bg-(--bg-elevated) px-2.5 py-0.5 text-[11px] font-medium text-(--fg-muted)"
        >
          Design 03
        </span>
      </div>
      <div
        class="divide-y divide-(--border-default) overflow-hidden rounded-xl border border-(--border-default)"
      >
        <div v-for="(item, idx) in settingsItems" :key="item.title">
          <button
            type="button"
            class="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-(--bg-subtle)/40"
            :aria-expanded="openSettings === idx"
            @click="openSettings = openSettings === idx ? null : idx"
          >
            <span class="flex min-w-0 items-center gap-3">
              <UIcon :name="item.icon" class="size-4 shrink-0 text-(--fg-muted)" />
              <span class="truncate text-xs font-semibold text-(--fg-primary)">
                {{ item.title }}
              </span>
            </span>
            <span class="flex shrink-0 items-center gap-2">
              <span
                class="rounded-full px-2 py-0.5 text-[11px] font-medium"
                :class="
                  item.highlight
                    ? 'bg-primary/12 text-primary'
                    : 'border border-(--border-default) bg-(--bg-elevated) text-(--fg-muted)'
                "
              >
                {{ item.tag }}
              </span>
              <UIcon
                name="i-lucide-chevron-down"
                class="size-4 text-(--fg-muted) transition-transform duration-200"
                :class="openSettings === idx ? 'rotate-180' : ''"
              />
            </span>
          </button>
          <div
            v-show="openSettings === idx"
            class="px-4 pb-4 pl-11 text-xs leading-relaxed text-(--fg-muted)"
          >
            {{ item.body }}
          </div>
        </div>
      </div>
    </section>

    <!-- Design 04: Process Timeline -->
    <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Process Timeline</h2>
        <span
          class="rounded-full border border-(--border-default) bg-(--bg-elevated) px-2.5 py-0.5 text-[11px] font-medium text-(--fg-muted)"
        >
          Design 04
        </span>
      </div>
      <div class="relative space-y-3">
        <div
          class="pointer-events-none absolute top-5 bottom-5 left-4 w-px bg-(--border-default)"
          aria-hidden="true"
        />
        <div
          v-for="(item, idx) in timelineItems"
          :key="item.step"
          class="relative flex items-start gap-3.5"
        >
          <button
            type="button"
            class="relative z-10 mt-3 flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors"
            :class="
              openTimeline === idx
                ? 'border-primary bg-primary text-white shadow-xs'
                : 'border-(--border-default) bg-(--bg-surface) text-(--fg-muted)'
            "
            :aria-label="`Toggle ${item.step}`"
            @click="openTimeline = openTimeline === idx ? null : idx"
          >
            <UIcon :name="item.icon" class="size-3.5" />
          </button>
          <div
            class="min-w-0 flex-1 overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface)"
          >
            <button
              type="button"
              class="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-(--bg-subtle)/40"
              :aria-expanded="openTimeline === idx"
              @click="openTimeline = openTimeline === idx ? null : idx"
            >
              <span class="min-w-0 space-y-0.5">
                <span
                  class="block text-[10px] font-semibold tracking-wider uppercase"
                  :class="openTimeline === idx ? 'text-primary' : 'text-(--fg-muted)'"
                >
                  {{ item.step }}
                </span>
                <span class="block truncate text-xs font-semibold text-(--fg-primary)">
                  {{ item.title }}
                </span>
              </span>
              <UIcon
                name="i-lucide-chevron-down"
                class="size-4 shrink-0 text-(--fg-muted) transition-transform duration-200"
                :class="openTimeline === idx ? 'rotate-180' : ''"
              />
            </button>
            <div
              v-show="openTimeline === idx"
              class="px-4 pb-3.5 text-xs leading-relaxed text-(--fg-muted)"
            >
              {{ item.body }}
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
