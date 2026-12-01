<script setup lang="ts">
import { computed } from 'vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const route = useRoute()
const slug = computed(() => String(route.params.slug || 'accordions'))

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
    <AccordionsShowcase v-if="slug === 'accordions'" />

    <!-- 2. Alerts -->
    <AlertsShowcase v-else-if="slug === 'alerts'" />

    <!-- 3. Badges -->
    <BadgesShowcase v-else-if="slug === 'badges'" />

    <!-- 4. Breadcrumb -->
    <BredcrumbsShowcase v-else-if="slug === 'breadcrumb'" />

    <!-- 5. Buttons -->
    <ButtonsShowcase v-else-if="slug === 'buttons'" />

    <!-- 6. Cards -->
    <CardsShowcase v-else-if="slug === 'cards'" />

    <!-- 7. Collapse -->
    <CollapseShowcase v-else-if="slug === 'collapse'" />

    <!-- 8. Dropdowns -->
    <DropdownsShowcase v-else-if="slug === 'dropdowns'" />

    <!-- 9. Embed Video -->
    <EmbedVideosShowcase v-else-if="slug === 'embed-video'" />

    <!-- 10. Grid -->
    <GridsShowcase v-else-if="slug === 'grid'" />

    <!-- 11. Images -->
    <ImagesShowcase v-else-if="slug === 'images'" />

    <!-- 12. List Group -->
    <ListGroupsShowcase v-else-if="slug === 'list-group'" />

    <!-- 13. Modals -->
    <ModalsShowcase v-else-if="slug === 'modals'" />

    <!-- 14. Placeholders -->
    <PlaceholdersShowcase v-else-if="slug === 'placeholders'" />

    <!-- 15. Pagination -->
    <PaginationsShowcase v-else-if="slug === 'pagination'" />

    <!-- 16. Popovers -->
    <PopoversShowcase v-else-if="slug === 'popovers'" />

    <!-- 17. Progress -->
    <ProgressBarsShowcase v-else-if="slug === 'progress'" />

    <!-- 18. Scrollspy -->
    <ScrollspysShowcase v-else-if="slug === 'scrollspy'" />

    <!-- 19. Spinners -->
    <SpinnersShowcase v-else-if="slug === 'spinners'" />

    <!-- 20. Tabs -->
    <TabsShowcase v-else-if="slug === 'tabs'" />

    <!-- 21. Tooltips -->
    <TooltipsShowcase v-else-if="slug === 'tooltips'" />
  </div>
</template>
