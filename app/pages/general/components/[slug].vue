<script setup lang="ts">
import { computed, ref } from 'vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const route = useRoute()
const slug = computed(() => String(route.params.slug || 'accordions'))

const videoAspect = ref<'aspect-video' | 'aspect-[4/3]' | 'aspect-square'>('aspect-video')
const youtubeId = ref('gtwGLTDfUzA')

const embedUrl = computed(() => `https://www.youtube.com/embed/${youtubeId.value}?rel=0`)

const componentMeta: Record<string, { title: string; subtitle: string }> = {
  accordions: {
    title: 'Accordion',
    subtitle: 'Premium disclosure patterns with smooth responsive motion.',
  },
  alerts: {
    title: 'Alerts',
    subtitle: 'Contextual alert banners (info, success, warning, error) with optional dismiss.',
  },
  badges: {
    title: 'Badges',
    subtitle: 'Status and count badges in pill and standard styles with theme color variants.',
  },
  breadcrumb: {
    title: 'Breadcrumb',
    subtitle: 'Reusable breadcrumb navigation component with custom separators and icon support.',
  },
  buttons: {
    title: 'Buttons',
    subtitle: 'Button variants (solid, outline, ghost, icon buttons) across sizes and states.',
  },
  cards: {
    title: 'Cards',
    subtitle: 'Flexible card containers with header, body, footer, and media slots.',
  },
  collapse: {
    title: 'Collapse',
    subtitle: 'Standalone show/hide collapsible sections for content blocks.',
  },
  dropdowns: {
    title: 'Dropdowns',
    subtitle: 'Accessible dropdown menus with click triggers, dividers, and item states.',
  },
  'embed-video': {
    title: 'Embed Video',
    subtitle:
      'Responsive embedded video containers (aspect-ratio locked) for local or external media.',
  },
  grid: {
    title: 'Grid',
    subtitle: 'Responsive layout grid examples showcasing column spans, gutters, and breakpoints.',
  },
  images: {
    title: 'Images',
    subtitle:
      'Image showcase utilities covering responsive scaling, rounded corners, and fallbacks.',
  },
  'list-group': {
    title: 'List Group',
    subtitle: 'Structured list group components with active, disabled, and interactive row states.',
  },
  modals: {
    title: 'Modals',
    subtitle: 'Modal dialogs with backdrop handling, close buttons, focus management, and sizes.',
  },
  placeholders: {
    title: 'Placeholders',
    subtitle: 'Skeleton/placeholder loading blocks for text, avatars, and cards.',
  },
  pagination: {
    title: 'Pagination',
    subtitle:
      'Page navigation controls with previous/next buttons, page numbers, and active states.',
  },
  popovers: {
    title: 'Popovers',
    subtitle: 'Floating popover containers triggered on click or focus with directional placement.',
  },
  progress: {
    title: 'Progress',
    subtitle: 'Linear progress bars and indicators with percentage/value states.',
  },
  scrollspy: {
    title: 'Scrollspy',
    subtitle: 'Scrollspy navigation that highlights active section links as the user scrolls.',
  },
  spinners: {
    title: 'Spinners',
    subtitle: 'Loading spinners/indicators in multiple sizes and theme color variants.',
  },
  tabs: {
    title: 'Tabs',
    subtitle: 'Tabbed interfaces with active tab styling and switchable tab panels.',
  },
  tooltips: {
    title: 'Tooltips',
    subtitle: 'Lightweight hover/focus tooltips with clean positioning.',
  },
}

const currentMeta = computed(
  () =>
    componentMeta[slug.value] ?? {
      title: 'Component Showcase',
      subtitle: 'Interactive component demonstration.',
    },
)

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

// Alerts state
const alertsState = ref([
  {
    id: 'info',
    color: 'info' as const,
    icon: 'i-lucide-info',
    title: 'New API version available',
    description: 'Viper REST API v2.4 includes faster pagination and webhook filtering.',
    visible: true,
  },
  {
    id: 'success',
    color: 'success' as const,
    icon: 'i-lucide-check-circle-2',
    title: 'Deployment completed',
    description: 'Production build rolled out to all edge nodes without errors.',
    visible: true,
  },
  {
    id: 'warning',
    color: 'warning' as const,
    icon: 'i-lucide-alert-triangle',
    title: 'Storage approaching 85%',
    description: 'Consider archiving older audit logs or upgrading your storage tier.',
    visible: true,
  },
  {
    id: 'error',
    color: 'error' as const,
    icon: 'i-lucide-x-circle',
    title: 'Webhook delivery failed',
    description: 'Endpoint https://hooks.example.com returned HTTP 502 Bad Gateway.',
    visible: true,
  },
])
function resetAlerts() {
  alertsState.value = alertsState.value.map((a) => ({ ...a, visible: true }))
}

// Breadcrumb state
const breadcrumbSeparator = ref<'chevron' | 'slash' | 'arrow'>('chevron')
const breadcrumbTrail = [
  { label: 'Home', icon: 'i-lucide-home', to: '/dashboard' },
  { label: 'General', icon: 'i-lucide-folder', to: '/general/components' },
  { label: 'Components', icon: 'i-lucide-box', to: '/general/components' },
  { label: 'Breadcrumb', icon: 'i-lucide-chevron-right' },
]

// Buttons state
const btnLoading = ref(false)
function triggerLoading() {
  btnLoading.value = true
  setTimeout(() => {
    btnLoading.value = false
  }, 1500)
}

// Collapse state
const collapseOne = ref(true)
const collapseTwo = ref(false)

// Dropdowns state
const lastAction = ref('None selected')
const dropdownItems = [
  [
    {
      label: 'Edit Profile',
      icon: 'i-lucide-pencil',
      onSelect: () => (lastAction.value = 'Edit Profile'),
    },
    { label: 'Duplicate', icon: 'i-lucide-copy', onSelect: () => (lastAction.value = 'Duplicate') },
  ],
  [
    { label: 'Archive', icon: 'i-lucide-archive', onSelect: () => (lastAction.value = 'Archive') },
    {
      label: 'Delete',
      icon: 'i-lucide-trash-2',
      color: 'error' as const,
      onSelect: () => (lastAction.value = 'Delete'),
    },
  ],
]

// Images state
const imageErrored = ref(false)
const brokenImageUrl = ref('/non-existent-preview.png')

// List Group state
const activeListItem = ref('security')
const listGroupItems = [
  { id: 'overview', label: 'Workspace Overview', badge: 'New', disabled: false },
  { id: 'security', label: 'Security & Two-Factor Auth', badge: 'Active', disabled: false },
  { id: 'billing', label: 'Billing & Invoices', badge: '$49/mo', disabled: false },
  { id: 'legacy', label: 'Legacy API Keys (Deprecated)', badge: 'Disabled', disabled: true },
]

// Modals state
const modalOpen = ref(false)
const modalSize = ref<'sm' | 'md' | 'lg'>('md')
function openSizedModal(size: 'sm' | 'md' | 'lg') {
  modalSize.value = size
  modalOpen.value = true
}

// Pagination state
const currentPage = ref(3)
const totalPages = 8

// Progress state
const progressValue = ref(68)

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

// Tabs state
const activeTab = ref<'overview' | 'members' | 'settings'>('overview')
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader :title="currentMeta.title" :subtitle="currentMeta.subtitle">
      <template #primary>
        <UButton
          to="/general/components"
          variant="outline"
          color="neutral"
          icon="i-lucide-arrow-left"
        >
          All Components
        </UButton>
      </template>
    </AppPageHeader>

    <!-- 1. Accordions -->
    <div v-if="slug === 'accordions'" class="grid gap-6 lg:grid-cols-2">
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
                  class="flex size-7 shrink-0 items-center justify-center rounded-lg"
                  :style="
                    openFaq === idx
                      ? { backgroundColor: 'rgba(91, 92, 230, 0.12)', color: '#4f46e5' }
                      : undefined
                  "
                  :class="openFaq === idx ? '' : 'bg-(--bg-subtle) text-(--fg-muted)'"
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
                  class="rounded-full px-2 py-0.5 text-[11px] font-medium"
                  style="background-color: rgba(91, 92, 230, 0.12); color: #4f46e5"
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
                ? 'border-indigo-200 dark:border-indigo-500/30'
                : 'border-(--border-default) bg-(--bg-surface)'
            "
            :style="
              openSpotlight === idx ? { backgroundColor: 'rgba(91, 92, 230, 0.06)' } : undefined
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
                  class="flex size-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                  style="background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)"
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
                      ? ''
                      : 'border border-(--border-default) bg-(--bg-elevated) text-(--fg-muted)'
                  "
                  :style="
                    item.highlight
                      ? { backgroundColor: 'rgba(91, 92, 230, 0.12)', color: '#4f46e5' }
                      : undefined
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
                  ? 'border-transparent text-white shadow-xs'
                  : 'border-(--border-default) bg-(--bg-surface) text-(--fg-muted)'
              "
              :style="openTimeline === idx ? { backgroundColor: '#4f46e5' } : undefined"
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
                    :class="openTimeline === idx ? '' : 'text-(--fg-muted)'"
                    :style="openTimeline === idx ? { color: '#4f46e5' } : undefined"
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

    <!-- 2. Alerts -->
    <div
      v-else-if="slug === 'alerts'"
      class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5"
    >
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Contextual Alert Banners</h2>
        <UButton size="xs" variant="outline" color="neutral" @click="resetAlerts"
          >Reset Alerts</UButton
        >
      </div>
      <div class="space-y-3">
        <template v-for="a in alertsState" :key="a.id">
          <UAlert
            v-if="a.visible"
            :color="a.color"
            variant="subtle"
            :icon="a.icon"
            :title="a.title"
            :description="a.description"
            close
            @update:open="a.visible = false"
          />
        </template>
      </div>
    </div>

    <!-- 3. Badges -->
    <div v-else-if="slug === 'badges'" class="grid gap-6 lg:grid-cols-2">
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Theme Color Badges</h2>
        <div class="flex flex-wrap gap-2">
          <UBadge color="primary" variant="solid">Primary</UBadge>
          <UBadge color="success" variant="solid">Success</UBadge>
          <UBadge color="warning" variant="solid">Warning</UBadge>
          <UBadge color="error" variant="solid">Error</UBadge>
          <UBadge color="info" variant="solid">Info</UBadge>
          <UBadge color="neutral" variant="solid">Neutral</UBadge>
        </div>
        <div class="flex flex-wrap gap-2">
          <UBadge color="primary" variant="subtle">Primary Subtle</UBadge>
          <UBadge color="success" variant="subtle">Success Subtle</UBadge>
          <UBadge color="warning" variant="subtle">Warning Subtle</UBadge>
          <UBadge color="error" variant="subtle">Error Subtle</UBadge>
          <UBadge color="info" variant="outline">Info Outline</UBadge>
        </div>
      </section>

      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Pill & Status Badges</h2>
        <div class="flex flex-wrap items-center gap-2">
          <AppStatusBadge status="active" label="Active" />
          <AppStatusBadge status="pending" label="Pending" />
          <AppStatusBadge status="suspended" label="Suspended" />
          <AppStatusBadge status="error" label="Failed" />
          <AppStatusBadge status="inactive" label="Inactive" />
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-white"
            >99+</span
          >
          <span
            class="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-500"
            >v2.4.0</span
          >
          <span
            class="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-500"
            >Beta</span
          >
        </div>
      </section>
    </div>

    <!-- 4. Breadcrumb -->
    <div
      v-else-if="slug === 'breadcrumb'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
    >
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Interactive Breadcrumb Separators</h2>
        <div class="flex items-center gap-1.5">
          <UButton
            v-for="sep in ['chevron', 'slash', 'arrow'] as const"
            :key="sep"
            size="xs"
            :variant="breadcrumbSeparator === sep ? 'solid' : 'outline'"
            color="neutral"
            @click="breadcrumbSeparator = sep"
          >
            {{ sep }}
          </UButton>
        </div>
      </div>
      <nav
        aria-label="Breadcrumb"
        class="flex flex-wrap items-center gap-2 rounded-lg border border-(--border-default) bg-(--bg-elevated) px-4 py-3 text-xs"
      >
        <template v-for="(crumb, idx) in breadcrumbTrail" :key="crumb.label">
          <NuxtLink
            v-if="crumb.to"
            :to="crumb.to"
            class="flex items-center gap-1.5 text-(--fg-muted) hover:text-primary"
          >
            <UIcon :name="crumb.icon" class="size-3.5" />
            <span>{{ crumb.label }}</span>
          </NuxtLink>
          <span v-else class="flex items-center gap-1.5 font-medium text-(--fg-primary)">
            <UIcon :name="crumb.icon" class="size-3.5" />
            <span>{{ crumb.label }}</span>
          </span>
          <span v-if="idx < breadcrumbTrail.length - 1" class="text-(--fg-muted)">
            <template v-if="breadcrumbSeparator === 'slash'">/</template>
            <UIcon
              v-else-if="breadcrumbSeparator === 'arrow'"
              name="i-lucide-arrow-right"
              class="size-3.5"
            />
            <UIcon v-else name="i-lucide-chevron-right" class="size-3.5" />
          </span>
        </template>
      </nav>
    </div>

    <!-- 5. Buttons -->
    <div v-else-if="slug === 'buttons'" class="grid gap-6 lg:grid-cols-2">
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Variants</h2>
        <div class="flex flex-wrap gap-2">
          <UButton color="primary" variant="solid">Solid</UButton>
          <UButton color="primary" variant="outline">Outline</UButton>
          <UButton color="primary" variant="soft">Soft</UButton>
          <UButton color="primary" variant="ghost">Ghost</UButton>
          <UButton color="neutral" variant="outline">Neutral</UButton>
          <UButton color="error" variant="solid">Danger</UButton>
        </div>
      </section>
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Sizes &amp; States</h2>
        <div class="flex flex-wrap items-center gap-2">
          <UButton size="xs">Extra Small</UButton>
          <UButton size="sm">Small</UButton>
          <UButton size="md">Medium</UButton>
          <UButton size="lg">Large</UButton>
          <UButton disabled>Disabled</UButton>
          <UButton :loading="btnLoading" icon="i-lucide-save" @click="triggerLoading">
            {{ btnLoading ? 'Saving...' : 'Click to Load' }}
          </UButton>
          <UButton icon="i-lucide-plus" aria-label="Add item" />
        </div>
      </section>
    </div>

    <!-- 6. Cards -->
    <div v-else-if="slug === 'cards'" class="grid gap-6 md:grid-cols-3">
      <div class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface)">
        <div
          class="h-28 bg-gradient-to-r from-primary/30 via-primary/15 to-transparent p-4 flex items-end"
        >
          <UBadge color="primary" variant="solid" size="xs">Featured</UBadge>
        </div>
        <div class="p-5 space-y-2">
          <h3 class="text-sm font-semibold text-(--fg-primary)">Media Slot Card</h3>
          <p class="text-xs text-(--fg-muted)">
            Supports top media banner, body content, and footer actions.
          </p>
        </div>
        <div
          class="flex items-center justify-between border-t border-(--border-default) px-5 py-3 text-xs"
        >
          <span class="text-(--fg-muted)">Updated 2h ago</span>
          <UButton size="xs" variant="link">Read more</UButton>
        </div>
      </div>

      <div
        class="flex flex-col justify-between rounded-xl border border-(--border-default) bg-(--bg-surface) p-5"
      >
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-semibold text-(--fg-primary)">Header &amp; Footer Card</h3>
            <UIcon name="i-lucide-sparkles" class="size-4 text-primary" />
          </div>
          <p class="text-xs text-(--fg-muted)">
            Clean structured card for metrics, settings, or summary panels.
          </p>
        </div>
        <div class="mt-4 flex justify-end gap-2 border-t border-(--border-default) pt-3">
          <UButton size="xs" variant="outline" color="neutral">Cancel</UButton>
          <UButton size="xs">Confirm</UButton>
        </div>
      </div>

      <div
        class="rounded-xl border border-dashed border-(--border-strong) bg-(--bg-elevated) p-5 flex flex-col items-center justify-center text-center space-y-2"
      >
        <UIcon name="i-lucide-plus-circle" class="size-8 text-(--fg-muted)" />
        <h3 class="text-sm font-semibold text-(--fg-primary)">Dashed Action Card</h3>
        <p class="text-xs text-(--fg-muted)">Great for empty slots or create-new-item triggers.</p>
      </div>
    </div>

    <!-- 7. Collapse -->
    <div
      v-else-if="slug === 'collapse'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
    >
      <div class="flex flex-wrap gap-2">
        <UButton size="sm" @click="collapseOne = !collapseOne">
          {{ collapseOne ? 'Hide' : 'Show' }} Section A
        </UButton>
        <UButton size="sm" variant="outline" color="neutral" @click="collapseTwo = !collapseTwo">
          {{ collapseTwo ? 'Hide' : 'Show' }} Section B
        </UButton>
      </div>
      <div
        v-show="collapseOne"
        class="rounded-lg border border-(--border-default) bg-(--bg-elevated) p-4 text-xs text-(--fg-secondary)"
      >
        <strong>Section A:</strong> Standalone collapsible content block with instant toggle state.
      </div>
      <div
        v-show="collapseTwo"
        class="rounded-lg border border-(--border-default) bg-(--bg-elevated) p-4 text-xs text-(--fg-secondary)"
      >
        <strong>Section B:</strong> Secondary collapsible block that operates independently.
      </div>
    </div>

    <!-- 8. Dropdowns -->
    <div
      v-else-if="slug === 'dropdowns'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
    >
      <div class="flex flex-wrap items-center gap-4">
        <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-48 p-1' }">
          <UButton color="primary" trailing-icon="i-lucide-chevron-down">Actions Menu</UButton>
        </UDropdownMenu>
        <UDropdownMenu :items="dropdownItems" :ui="{ content: 'min-w-48 p-1' }">
          <UButton variant="outline" color="neutral" trailing-icon="i-lucide-more-horizontal"
            >More Options</UButton
          >
        </UDropdownMenu>
        <span class="text-xs text-(--fg-muted)"
          >Last selected: <strong class="text-(--fg-primary)">{{ lastAction }}</strong></span
        >
      </div>
    </div>

    <!-- 9. Embed Video -->
    <div
      v-else-if="slug === 'embed-video'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-sm font-semibold text-(--fg-primary)">
          Aspect-Ratio Locked Media Container
        </h2>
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

      <div
        class="mx-auto max-w-xl overflow-hidden rounded-xl border border-(--border-default) bg-black"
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

    <!-- 10. Grid -->
    <div
      v-else-if="slug === 'grid'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
    >
      <h2 class="text-sm font-semibold text-(--fg-primary)">12-Column Responsive Grid</h2>
      <div class="grid grid-cols-12 gap-3 text-center text-xs font-medium">
        <div class="col-span-12 rounded-lg bg-primary/15 p-3 text-primary">col-span-12</div>
        <div class="col-span-6 rounded-lg bg-(--bg-subtle) p-3">col-span-6</div>
        <div class="col-span-6 rounded-lg bg-(--bg-subtle) p-3">col-span-6</div>
        <div class="col-span-4 rounded-lg bg-(--bg-subtle) p-3">col-span-4</div>
        <div class="col-span-4 rounded-lg bg-(--bg-subtle) p-3">col-span-4</div>
        <div class="col-span-4 rounded-lg bg-(--bg-subtle) p-3">col-span-4</div>
        <div class="col-span-12 rounded-lg bg-(--bg-subtle) p-3 md:col-span-8">md:col-span-8</div>
        <div class="col-span-12 rounded-lg bg-(--bg-subtle) p-3 md:col-span-4">md:col-span-4</div>
      </div>
    </div>

    <!-- 11. Images -->
    <div v-else-if="slug === 'images'" class="grid gap-6 md:grid-cols-3">
      <div class="space-y-2 rounded-xl border border-(--border-default) bg-(--bg-surface) p-4">
        <img
          src="/favicon.svg"
          alt="Rounded image"
          class="mx-auto size-24 rounded-xl border border-(--border-default) bg-(--bg-elevated) p-3 object-contain"
        />
        <p class="text-center text-xs text-(--fg-muted)">Rounded XL Container</p>
      </div>
      <div class="space-y-2 rounded-xl border border-(--border-default) bg-(--bg-surface) p-4">
        <img
          src="/favicon.svg"
          alt="Circle image"
          class="mx-auto size-24 rounded-full border border-(--border-default) bg-(--bg-elevated) p-3 object-contain"
        />
        <p class="text-center text-xs text-(--fg-muted)">Circular Avatar Frame</p>
      </div>
      <div class="space-y-2 rounded-xl border border-(--border-default) bg-(--bg-surface) p-4">
        <div
          class="mx-auto flex size-24 items-center justify-center rounded-xl border border-dashed border-(--border-strong) bg-(--bg-subtle)"
        >
          <img
            v-if="!imageErrored"
            :src="brokenImageUrl"
            alt="Fallback demo"
            class="hidden"
            @error="imageErrored = true"
          />
          <UIcon name="i-lucide-image-off" class="size-7 text-(--fg-muted)" />
        </div>
        <p class="text-center text-xs text-(--fg-muted)">Graceful Error Fallback</p>
      </div>
    </div>

    <!-- 12. List Group -->
    <div
      v-else-if="slug === 'list-group'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
    >
      <h2 class="text-sm font-semibold text-(--fg-primary)">Interactive List Group</h2>
      <ul
        class="divide-y divide-(--border-default) overflow-hidden rounded-lg border border-(--border-default)"
      >
        <li v-for="item in listGroupItems" :key="item.id">
          <button
            type="button"
            :disabled="item.disabled"
            class="flex w-full items-center justify-between px-4 py-3 text-left text-xs transition-colors"
            :class="[
              item.disabled
                ? 'cursor-not-allowed bg-(--bg-elevated) text-(--fg-muted) opacity-60'
                : activeListItem === item.id
                  ? 'bg-primary/10 font-medium text-primary'
                  : 'hover:bg-(--bg-subtle)/60 text-(--fg-primary)',
            ]"
            @click="activeListItem = item.id"
          >
            <span>{{ item.label }}</span>
            <UBadge
              :color="activeListItem === item.id ? 'primary' : 'neutral'"
              variant="subtle"
              size="xs"
            >
              {{ item.badge }}
            </UBadge>
          </button>
        </li>
      </ul>
    </div>

    <!-- 13. Modals -->
    <div
      v-else-if="slug === 'modals'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
    >
      <h2 class="text-sm font-semibold text-(--fg-primary)">Modal Size Variants</h2>
      <div class="flex flex-wrap gap-2">
        <UButton size="sm" @click="openSizedModal('sm')">Small Modal (sm)</UButton>
        <UButton size="sm" variant="outline" color="neutral" @click="openSizedModal('md')"
          >Medium Modal (md)</UButton
        >
        <UButton size="sm" variant="outline" color="neutral" @click="openSizedModal('lg')"
          >Large Modal (lg)</UButton
        >
      </div>
      <AppModal
        v-model:open="modalOpen"
        :title="`Sample ${modalSize.toUpperCase()} Modal`"
        description="Includes backdrop click handling, Escape key close, and focus management."
        :size="modalSize"
      >
        <p class="text-xs text-(--fg-secondary)">
          This modal is rendered at size <strong>{{ modalSize }}</strong>.
        </p>
      </AppModal>
    </div>

    <!-- 14. Placeholders -->
    <div v-else-if="slug === 'placeholders'" class="grid gap-6 lg:grid-cols-2">
      <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-3">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Card &amp; Text Skeletons</h2>
        <AppLoadingSkeleton preset="card" />
        <AppLoadingSkeleton preset="text" />
      </div>
      <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-3">
        <h2 class="text-sm font-semibold text-(--fg-primary)">
          Avatar &amp; Table Row Placeholders
        </h2>
        <div class="flex items-center gap-3">
          <div class="size-10 animate-pulse rounded-full bg-(--bg-subtle)" />
          <div class="flex-1 space-y-2">
            <div class="h-3 w-1/3 animate-pulse rounded bg-(--bg-subtle)" />
            <div class="h-2.5 w-2/3 animate-pulse rounded bg-(--bg-subtle)" />
          </div>
        </div>
        <AppLoadingSkeleton preset="table" :rows="3" />
      </div>
    </div>

    <!-- 15. Pagination -->
    <div
      v-else-if="slug === 'pagination'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
    >
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Page Navigation Controls</h2>
        <span class="text-xs text-(--fg-muted)">Page {{ currentPage }} of {{ totalPages }}</span>
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        <UButton
          size="xs"
          variant="outline"
          color="neutral"
          icon="i-lucide-chevron-left"
          :disabled="currentPage <= 1"
          @click="currentPage--"
        >
          Prev
        </UButton>
        <UButton
          v-for="p in totalPages"
          :key="p"
          size="xs"
          :variant="currentPage === p ? 'solid' : 'ghost'"
          :color="currentPage === p ? 'primary' : 'neutral'"
          @click="currentPage = p"
        >
          {{ p }}
        </UButton>
        <UButton
          size="xs"
          variant="outline"
          color="neutral"
          trailing-icon="i-lucide-chevron-right"
          :disabled="currentPage >= totalPages"
          @click="currentPage++"
        >
          Next
        </UButton>
      </div>
    </div>

    <!-- 16. Popovers -->
    <div
      v-else-if="slug === 'popovers'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
    >
      <h2 class="text-sm font-semibold text-(--fg-primary)">Click-Triggered Popovers</h2>
      <div class="flex flex-wrap gap-3">
        <UPopover :content="{ side: 'bottom' }">
          <UButton size="sm" variant="outline" color="neutral">Bottom Popover</UButton>
          <template #content>
            <div class="w-64 p-3 space-y-1">
              <p class="text-xs font-semibold text-(--fg-primary)">Workspace Details</p>
              <p class="text-xs text-(--fg-muted)">
                Popovers display rich interactive content on click.
              </p>
            </div>
          </template>
        </UPopover>
        <UPopover :content="{ side: 'right' }">
          <UButton size="sm" color="primary">Right Popover</UButton>
          <template #content>
            <div class="w-60 p-3 space-y-1">
              <p class="text-xs font-semibold text-(--fg-primary)">Quick Tip</p>
              <p class="text-xs text-(--fg-muted)">
                Positioned cleanly to the right of the trigger.
              </p>
            </div>
          </template>
        </UPopover>
      </div>
    </div>

    <!-- 17. Progress -->
    <div
      v-else-if="slug === 'progress'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
    >
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Linear Progress Bars</h2>
        <div class="flex gap-1.5">
          <UButton
            size="xs"
            variant="outline"
            color="neutral"
            @click="progressValue = Math.max(0, progressValue - 10)"
            >-10%</UButton
          >
          <UButton
            size="xs"
            variant="outline"
            color="neutral"
            @click="progressValue = Math.min(100, progressValue + 10)"
            >+10%</UButton
          >
        </div>
      </div>
      <div class="space-y-3">
        <div class="space-y-1">
          <div class="flex justify-between text-xs">
            <span>Primary Progress</span>
            <span>{{ progressValue }}%</span>
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div
              class="h-full rounded-full bg-primary transition-all duration-300"
              :style="{ width: `${progressValue}%` }"
            />
          </div>
        </div>
        <div class="space-y-1">
          <div class="flex justify-between text-xs">
            <span>Success Threshold</span>
            <span>92%</span>
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[92%] rounded-full bg-emerald-500" />
          </div>
        </div>
      </div>
    </div>

    <!-- 18. Scrollspy -->
    <div
      v-else-if="slug === 'scrollspy'"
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

    <!-- 19. Spinners -->
    <div
      v-else-if="slug === 'spinners'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
    >
      <h2 class="text-sm font-semibold text-(--fg-primary)">Loading Spinners &amp; Sizes</h2>
      <div class="flex flex-wrap items-center gap-6">
        <UIcon name="i-lucide-loader-2" class="size-4 animate-spin text-primary" />
        <UIcon name="i-lucide-loader-2" class="size-6 animate-spin text-primary" />
        <UIcon name="i-lucide-loader-2" class="size-8 animate-spin text-emerald-500" />
        <UIcon name="i-lucide-refresh-cw" class="size-6 animate-spin text-amber-500" />
        <span
          class="inline-block size-6 animate-spin rounded-full border-2 border-primary border-t-transparent"
        />
      </div>
    </div>

    <!-- 20. Tabs -->
    <div
      v-else-if="slug === 'tabs'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
    >
      <div class="flex border-b border-(--border-default) gap-4">
        <button
          v-for="tab in ['overview', 'members', 'settings'] as const"
          :key="tab"
          type="button"
          class="border-b-2 pb-2.5 text-xs font-medium capitalize transition-colors"
          :class="
            activeTab === tab
              ? 'border-primary text-primary'
              : 'border-transparent text-(--fg-muted) hover:text-(--fg-primary)'
          "
          @click="activeTab = tab"
        >
          {{ tab }}
        </button>
      </div>
      <div class="rounded-lg bg-(--bg-elevated) p-4 text-xs text-(--fg-secondary)">
        <p v-if="activeTab === 'overview'">
          Overview panel: workspace metrics, uptime, and recent releases.
        </p>
        <p v-else-if="activeTab === 'members'">
          Members panel: manage active team seats, roles, and invitations.
        </p>
        <p v-else>Settings panel: configure workspace preferences, webhooks, and retention.</p>
      </div>
    </div>

    <!-- 21. Tooltips -->
    <div
      v-else-if="slug === 'tooltips'"
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
    >
      <h2 class="text-sm font-semibold text-(--fg-primary)">Hover &amp; Focus Tooltips</h2>
      <div class="flex flex-wrap gap-3">
        <UTooltip text="Tooltip on top" :content="{ side: 'top' }">
          <UButton size="sm" variant="outline" color="neutral">Hover Top</UButton>
        </UTooltip>
        <UTooltip text="Tooltip on bottom" :content="{ side: 'bottom' }">
          <UButton size="sm" variant="outline" color="neutral">Hover Bottom</UButton>
        </UTooltip>
        <UTooltip text="Tooltip on right" :content="{ side: 'right' }">
          <UButton size="sm" color="primary">Hover Right</UButton>
        </UTooltip>
      </div>
    </div>
  </div>
</template>
