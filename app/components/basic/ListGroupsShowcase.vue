<script setup lang="ts">
// List Group state
const activeListItem = ref('security')
const listGroupItems = [
  { id: 'overview', label: 'Workspace Overview', badge: 'New', disabled: false },
  { id: 'security', label: 'Security & Two-Factor Auth', badge: 'Active', disabled: false },
  { id: 'billing', label: 'Billing & Invoices', badge: '$49/mo', disabled: false },
  { id: 'legacy', label: 'Legacy API Keys (Deprecated)', badge: 'Disabled', disabled: true },
]

const selectedListChecks = ref<number[]>([])

const selectedListRadio = ref<number>(0)
</script>

<template>
  <div class="space-y-6">
    <!-- Header & Breadcrumbs -->
    <div class="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <h1 class="text-lg font-semibold text-(--fg-primary)">List Group</h1>
      <nav class="flex items-center gap-1.5 text-xs text-(--fg-muted)">
        <span>Components</span>
        <span>/</span>
        <span class="font-medium text-(--fg-primary)">List Group</span>
      </nav>
    </div>

    <!-- 3-Column Showcase Grid -->
    <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      <!-- Basic List -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Basic List</h2>
        <ul
          class="divide-y divide-(--border-default) overflow-hidden rounded-lg border border-(--border-default)"
        >
          <li
            v-for="item in listGroupItems"
            :key="`basic-${item.id}`"
            class="px-4 py-2.5 text-xs text-(--fg-primary)"
          >
            {{ item.label }}
          </li>
        </ul>
      </section>

      <!-- Active Items -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Active Items</h2>
        <ul
          class="divide-y divide-(--border-default) overflow-hidden rounded-lg border border-(--border-default)"
        >
          <li
            v-for="(item, idx) in listGroupItems"
            :key="`active-${item.id}`"
            class="px-4 py-2.5 text-xs transition-colors"
            :class="idx === 0 ? 'bg-primary font-medium text-white' : 'text-(--fg-primary)'"
          >
            {{ item.label }}
          </li>
        </ul>
      </section>

      <!-- Disabled Items -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Disabled Items</h2>
        <ul
          class="divide-y divide-(--border-default) overflow-hidden rounded-lg border border-(--border-default)"
        >
          <li
            v-for="(item, idx) in listGroupItems"
            :key="`disabled-${item.id}`"
            class="px-4 py-2.5 text-xs"
            :class="
              idx === 0
                ? 'cursor-not-allowed bg-(--bg-subtle)/50 text-(--fg-muted)'
                : 'text-(--fg-primary)'
            "
          >
            {{ item.label }}
          </li>
        </ul>
      </section>

      <!-- Links and Buttons (Interactive) -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Links and Buttons</h2>
        <ul
          class="divide-y divide-(--border-default) overflow-hidden rounded-lg border border-(--border-default)"
        >
          <li v-for="item in listGroupItems" :key="`btn-${item.id}`">
            <button
              type="button"
              :disabled="item.disabled"
              class="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs transition-colors"
              :class="[
                item.disabled
                  ? 'cursor-not-allowed bg-(--bg-elevated) text-(--fg-muted) opacity-60'
                  : activeListItem === item.id
                    ? 'bg-primary font-medium text-white'
                    : 'text-(--fg-primary) hover:bg-(--bg-subtle)/60',
              ]"
              @click="activeListItem = item.id"
            >
              <span>{{ item.label }}</span>
            </button>
          </li>
        </ul>
      </section>

      <!-- Flush -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Flush</h2>
        <ul class="divide-y divide-(--border-default)">
          <li
            v-for="item in listGroupItems"
            :key="`flush-${item.id}`"
            class="py-2.5 text-xs text-(--fg-primary)"
          >
            {{ item.label }}
          </li>
        </ul>
      </section>

      <!-- Numbered With Custom -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Numbered With Custom</h2>
        <ol
          class="divide-y divide-(--border-default) overflow-hidden rounded-lg border border-(--border-default)"
        >
          <li
            v-for="(item, idx) in listGroupItems.slice(0, 3)"
            :key="`num-${item.id}`"
            class="flex items-start justify-between gap-3 px-4 py-2.5"
          >
            <div class="text-xs leading-relaxed">
              <p class="font-semibold text-(--fg-primary)">{{ idx + 1 }}. Subheading</p>
              <p class="text-(--fg-muted)">{{ item.label }}</p>
            </div>
            <UBadge color="primary" variant="solid" size="xs" class="rounded-full">
              {{ item.badge }}
            </UBadge>
          </li>
        </ol>
      </section>

      <!-- Horizontal -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Horizontal</h2>
        <div class="space-y-3">
          <div
            v-for="(row, rowIdx) in [
              ['Google', 'Whatsapp', 'Facebook'],
              ['Apple', 'PayPal', 'Intercom'],
              ['Google', 'Whatsapp', 'Facebook'],
            ]"
            :key="`horiz-${rowIdx}`"
            class="inline-flex divide-x divide-(--border-default) overflow-hidden rounded-lg border border-(--border-default)"
          >
            <button
              v-for="brand in row"
              :key="`${rowIdx}-${brand}`"
              type="button"
              class="px-3.5 py-2 text-xs text-(--fg-primary) transition-colors hover:bg-(--bg-subtle)/60"
            >
              {{ brand }}
            </button>
          </div>
        </div>
      </section>

      <!-- With Badges -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">With Badges</h2>
        <ul
          class="divide-y divide-(--border-default) overflow-hidden rounded-lg border border-(--border-default)"
        >
          <li
            v-for="badgeItem in [
              { label: 'A list item', count: 14 },
              { label: 'A second list item', count: 2 },
              { label: 'A third list item', count: 1 },
            ]"
            :key="badgeItem.label"
            class="flex items-center justify-between px-4 py-2.5 text-xs text-(--fg-primary)"
          >
            <span>{{ badgeItem.label }}</span>
            <UBadge color="primary" variant="solid" size="xs" class="rounded-full">
              {{ badgeItem.count }}
            </UBadge>
          </li>
        </ul>
      </section>

      <!-- Checkboxes And Radios -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Checkboxes And Radios</h2>
        <ul
          class="divide-y divide-(--border-default) overflow-hidden rounded-lg border border-(--border-default)"
        >
          <li v-for="(cb, idx) in ['First checkbox', 'Second checkbox']" :key="cb">
            <label
              class="flex cursor-pointer items-center gap-2.5 px-4 py-2.5 text-xs text-(--fg-primary)"
            >
              <input
                v-model="selectedListChecks"
                type="checkbox"
                :value="idx"
                class="h-3.5 w-3.5 rounded border-(--border-default) text-primary focus:ring-primary"
              />
              <span>{{ cb }}</span>
            </label>
          </li>
          <li v-for="(rd, idx) in ['First radio', 'Second radio']" :key="rd">
            <label
              class="flex cursor-pointer items-center gap-2.5 px-4 py-2.5 text-xs text-(--fg-primary)"
            >
              <input
                v-model="selectedListRadio"
                type="radio"
                name="list-group-radio"
                :value="idx"
                class="h-3.5 w-3.5 border-(--border-default) text-primary focus:ring-primary"
              />
              <span>{{ rd }}</span>
            </label>
          </li>
        </ul>
      </section>

      <!-- Custom Content -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Custom content</h2>
        <div
          class="divide-y divide-(--border-default) overflow-hidden rounded-lg border border-(--border-default)"
        >
          <div
            v-for="(card, idx) in [
              {
                title: 'List group item heading',
                time: '3 days ago',
                body: 'Donec id elit non mi porta gravida at eget metus. Maecenas sed diam eget risus varius blandit.',
                footer: 'And some small print.',
                active: true,
              },
              {
                title: 'List group item heading',
                time: '3 days ago',
                body: 'Nulla quis sem at nibh elementum imperdiet. Duis sagittis ipsum. Praesent mauris. Fusce nec.',
                footer: 'And some muted small print.',
                active: false,
              },
              {
                title: 'List group item heading',
                time: '3 days ago',
                body: 'Cras ultricies mi eu turpis hendrerit fringilla. Vestibulum ante ipsum primis in faucibus orci luctus et.',
                footer: 'And some muted small print.',
                active: false,
              },
            ]"
            :key="idx"
            class="space-y-1.5 px-4 py-3 text-xs"
            :class="card.active ? 'bg-primary text-white' : 'text-(--fg-primary)'"
          >
            <div class="flex items-baseline justify-between gap-2">
              <h3
                class="text-sm font-semibold"
                :class="card.active ? 'text-white' : 'text-(--fg-primary)'"
              >
                {{ card.title }}
              </h3>
              <span
                class="text-[11px]"
                :class="card.active ? 'text-white/80' : 'text-(--fg-muted)'"
              >
                {{ card.time }}
              </span>
            </div>
            <p
              class="leading-relaxed"
              :class="card.active ? 'text-white/90' : 'text-(--fg-secondary)'"
            >
              {{ card.body }}
            </p>
            <p class="text-[11px]" :class="card.active ? 'text-white/75' : 'text-(--fg-muted)'">
              {{ card.footer }}
            </p>
          </div>
        </div>
      </section>

      <!-- Contextual Variants -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Contextual Variants</h2>
        <ul
          class="divide-y divide-(--border-default) overflow-hidden rounded-lg border border-(--border-default)"
        >
          <li
            v-for="variant in [
              {
                label: 'A simple default list group item',
                cls: 'bg-(--bg-surface) text-(--fg-primary)',
              },
              { label: 'A simple primary list group item', cls: 'bg-primary/15 text-primary' },
              {
                label: 'A simple secondary list group item',
                cls: 'bg-purple-500/15 text-purple-700 dark:text-purple-300',
              },
              {
                label: 'A simple success list group item',
                cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
              },
              {
                label: 'A simple danger list group item',
                cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
              },
              {
                label: 'A simple warning list group item',
                cls: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
              },
              {
                label: 'A simple info list group item',
                cls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
              },
              {
                label: 'A simple light list group item',
                cls: 'bg-(--bg-subtle)/70 text-(--fg-secondary)',
              },
              {
                label: 'A simple dark list group item',
                cls: 'bg-slate-800/20 text-slate-900 dark:bg-slate-200/20 dark:text-slate-100',
              },
            ]"
            :key="variant.label"
            class="px-4 py-2 text-xs font-medium"
            :class="variant.cls"
          >
            {{ variant.label }}
          </li>
        </ul>
      </section>

      <!-- Contextual Links And Buttons -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Contextual Links And Buttons</h2>
        <ul
          class="divide-y divide-(--border-default) overflow-hidden rounded-lg border border-(--border-default)"
        >
          <li
            v-for="variant in [
              {
                label: 'A simple default list group item',
                cls: 'bg-(--bg-surface) text-(--fg-primary) hover:bg-(--bg-subtle)/60',
              },
              {
                label: 'A simple primary list group item',
                cls: 'bg-primary/15 text-primary hover:bg-primary/25',
              },
              {
                label: 'A simple secondary list group item',
                cls: 'bg-purple-500/15 text-purple-700 hover:bg-purple-500/25 dark:text-purple-300',
              },
              {
                label: 'A simple success list group item',
                cls: 'bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300',
              },
              {
                label: 'A simple danger list group item',
                cls: 'bg-rose-500/15 text-rose-700 hover:bg-rose-500/25 dark:text-rose-300',
              },
              {
                label: 'A simple warning list group item',
                cls: 'bg-amber-500/15 text-amber-800 hover:bg-amber-500/25 dark:text-amber-300',
              },
              {
                label: 'A simple info list group item',
                cls: 'bg-sky-500/15 text-sky-700 hover:bg-sky-500/25 dark:text-sky-300',
              },
              {
                label: 'A simple light list group item',
                cls: 'bg-(--bg-subtle)/70 text-(--fg-secondary) hover:bg-(--bg-subtle)',
              },
              {
                label: 'A simple dark list group item',
                cls: 'bg-slate-800/20 text-slate-900 hover:bg-slate-800/30 dark:bg-slate-200/20 dark:text-slate-100',
              },
            ]"
            :key="`btn-${variant.label}`"
          >
            <button
              type="button"
              class="flex w-full items-center justify-between px-4 py-2 text-left text-xs font-medium transition-colors"
              :class="variant.cls"
            >
              <span>{{ variant.label }}</span>
            </button>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
