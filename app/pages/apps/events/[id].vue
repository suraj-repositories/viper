<script setup lang="ts">
import type { AttendeeStatus } from '~/composables/useEvents'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const route = useRoute()
const router = useRouter()
const { getEventById, toggleStar, setRsvp, cancelEvent, inviteAttendee, makeInitials } = useEvents()
const toast = useAppToast()

const event = computed(() => getEventById(String(route.params.id || 'q3-planning-workshop')))

const attendeeSearch = ref('')
const attendeeFilter = ref<'all' | AttendeeStatus>('all')
const inviteModalOpen = ref(false)
const inviteEmail = ref('')

const attendeeCounts = computed(() => {
  const list = event.value?.attendees ?? []
  return {
    all: list.length,
    accepted: list.filter((a) => a.status === 'accepted').length,
    pending: list.filter((a) => a.status === 'pending').length,
    declined: list.filter((a) => a.status === 'declined').length,
  }
})

const filteredAttendees = computed(() => {
  const list = event.value?.attendees ?? []
  const q = attendeeSearch.value.trim().toLowerCase()
  return list.filter((a) => {
    const matchesStatus = attendeeFilter.value === 'all' || a.status === attendeeFilter.value
    const matchesQuery = !q || a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q)
    return matchesStatus && matchesQuery
  })
})

function statusBadgeClass(status: AttendeeStatus): string {
  if (status === 'accepted') return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
  if (status === 'pending') return 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
  return 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
}

function handleShare() {
  if (import.meta.client && navigator.clipboard) {
    navigator.clipboard.writeText(window.location.href).catch(() => {})
  }
  toast.success({ title: 'Event link copied to clipboard' })
}

function handleAddToCalendar() {
  toast.success({ title: 'Added to your calendar' })
}

function handleCancelToggle() {
  if (!event.value) return
  cancelEvent(event.value.id)
  toast.info({
    title: event.value.status === 'Cancelled' ? 'Event cancelled' : 'Event restored',
  })
}

function submitInvite() {
  if (!event.value) return
  const ok = inviteAttendee(event.value.id, inviteEmail.value)
  if (!ok) {
    toast.error({ title: 'Enter a new valid email address' })
    return
  }
  toast.success({ title: `Invitation sent to ${inviteEmail.value.trim()}` })
  inviteEmail.value = ''
  inviteModalOpen.value = false
}
</script>

<template>
  <div v-if="event" class="w-full space-y-6">
    <AppPageHeader
      title="Event Detail"
      subtitle="Review event information, RSVP, and manage attendees."
    >
      <template #actions>
        <UButton
          to="/apps/events"
          variant="outline"
          color="neutral"
          size="sm"
          icon="i-lucide-chevron-left"
        >
          Back
        </UButton>
        <UButton
          variant="outline"
          color="neutral"
          size="sm"
          icon="i-lucide-star"
          @click="toggleStar(event.id)"
        >
          {{ event.starred ? 'Saved' : 'Save' }}
        </UButton>
        <UButton
          variant="outline"
          color="neutral"
          size="sm"
          icon="i-lucide-pencil"
          @click="router.push('/apps/events/create')"
        >
          Edit
        </UButton>
        <UButton
          variant="outline"
          color="neutral"
          size="sm"
          icon="i-lucide-share-2"
          @click="handleShare"
        >
          Share
        </UButton>
        <UButton
          :color="event.status === 'Cancelled' ? 'neutral' : 'error'"
          variant="solid"
          size="sm"
          :icon="event.status === 'Cancelled' ? 'i-lucide-rotate-ccw' : 'i-lucide-x'"
          @click="handleCancelToggle"
        >
          {{ event.status === 'Cancelled' ? 'Restore Event' : 'Cancel Event' }}
        </UButton>
      </template>
    </AppPageHeader>

    <!-- Hero Banner + Meta Strip -->
    <section
      class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
    >
      <div
        class="relative p-6 text-white sm:p-7"
        style="background: linear-gradient(135deg, #f97316 0%, #fb7185 55%, #ec4899 100%)"
      >
        <span
          class="absolute top-5 right-5 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs"
        >
          {{ event.status }}
        </span>

        <div class="max-w-3xl space-y-3">
          <div
            class="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase text-white/90"
          >
            <UIcon name="i-lucide-presentation" class="size-3.5" />
            <span>{{ event.type }}</span>
          </div>

          <h2 class="text-2xl font-bold tracking-tight sm:text-3xl">
            {{ event.title }}
          </h2>

          <p class="text-xs leading-relaxed text-white/90 sm:text-sm">
            {{ event.description }}
          </p>

          <div class="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors"
              :class="
                event.rsvp === 'going'
                  ? 'bg-white text-orange-600 shadow-xs'
                  : 'bg-white/20 text-white hover:bg-white/30'
              "
              @click="setRsvp(event.id, 'going')"
            >
              <UIcon v-if="event.rsvp === 'going'" name="i-lucide-check" class="size-3.5" />
              <span>RSVP Going</span>
            </button>

            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors"
              :class="
                event.rsvp === 'maybe'
                  ? 'bg-white text-orange-600 shadow-xs'
                  : 'bg-white/20 text-white hover:bg-white/30'
              "
              @click="setRsvp(event.id, 'maybe')"
            >
              <span>Maybe</span>
            </button>

            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-lg bg-white/20 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/30"
              @click="handleAddToCalendar"
            >
              <UIcon name="i-lucide-calendar-plus" class="size-3.5" />
              <span>Add to Calendar</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Metadata Strip -->
      <div
        class="grid divide-y divide-(--border-default) sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
      >
        <div class="p-4 sm:px-6">
          <p class="text-[10px] font-semibold tracking-wider text-(--fg-muted) uppercase">Date</p>
          <p class="mt-1 flex items-center gap-1.5 text-xs font-semibold text-(--fg-primary)">
            <UIcon name="i-lucide-calendar" class="size-3.5 text-(--fg-muted)" />
            <span>{{ event.dateLabel }}</span>
          </p>
        </div>

        <div class="p-4 sm:px-6">
          <p class="text-[10px] font-semibold tracking-wider text-(--fg-muted) uppercase">Time</p>
          <p class="mt-1 flex items-center gap-1.5 text-xs font-semibold text-(--fg-primary)">
            <UIcon name="i-lucide-clock" class="size-3.5 text-(--fg-muted)" />
            <span>{{ event.timeRange }}</span>
          </p>
        </div>

        <div class="p-4 sm:px-6">
          <p class="text-[10px] font-semibold tracking-wider text-(--fg-muted) uppercase">
            Location
          </p>
          <p class="mt-1 flex items-center gap-1.5 text-xs font-semibold text-(--fg-primary)">
            <UIcon name="i-lucide-map-pin" class="size-3.5 text-(--fg-muted)" />
            <span class="truncate">{{ event.location }}</span>
          </p>
        </div>

        <div class="p-4 sm:px-6">
          <p class="text-[10px] font-semibold tracking-wider text-(--fg-muted) uppercase">
            Attendees
          </p>
          <p class="mt-1 flex items-center gap-1.5 text-xs font-semibold text-(--fg-primary)">
            <UIcon name="i-lucide-users" class="size-3.5 text-(--fg-muted)" />
            <span>{{ attendeeCounts.accepted }} going</span>
          </p>
        </div>
      </div>
    </section>

    <!-- Main 2-Column Content -->
    <div class="grid gap-6 lg:grid-cols-12">
      <!-- Left: Agenda + Meeting Details -->
      <div class="space-y-6 lg:col-span-8">
        <section
          class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
        >
          <h3 class="text-sm font-semibold text-(--fg-primary)">Agenda</h3>
          <div v-if="event.agenda.length > 0" class="relative space-y-5">
            <div
              class="pointer-events-none absolute top-2 bottom-2 left-[7px] w-px bg-(--border-default)"
              aria-hidden="true"
            />
            <div v-for="(item, idx) in event.agenda" :key="item.title" class="relative pl-6">
              <span
                class="absolute top-1 left-0 flex size-3.5 items-center justify-center rounded-full border-2 border-(--bg-surface)"
                :style="{ backgroundColor: idx === 0 ? '#6366f1' : '#d4d4d8' }"
              />
              <div class="space-y-0.5">
                <p class="text-xs font-semibold text-(--fg-primary)">
                  <span class="mr-2 font-mono text-[11px] font-medium text-(--fg-muted)">
                    {{ item.time }}
                  </span>
                  {{ item.title }}
                </p>
                <p class="text-xs text-(--fg-muted)">{{ item.description }}</p>
              </div>
            </div>
          </div>
          <p v-else class="text-xs text-(--fg-muted)">No agenda items have been added yet.</p>
        </section>

        <section
          class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4"
        >
          <h3 class="text-sm font-semibold text-(--fg-primary)">Meeting Details</h3>
          <div class="space-y-3.5 text-xs">
            <div class="flex items-start gap-3">
              <UIcon name="i-lucide-mail" class="mt-0.5 size-4 shrink-0 text-(--fg-muted)" />
              <div>
                <p class="font-semibold text-(--fg-primary)">Organizer</p>
                <p class="text-(--fg-muted)">{{ event.organizer }}</p>
              </div>
            </div>

            <div class="flex items-start gap-3">
              <UIcon name="i-lucide-link-2" class="mt-0.5 size-4 shrink-0 text-(--fg-muted)" />
              <div>
                <p class="font-semibold text-(--fg-primary)">Virtual link</p>
                <p class="text-(--fg-muted)">
                  {{
                    event.virtualLink ||
                    'For hybrid attendees — link will be shared 1 hour before the event.'
                  }}
                </p>
              </div>
            </div>

            <div class="flex items-start gap-3">
              <UIcon name="i-lucide-sticky-note" class="mt-0.5 size-4 shrink-0 text-(--fg-muted)" />
              <div>
                <p class="font-semibold text-(--fg-primary)">Notes</p>
                <p class="text-(--fg-muted)">
                  {{ event.notes || 'No additional notes for this event.' }}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Right: Attendees Panel -->
      <aside
        class="flex flex-col justify-between rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4 lg:col-span-4"
      >
        <div class="space-y-3.5">
          <div>
            <h3 class="text-sm font-semibold text-(--fg-primary)">Attendees</h3>
            <p class="text-xs text-(--fg-muted)">{{ attendeeCounts.all }} total</p>
          </div>

          <UInput
            v-model="attendeeSearch"
            icon="i-lucide-search"
            placeholder="Search attendees..."
            size="sm"
            class="w-full"
          />

          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="tab in [
                { key: 'all', label: 'All', count: attendeeCounts.all },
                { key: 'accepted', label: 'Accepted', count: attendeeCounts.accepted },
                { key: 'pending', label: 'Pending', count: attendeeCounts.pending },
                { key: 'declined', label: 'Declined', count: attendeeCounts.declined },
              ] as const"
              :key="tab.key"
              type="button"
              class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors"
              :class="
                attendeeFilter === tab.key
                  ? 'text-white'
                  : 'text-(--fg-muted) hover:bg-(--bg-subtle) hover:text-(--fg-primary)'
              "
              :style="attendeeFilter === tab.key ? { backgroundColor: '#4f46e5' } : undefined"
              @click="attendeeFilter = tab.key"
            >
              <span>{{ tab.label }}</span>
              <span class="opacity-80">{{ tab.count }}</span>
            </button>
          </div>

          <div class="divide-y divide-(--border-default)">
            <div
              v-for="att in filteredAttendees"
              :key="att.id"
              class="flex items-center justify-between gap-2 py-2.5"
            >
              <div class="flex min-w-0 items-center gap-2.5">
                <span
                  class="flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white"
                  :style="{ backgroundColor: att.avatarColor }"
                >
                  {{ makeInitials(att.name) }}
                </span>
                <div class="min-w-0">
                  <p class="truncate text-xs font-semibold text-(--fg-primary)">
                    {{ att.name }}
                  </p>
                  <p class="truncate text-[11px] text-(--fg-muted)">{{ att.email }}</p>
                </div>
              </div>
              <span
                class="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium capitalize"
                :class="statusBadgeClass(att.status)"
              >
                {{ att.status }}
              </span>
            </div>
          </div>
        </div>

        <div class="space-y-3 border-t border-(--border-default) pt-3">
          <p class="text-[11px] text-(--fg-muted)">
            {{ attendeeCounts.accepted }} accepted · {{ attendeeCounts.pending }} pending ·
            {{ attendeeCounts.declined }} declined
          </p>
          <UButton
            block
            variant="outline"
            color="neutral"
            size="sm"
            icon="i-lucide-user-plus"
            @click="inviteModalOpen = true"
          >
            Invite More
          </UButton>
        </div>
      </aside>
    </div>

    <!-- Invite Modal -->
    <AppModal v-model:open="inviteModalOpen" title="Invite Attendee">
      <form class="space-y-4" @submit.prevent="submitInvite">
        <div class="space-y-1.5">
          <label for="invite-email-modal" class="block text-xs font-medium text-(--fg-primary)">
            Email address
          </label>
          <UInput
            id="invite-email-modal"
            v-model="inviteEmail"
            type="email"
            placeholder="colleague@company.com"
            class="w-full"
          />
        </div>
        <div class="flex justify-end gap-2">
          <UButton type="button" variant="outline" color="neutral" @click="inviteModalOpen = false">
            Cancel
          </UButton>
          <UButton type="submit" color="primary">Send Invite</UButton>
        </div>
      </form>
    </AppModal>
  </div>
</template>
