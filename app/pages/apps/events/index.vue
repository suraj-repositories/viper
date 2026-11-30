<script setup lang="ts">
import type { EventType } from '~/composables/useEvents'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const { events, toggleStar, setRsvp, makeInitials } = useEvents()
const toast = useAppToast()

const selectedType = ref<'All' | EventType>('All')
const searchQuery = ref('')
const viewMode = ref<'grid' | 'list'>('grid')

const totalInvited = computed(() => events.value.reduce((sum, ev) => sum + ev.attendees.length, 0))

const goingCount = computed(() => events.value.filter((ev) => ev.rsvp === 'going').length)

const typeCounts = computed(() => ({
  All: events.value.length,
  Meeting: events.value.filter((e) => e.type === 'Meeting').length,
  Social: events.value.filter((e) => e.type === 'Social').length,
  Workshop: events.value.filter((e) => e.type === 'Workshop').length,
}))

const filteredEvents = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return events.value.filter((ev) => {
    const matchesType = selectedType.value === 'All' || ev.type === selectedType.value
    const matchesQuery =
      !q ||
      ev.title.toLowerCase().includes(q) ||
      ev.description.toLowerCase().includes(q) ||
      ev.location.toLowerCase().includes(q)
    return matchesType && matchesQuery
  })
})

function dateBadgeStyle(type: EventType): Record<string, string> {
  if (type === 'Social') return { backgroundColor: '#ec4899', color: '#ffffff' }
  if (type === 'Meeting') return { backgroundColor: '#2563eb', color: '#ffffff' }
  return { backgroundColor: '#f59e0b', color: '#ffffff' }
}

function typeBadgeStyle(type: EventType): Record<string, string> {
  if (type === 'Social') {
    return { backgroundColor: 'rgba(16, 185, 129, 0.12)', color: '#059669' }
  }
  if (type === 'Meeting') {
    return { backgroundColor: 'rgba(37, 99, 235, 0.12)', color: '#2563eb' }
  }
  return { backgroundColor: 'rgba(245, 158, 11, 0.14)', color: '#d97706' }
}

function handleRsvp(id: string) {
  const ev = events.value.find((e) => e.id === id)
  if (!ev) return
  const wasGoing = ev.rsvp === 'going'
  setRsvp(id, 'going')
  toast.success({
    title: wasGoing ? 'Registration removed' : `Registered for ${ev.title}`,
  })
}
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader title="Events" subtitle="Discover, register, and manage upcoming events.">
      <template #primary>
        <NuxtLink
          to="/apps/events/create"
          class="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-opacity hover:opacity-90"
          style="background-color: #5b5ce6"
        >
          <UIcon name="i-lucide-plus" class="size-4" />
          <span>Create Event</span>
        </NuxtLink>
      </template>
    </AppPageHeader>

    <!-- Summary KPI Cards -->
    <div class="grid gap-4 md:grid-cols-3">
      <div
        class="relative overflow-hidden rounded-xl p-5 text-white shadow-xs"
        style="background: linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)"
      >
        <div class="flex items-start justify-between">
          <div class="space-y-2">
            <p class="text-xs font-medium text-white/85">Upcoming events</p>
            <p class="text-3xl font-bold tracking-tight">{{ events.length }}</p>
          </div>
          <div class="flex size-9 items-center justify-center rounded-lg bg-white/15">
            <UIcon name="i-lucide-calendar" class="size-4.5 text-white" />
          </div>
        </div>
      </div>

      <div
        class="relative overflow-hidden rounded-xl p-5 text-white shadow-xs"
        style="background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)"
      >
        <div class="flex items-start justify-between">
          <div class="space-y-2">
            <p class="text-xs font-medium text-white/85">Total invited</p>
            <p class="text-3xl font-bold tracking-tight">{{ totalInvited }}</p>
          </div>
          <div class="flex size-9 items-center justify-center rounded-lg bg-white/15">
            <UIcon name="i-lucide-users" class="size-4.5 text-white" />
          </div>
        </div>
      </div>

      <div
        class="relative overflow-hidden rounded-xl p-5 text-white shadow-xs"
        style="background: linear-gradient(135deg, #059669 0%, #10b981 100%)"
      >
        <div class="flex items-start justify-between">
          <div class="space-y-2">
            <p class="text-xs font-medium text-white/85">You're going</p>
            <p class="text-3xl font-bold tracking-tight">{{ goingCount }}</p>
          </div>
          <div class="flex size-9 items-center justify-center rounded-lg bg-white/15">
            <UIcon name="i-lucide-check-circle-2" class="size-4.5 text-white" />
          </div>
        </div>
      </div>
    </div>

    <!-- Filter & Search Bar -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="tab in ['All', 'Meeting', 'Social', 'Workshop'] as const"
          :key="tab"
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
          :class="
            selectedType === tab
              ? 'text-white shadow-xs'
              : 'border border-(--border-default) bg-(--bg-surface) text-(--fg-secondary) hover:bg-(--bg-subtle)'
          "
          :style="selectedType === tab ? { backgroundColor: '#4f46e5' } : undefined"
          @click="selectedType = tab"
        >
          <span>{{ tab }}</span>
          <span
            class="rounded-full px-1.5 py-0.2 text-[10px] font-semibold"
            :class="
              selectedType === tab ? 'bg-white/20 text-white' : 'bg-(--bg-subtle) text-(--fg-muted)'
            "
          >
            {{ typeCounts[tab] }}
          </span>
        </button>
      </div>

      <div class="flex items-center gap-2">
        <UInput
          v-model="searchQuery"
          icon="i-lucide-search"
          placeholder="Search events..."
          size="sm"
          class="w-full sm:w-56"
        />
        <div
          class="inline-flex rounded-lg border border-(--border-default) bg-(--bg-surface) p-0.5"
        >
          <button
            type="button"
            class="flex size-7 items-center justify-center rounded-md transition-colors"
            :class="
              viewMode === 'grid'
                ? 'bg-(--bg-subtle) text-(--fg-primary)'
                : 'text-(--fg-muted) hover:text-(--fg-primary)'
            "
            aria-label="Grid view"
            @click="viewMode = 'grid'"
          >
            <UIcon name="i-lucide-layout-grid" class="size-3.5" />
          </button>
          <button
            type="button"
            class="flex size-7 items-center justify-center rounded-md transition-colors"
            :class="
              viewMode === 'list'
                ? 'bg-(--bg-subtle) text-(--fg-primary)'
                : 'text-(--fg-muted) hover:text-(--fg-primary)'
            "
            aria-label="List view"
            @click="viewMode = 'list'"
          >
            <UIcon name="i-lucide-list" class="size-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- Events Grid / List -->
    <div
      v-if="filteredEvents.length > 0"
      :class="
        viewMode === 'grid' ? 'grid gap-4 md:grid-cols-2 xl:grid-cols-3' : 'flex flex-col gap-3'
      "
    >
      <article
        v-for="ev in filteredEvents"
        :key="ev.id"
        class="flex flex-col justify-between rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 transition-shadow hover:shadow-sm"
      >
        <div class="space-y-3.5">
          <!-- Card Header -->
          <div class="flex items-start justify-between gap-3">
            <div class="flex min-w-0 items-start gap-3">
              <div
                class="flex size-11 shrink-0 flex-col items-center justify-center rounded-xl font-bold"
                :style="dateBadgeStyle(ev.type)"
              >
                <span class="text-sm leading-none">{{ ev.dayNumber }}</span>
                <span class="mt-0.5 text-[9px] tracking-wider uppercase opacity-90">
                  {{ ev.monthShort }}
                </span>
              </div>

              <div class="min-w-0 space-y-1">
                <NuxtLink
                  :to="`/apps/events/${ev.id}`"
                  class="block truncate text-sm font-semibold text-(--fg-primary) hover:text-indigo-600"
                >
                  {{ ev.title }}
                </NuxtLink>
                <div class="flex flex-wrap items-center gap-2 text-[11px]">
                  <span
                    class="rounded-full px-2 py-0.5 font-medium"
                    :style="typeBadgeStyle(ev.type)"
                  >
                    {{ ev.type }}
                  </span>
                  <span class="inline-flex items-center gap-1 text-(--fg-muted)">
                    <UIcon name="i-lucide-clock" class="size-3" />
                    {{ ev.timeRange }}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              class="shrink-0 rounded-md p-1 text-(--fg-muted) transition-colors hover:bg-(--bg-subtle) hover:text-amber-500"
              :aria-label="ev.starred ? 'Unstar event' : 'Star event'"
              @click="toggleStar(ev.id)"
            >
              <UIcon
                :name="ev.starred ? 'i-lucide-star' : 'i-lucide-star'"
                class="size-4"
                :class="ev.starred ? 'fill-amber-400 text-amber-400' : ''"
              />
            </button>
          </div>

          <!-- Description -->
          <p class="line-clamp-2 text-xs leading-relaxed text-(--fg-muted)">
            {{ ev.description }}
          </p>

          <!-- Location -->
          <div class="flex items-center gap-1.5 text-xs text-(--fg-muted)">
            <UIcon
              :name="ev.isVirtual ? 'i-lucide-video' : 'i-lucide-map-pin'"
              class="size-3.5 shrink-0"
            />
            <span class="truncate">{{ ev.location }}</span>
          </div>
        </div>

        <!-- Card Footer -->
        <div
          class="mt-4 flex items-center justify-between border-t border-(--border-default) pt-3.5"
        >
          <div class="flex items-center gap-2">
            <div class="flex -space-x-2">
              <span
                v-for="att in ev.attendees.slice(0, 3)"
                :key="att.id"
                class="flex size-7 items-center justify-center rounded-full border-2 border-(--bg-surface) text-[10px] font-semibold text-white"
                :style="{ backgroundColor: att.avatarColor }"
                :title="att.name"
              >
                {{ makeInitials(att.name) }}
              </span>
            </div>
            <span v-if="ev.attendees.length > 3" class="text-[11px] font-medium text-(--fg-muted)">
              +{{ ev.attendees.length - 3 }}
            </span>
            <span class="text-xs text-(--fg-muted)">
              {{ ev.attendees.filter((a) => a.status === 'accepted').length }} going
            </span>
          </div>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
            :class="
              ev.rsvp === 'going'
                ? 'text-white shadow-xs'
                : 'border border-(--border-default) bg-(--bg-surface) text-(--fg-primary) hover:bg-(--bg-subtle)'
            "
            :style="ev.rsvp === 'going' ? { backgroundColor: '#10b981' } : undefined"
            @click="handleRsvp(ev.id)"
          >
            <UIcon
              :name="ev.rsvp === 'going' ? 'i-lucide-check' : 'i-lucide-user-plus'"
              class="size-3.5"
            />
            <span>{{ ev.rsvp === 'going' ? 'Going' : 'Register' }}</span>
          </button>
        </div>
      </article>
    </div>

    <AppEmptyState
      v-else
      icon="i-lucide-calendar-x"
      title="No events match your filter"
      description="Try clearing your search or switching event type."
    />
  </div>
</template>
