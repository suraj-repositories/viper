<script setup lang="ts">
interface ColorCardStyle {
  name: string
  solidClass: string
  outlineClass: string
  headerBorderClass: string
}

const cardStyles: ColorCardStyle[] = [
  {
    name: 'Primary',
    solidClass: 'bg-primary text-white border-primary',
    outlineClass: 'bg-(--bg-surface) text-primary border-primary',
    headerBorderClass: 'border-white/20',
  },
  {
    name: 'Secondary',
    solidClass: 'bg-secondary text-white border-secondary',
    outlineClass: 'bg-(--bg-surface) text-secondary border-secondary',
    headerBorderClass: 'border-white/20',
  },
  {
    name: 'Success',
    solidClass: 'bg-success text-white border-success',
    outlineClass: 'bg-(--bg-surface) text-success border-success',
    headerBorderClass: 'border-white/20',
  },
  {
    name: 'Danger',
    solidClass: 'bg-error text-white border-error',
    outlineClass: 'bg-(--bg-surface) text-error border-error',
    headerBorderClass: 'border-white/20',
  },
  {
    name: 'Warning',
    solidClass: 'bg-warning text-white border-warning',
    outlineClass: 'bg-(--bg-surface) text-warning border-warning',
    headerBorderClass: 'border-white/20',
  },
  {
    name: 'Info',
    solidClass: 'bg-info text-white border-info',
    outlineClass: 'bg-(--bg-surface) text-info border-info',
    headerBorderClass: 'border-white/20',
  },
  {
    name: 'Light',
    solidClass: 'bg-gray-100 text-gray-800 border-gray-200',
    outlineClass: 'bg-(--bg-surface) text-gray-700 border-gray-200',
    headerBorderClass: 'border-gray-200',
  },
  {
    name: 'Dark',
    solidClass: 'bg-gray-800 text-white border-gray-800',
    outlineClass: 'bg-(--bg-surface) text-gray-900 border-gray-800',
    headerBorderClass: 'border-white/15',
  },
  {
    name: 'White',
    solidClass: 'bg-white text-gray-900 border-gray-200',
    outlineClass: 'bg-(--bg-surface) text-gray-800 border-gray-200',
    headerBorderClass: 'border-gray-200',
  },
]
</script>

<template>
  <div class="space-y-8">
    <!-- 1. Existing Custom Showcase Cards -->
    <div class="grid gap-6 md:grid-cols-3">
      <div class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface)">
        <div
          class="flex h-28 items-end bg-gradient-to-r from-primary/30 via-primary/15 to-transparent p-4"
        >
          <UBadge color="primary" size="xs" variant="solid">Featured</UBadge>
        </div>
        <div class="space-y-2 p-5">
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
            <UIcon class="size-4 text-primary" name="i-lucide-sparkles" />
          </div>
          <p class="text-xs text-(--fg-muted)">
            Clean structured card for metrics, settings, or summary panels.
          </p>
        </div>
        <div class="mt-4 flex justify-end gap-2 border-t border-(--border-default) pt-3">
          <UButton color="neutral" size="xs" variant="outline">Cancel</UButton>
          <UButton size="xs">Confirm</UButton>
        </div>
      </div>

      <div
        class="flex flex-col items-center justify-center space-y-2 rounded-xl border border-dashed border-(--border-strong) bg-(--bg-elevated) p-5 text-center"
      >
        <UIcon class="size-8 text-(--fg-muted)" name="i-lucide-plus-circle" />
        <h3 class="text-sm font-semibold text-(--fg-primary)">Dashed Action Card</h3>
        <p class="text-xs text-(--fg-muted)">Great for empty slots or create-new-item triggers.</p>
      </div>
    </div>

    <!-- 2. Top Media & Kitchen Sink Cards (4-Column Grid) -->
    <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <!-- Image Top + CTA -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <img
          src="https://placehold.co/600x400/f5f5f5/black?text=Q"
          alt="Card preview"
          class="h-44 w-full object-cover"
        />
        <div class="space-y-3 p-5">
          <h3 class="text-sm font-semibold text-(--fg-primary)">Card title</h3>
          <p class="text-xs leading-relaxed text-(--fg-muted)">
            A clean media card layout designed to highlight visual previews alongside concise
            supporting copy.
          </p>
          <UButton color="primary" size="xs">Explore</UButton>
        </div>
      </div>

      <!-- Image Top + List Divider + Links -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <img
          src="https://placehold.co/600x400/f5f5f5/black?text=V"
          alt="Card preview"
          class="h-44 w-full object-cover"
        />
        <div class="space-y-2 p-5">
          <h3 class="text-sm font-semibold text-(--fg-primary)">Card title</h3>
          <p class="text-xs leading-relaxed text-(--fg-muted)">
            Combines visual media, itemized list rows, and inline navigation actions.
          </p>
        </div>
        <div class="border-y border-(--border-default) px-5 py-2.5 text-xs text-(--fg-primary)">
          Featured list item
        </div>
        <div class="flex items-center gap-4 px-5 py-3 text-xs">
          <a href="#" class="font-medium text-primary hover:underline" @click.prevent>Card link</a>
          <a href="#" class="font-medium text-primary hover:underline" @click.prevent
            >Another link</a
          >
        </div>
      </div>

      <!-- Image Top + Body + Button -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <img
          src="https://placehold.co/600x400/f5f5f5/black?text=Y"
          alt="Card preview"
          class="h-44 w-full object-cover"
        />
        <div class="space-y-3 p-5">
          <p class="text-xs leading-relaxed text-(--fg-muted)">
            Minimalist image-first card layout without a header title, placing focus directly on
            body text and a single action.
          </p>
          <UButton color="primary" size="xs">View details</UButton>
        </div>
      </div>

      <!-- Header Title + Subtitle + Middle Image + Links -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="p-5 pb-3">
          <h3 class="text-sm font-semibold text-(--fg-primary)">Card title</h3>
          <p class="text-xs text-(--fg-muted)">Support card subtitle</p>
        </div>
        <img
          src="https://placehold.co/600x400/f5f5f5/black?text=Z"
          alt="Card preview"
          class="h-40 w-full object-cover"
        />
        <div class="space-y-3 p-5">
          <p class="text-xs leading-relaxed text-(--fg-muted)">
            Places title and subtitle metadata above the focal image with quick links anchored
            below.
          </p>
          <div class="flex items-center gap-4 pt-1 text-xs">
            <a href="#" class="font-medium text-primary hover:underline" @click.prevent
              >Card link</a
            >
            <a href="#" class="font-medium text-primary hover:underline" @click.prevent
              >Another link</a
            >
          </div>
        </div>
      </div>
    </div>

    <!-- 3. Header and Footer Variations -->
    <section class="space-y-4">
      <h2 class="text-base font-semibold text-(--fg-primary)">Header and footer</h2>
      <div class="grid gap-6 md:grid-cols-3">
        <!-- Featured Header -->
        <div
          class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
        >
          <div
            class="border-b border-(--border-default) px-5 py-3 text-xs font-medium text-(--fg-muted)"
          >
            Featured
          </div>
          <div class="space-y-3 p-5">
            <h3 class="text-sm font-semibold text-(--fg-primary)">Special title treatment</h3>
            <p class="text-xs leading-relaxed text-(--fg-muted)">
              With supporting text below as a natural lead-in to additional content.
            </p>
            <UButton color="primary" size="xs">Go somewhere</UButton>
          </div>
        </div>

        <!-- Quote Card -->
        <div
          class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
        >
          <div
            class="border-b border-(--border-default) px-5 py-3 text-xs font-medium text-(--fg-muted)"
          >
            Quote
          </div>
          <div class="space-y-3 p-5">
            <p class="text-xs leading-relaxed text-(--fg-primary)">
              Good design is as little design as possible—less, but better, because it concentrates
              on the essential aspects.
            </p>
            <p class="text-xs italic text-(--fg-muted)">— Dieter Rams in Design Principles</p>
          </div>
        </div>

        <!-- Featured Header + Footer Timestamp -->
        <div
          class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
        >
          <div
            class="border-b border-(--border-default) px-5 py-3 text-xs font-medium text-(--fg-muted)"
          >
            Featured
          </div>
          <div class="space-y-3 p-5">
            <h3 class="text-sm font-semibold text-(--fg-primary)">Special title treatment</h3>
            <p class="text-xs leading-relaxed text-(--fg-muted)">
              With supporting text below as a natural lead-in to additional content.
            </p>
            <UButton color="primary" size="xs">Go somewhere</UButton>
          </div>
          <div class="border-t border-(--border-default) px-5 py-2.5 text-xs text-(--fg-muted)">
            2 days ago
          </div>
        </div>

        <!-- Basic Card -->
        <div
          class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
        >
          <div
            class="border-b border-(--border-default) px-5 py-3 text-sm font-semibold text-(--fg-primary)"
          >
            Basic Card
          </div>
          <div class="space-y-3 p-5 text-xs leading-relaxed text-(--fg-muted)">
            <p>
              Standard bordered container with a clean header bar and multi-paragraph body copy for
              general announcements.
            </p>
            <p>Ideal for grouping related settings, release notes, or documentation snippets.</p>
          </div>
        </div>

        <!-- Card Sub Title -->
        <div
          class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
        >
          <div class="border-b border-(--border-default) px-5 py-3">
            <h3 class="text-sm font-semibold text-(--fg-primary)">Card Sub Title</h3>
            <p class="mt-0.5 text-xs text-(--fg-muted)">
              Secondary header description providing immediate context.
            </p>
          </div>
          <div class="p-5 text-xs leading-relaxed text-(--fg-muted)">
            Body content sits neatly separated beneath the dual-line header block for clear visual
            hierarchy.
          </div>
        </div>

        <!-- Icon with Heading -->
        <div
          class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
        >
          <div
            class="flex items-center gap-2 border-b border-(--border-default) px-5 py-3 text-sm font-semibold text-(--fg-primary)"
          >
            <UIcon class="size-4 text-(--fg-muted)" name="i-lucide-smile" />
            <span>Icon with Heading</span>
          </div>
          <div class="p-5 text-xs leading-relaxed text-(--fg-muted)">
            Pairs a leading icon inside the header bar with descriptive summary content below.
          </div>
        </div>
      </div>
    </section>

    <!-- 4. Sizing (2-Column Equal Width) -->
    <section class="space-y-4">
      <h2 class="text-base font-semibold text-(--fg-primary)">Sizing</h2>
      <div class="grid gap-6 md:grid-cols-2">
        <div
          v-for="n in 2"
          :key="`sizing-${n}`"
          class="space-y-3 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 shadow-xs"
        >
          <h3 class="text-sm font-semibold text-(--fg-primary)">Special title treatment</h3>
          <p class="text-xs text-(--fg-muted)">
            Responsive half-width grid card that adapts cleanly across desktop and tablet viewports.
          </p>
          <UButton color="primary" size="xs">Go somewhere</UButton>
        </div>
      </div>
    </section>

    <!-- 5. Text Alignment (Left, Center, Right) -->
    <section class="space-y-4">
      <h2 class="text-base font-semibold text-(--fg-primary)">Text alignment</h2>
      <div class="grid gap-6 md:grid-cols-3">
        <!-- Left Aligned -->
        <div
          class="space-y-3 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 text-left shadow-xs"
        >
          <h3 class="text-sm font-semibold text-(--fg-primary)">Left aligned card</h3>
          <p class="text-xs leading-relaxed text-(--fg-muted)">
            Standard left-aligned typography paired with a full-width primary action button.
          </p>
          <UButton block color="primary" size="xs">Go somewhere</UButton>
        </div>

        <!-- Center Aligned -->
        <div
          class="space-y-3 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 text-center shadow-xs"
        >
          <h3 class="text-sm font-semibold text-(--fg-primary)">Center aligned card</h3>
          <p class="text-xs leading-relaxed text-(--fg-muted)">
            Centered headings and body text suited for callouts, empty states, or onboarding steps.
          </p>
          <UButton block color="primary" size="xs">Go somewhere</UButton>
        </div>

        <!-- Right Aligned -->
        <div
          class="space-y-3 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 text-right shadow-xs"
        >
          <h3 class="text-sm font-semibold text-(--fg-primary)">Right aligned card</h3>
          <p class="text-xs leading-relaxed text-(--fg-muted)">
            Right-aligned layout useful for RTL interfaces or asymmetric dashboard compositions.
          </p>
          <UButton block color="primary" size="xs">Go somewhere</UButton>
        </div>
      </div>
    </section>

    <!-- 6. Horizontal Cards (Media Left & Media Right) -->
    <section class="space-y-4">
      <h2 class="text-base font-semibold text-(--fg-primary)">Horizontal</h2>
      <div class="grid gap-6 lg:grid-cols-2">
        <!-- Media Left -->
        <div
          class="flex flex-col overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs sm:flex-row"
        >
          <img
            src="https://placehold.co/600x400/f5f5f5/black?text=J"
            alt="Horizontal card left media"
            class="h-44 w-full object-cover sm:h-auto sm:w-44 shrink-0"
          />
          <div class="flex flex-col justify-center space-y-2 p-5">
            <h3 class="text-sm font-semibold text-(--fg-primary)">Horizontal media left</h3>
            <p class="text-xs leading-relaxed text-(--fg-muted)">
              Side-by-side split layout with a fixed-width media thumbnail on the left and details
              on the right.
            </p>
            <p class="pt-1 text-[11px] text-(--fg-muted)">Last updated 3 mins ago</p>
          </div>
        </div>

        <!-- Media Right -->
        <div
          class="flex flex-col overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs sm:flex-row"
        >
          <div class="flex flex-1 flex-col justify-center space-y-2 p-5">
            <h3 class="text-sm font-semibold text-(--fg-primary)">Horizontal media right</h3>
            <p class="text-xs leading-relaxed text-(--fg-muted)">
              Reversed split layout placing editorial content first and trailing visual media on the
              right edge.
            </p>
            <p class="pt-1 text-[11px] text-(--fg-muted)">Last updated 3 mins ago</p>
          </div>
          <img
            src="https://placehold.co/600x400/f5f5f5/black?text=r"
            alt="Horizontal card right media"
            class="h-44 w-full object-cover sm:h-auto sm:w-44 shrink-0"
          />
        </div>
      </div>
    </section>

    <!-- 7. Card Styles (Solid & Outline Color Variants) -->
    <section class="space-y-4">
      <h2 class="text-base font-semibold text-(--fg-primary)">Card Styles</h2>

      <!-- Solid Color Cards -->
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="style in cardStyles"
          :key="`solid-${style.name}`"
          class="overflow-hidden rounded-xl border shadow-xs"
          :class="style.solidClass"
        >
          <div class="border-b px-5 py-3 text-sm font-semibold" :class="style.headerBorderClass">
            {{ style.name }} Card
          </div>
          <div class="p-5 text-xs leading-relaxed opacity-90">
            High-contrast solid surface variant for status highlights, active states, or categorized
            modules.
          </div>
        </div>
      </div>

      <!-- Outline Color Cards -->
      <div class="grid gap-6 pt-2 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="style in cardStyles"
          :key="`outline-${style.name}`"
          class="overflow-hidden rounded-xl border shadow-xs"
          :class="style.outlineClass"
        >
          <div class="border-b border-current/20 px-5 py-3 text-sm font-semibold">
            {{ style.name }} Outline Card
          </div>
          <div class="p-5 text-xs leading-relaxed opacity-90">
            Subtle bordered variant preserving a clean surface background with semantic accent
            framing.
          </div>
        </div>
      </div>
    </section>

    <!-- 8. Card Group & Grid Cards -->
    <section class="space-y-6">
      <!-- Connected Card Group (3-Column Equal Height) -->
      <div
        class="grid divide-y divide-(--border-default) overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs md:grid-cols-3 md:divide-x md:divide-y-0"
      >
        <div class="flex flex-col">
          <img
            src="https://placehold.co/600x400/f5f5f5/black?text=V"
            alt="Grouped card one"
            class="h-44 w-full object-cover"
          />
          <div class="flex-1 space-y-2 p-5">
            <h3 class="text-sm font-semibold text-(--fg-primary)">Grouped card one</h3>
            <p class="text-xs leading-relaxed text-(--fg-muted)">
              Connected multi-column card group sharing outer borders and aligned footer baselines.
            </p>
          </div>
          <div class="border-t border-(--border-default) px-5 py-2.5 text-[11px] text-(--fg-muted)">
            Last updated 3 mins ago
          </div>
        </div>

        <div class="flex flex-col">
          <img
            src="https://placehold.co/600x400/f5f5f5/black?text=I"
            alt="Grouped card two"
            class="h-44 w-full object-cover"
          />
          <div class="flex-1 space-y-2 p-5">
            <h3 class="text-sm font-semibold text-(--fg-primary)">Grouped card two</h3>
            <p class="text-xs leading-relaxed text-(--fg-muted)">
              Automatically matches column height across adjacent panels regardless of text length.
            </p>
          </div>
          <div class="border-t border-(--border-default) px-5 py-2.5 text-[11px] text-(--fg-muted)">
            Last updated 3 mins ago
          </div>
        </div>

        <div class="flex flex-col">
          <img
            src="https://placehold.co/600x400/f5f5f5/black?text=P"
            alt="Grouped card three"
            class="h-44 w-full object-cover"
          />
          <div class="flex-1 space-y-2 p-5">
            <h3 class="text-sm font-semibold text-(--fg-primary)">Grouped card three</h3>
            <p class="text-xs leading-relaxed text-(--fg-muted)">
              Ideal for pricing tiers, product comparisons, or side-by-side feature summaries.
            </p>
          </div>
          <div class="border-t border-(--border-default) px-5 py-2.5 text-[11px] text-(--fg-muted)">
            Last updated 3 mins ago
          </div>
        </div>
      </div>

      <!-- Grid Cards (2-Column Large Feature Cards) -->
      <div class="space-y-4">
        <h2 class="text-base font-semibold text-(--fg-primary)">Grid cards</h2>
        <div class="grid gap-6 md:grid-cols-2">
          <div
            class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
          >
            <img
              src="https://placehold.co/600x400/f5f5f5/black?text=E"
              alt="Feature grid card"
              class="h-64 w-full object-cover"
            />
            <div class="space-y-2 p-5">
              <h3 class="text-sm font-semibold text-(--fg-primary)">Feature grid card</h3>
              <p class="text-xs leading-relaxed text-(--fg-muted)">
                Wide-format showcase card with tall hero imagery for case studies, portfolios, or
                media galleries.
              </p>
            </div>
          </div>

          <div
            class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
          >
            <img
              src="https://placehold.co/600x400/f5f5f5/black?text=R"
              alt="Editorial grid card"
              class="h-64 w-full object-cover"
            />
            <div class="space-y-2 p-5">
              <h3 class="text-sm font-semibold text-(--fg-primary)">Editorial grid card</h3>
              <p class="text-xs leading-relaxed text-(--fg-muted)">
                Balances large photography with generous padding for featured articles or team
                highlights.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
