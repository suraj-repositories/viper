<script setup lang="ts">
import type { EventType } from '~/composables/useEvents'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const router = useRouter()
const { createEvent } = useEvents()
const toast = useAppToast()

const form = reactive({
  title: '',
  type: 'Meeting' as EventType,
  startDate: '',
  endDate: '',
  startTime: '',
  endTime: '',
  location: '',
  isVirtual: false,
  maxAttendees: '',
  description: '',
})

const guestInput = ref('')
const guests = ref<string[]>([])

const eventTypes: Array<{
  value: EventType
  label: string
  subtitle: string
  icon: string
  gradient: string
}> = [
  {
    value: 'Meeting',
    label: 'Meeting',
    subtitle: 'Sprints, reviews, syncs',
    icon: 'i-lucide-calendar-clock',
    gradient: 'linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)',
  },
  {
    value: 'Social',
    label: 'Social',
    subtitle: 'Parties, team building',
    icon: 'i-lucide-party-popper',
    gradient: 'linear-gradient(135deg, #f43f8e 0%, #ff1e56 100%)',
  },
  {
    value: 'Workshop',
    label: 'Workshop',
    subtitle: 'Training, deep-dives',
    icon: 'i-lucide-presentation',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
  },
]

const selectedEventGradient = computed(
  () => eventTypes.find((opt) => opt.value === form.type)?.gradient ?? eventTypes[0].gradient,
)

const formattedSummaryDate = computed(() => {
  if (!form.startDate) return '—'
  const d = new Date(`${form.startDate}T00:00:00`)
  if (Number.isNaN(d.getTime())) return form.startDate
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
})

function addGuestsFromInput() {
  const raw = guestInput.value
  if (!raw.trim()) return
  const parts = raw
    .split(',')
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean)
  for (const email of parts) {
    if (!guests.value.includes(email)) {
      guests.value.push(email)
    }
  }
  guestInput.value = ''
}

function handleGuestKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault()
    addGuestsFromInput()
  }
}

function removeGuest(email: string) {
  guests.value = guests.value.filter((g) => g !== email)
}

function clearForm() {
  form.title = ''
  form.type = 'Meeting'
  form.startDate = ''
  form.endDate = ''
  form.startTime = ''
  form.endTime = ''
  form.location = ''
  form.isVirtual = false
  form.maxAttendees = ''
  form.description = ''
  guestInput.value = ''
  guests.value = []
}

function submitEvent() {
  if (!form.title.trim()) {
    toast.error({ title: 'Please enter an event name' })
    return
  }
  if (guestInput.value.trim()) {
    addGuestsFromInput()
  }
  const created = createEvent({
    title: form.title,
    type: form.type,
    startDate: form.startDate || '2026-09-15',
    endDate: form.endDate || form.startDate || '2026-09-15',
    startTime: form.startTime || '10:00',
    endTime: form.endTime || '11:00',
    location: form.location,
    isVirtual: form.isVirtual,
    maxAttendees: form.maxAttendees ? Number(form.maxAttendees) : null,
    description: form.description,
    guests: guests.value,
  })
  toast.success({ title: `Event "${created.title}" created` })
  router.push(`/apps/events/${created.id}`)
}
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader title="Create Event" subtitle="Schedule a new event and invite your team." />

    <form
      class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-6"
      @submit.prevent="submitEvent"
    >
      <div class="grid gap-6 lg:grid-cols-12">
        <!-- Main Form Fields -->
        <div class="space-y-5 lg:col-span-9">
          <!-- Event name -->
          <div class="space-y-1.5">
            <label for="event-name" class="block text-xs font-medium text-(--fg-primary)">
              Event name
            </label>
            <UInput
              id="event-name"
              v-model="form.title"
              placeholder="Enter event name"
              class="w-full"
            />
          </div>

          <!-- Event type -->
          <div class="space-y-2">
            <span class="block text-xs font-medium text-(--fg-primary)">Event type</span>
            <div class="grid gap-3 sm:grid-cols-3">
              <button
                v-for="opt in eventTypes"
                :key="opt.value"
                type="button"
                class="flex items-center gap-3 rounded-xl p-3.5 text-left transition-colors duration-150"
                :class="
                  form.type === opt.value
                    ? 'bg-origin-border text-white shadow-sm ring-1 ring-transparent'
                    : 'border border-(--border-default) bg-(--bg-surface) text-(--fg-primary) hover:bg-(--bg-subtle)/50'
                "
                :style="form.type === opt.value ? { backgroundImage: opt.gradient } : undefined"
                @click="form.type = opt.value"
              >
                <span
                  class="flex size-9 shrink-0 items-center justify-center rounded-lg"
                  :class="
                    form.type === opt.value
                      ? 'bg-white/20 text-white'
                      : 'bg-(--bg-subtle) text-(--fg-muted)'
                  "
                >
                  <UIcon :name="opt.icon" class="size-4" />
                </span>
                <span class="min-w-0">
                  <span class="block truncate text-xs font-semibold">{{ opt.label }}</span>
                  <span
                    class="block truncate text-[11px]"
                    :class="form.type === opt.value ? 'text-white/85' : 'text-(--fg-muted)'"
                  >
                    {{ opt.subtitle }}
                  </span>
                </span>
              </button>
            </div>
          </div>

          <!-- Start & End Date / Time -->
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="space-y-1.5">
              <label for="start-date" class="block text-xs font-medium text-(--fg-primary)">
                Start date
              </label>
              <UInput id="start-date" v-model="form.startDate" type="date" class="w-full" />
            </div>
            <div class="space-y-1.5">
              <label for="start-time" class="block text-xs font-medium text-(--fg-primary)">
                Start time
              </label>
              <UInput id="start-time" v-model="form.startTime" type="time" class="w-full" />
            </div>
            <div class="space-y-1.5">
              <label for="end-date" class="block text-xs font-medium text-(--fg-primary)">
                End date
              </label>
              <UInput id="end-date" v-model="form.endDate" type="date" class="w-full" />
            </div>
            <div class="space-y-1.5">
              <label for="end-time" class="block text-xs font-medium text-(--fg-primary)">
                End time
              </label>
              <UInput id="end-time" v-model="form.endTime" type="time" class="w-full" />
            </div>
          </div>

          <!-- Location -->
          <div class="space-y-2">
            <label for="event-location" class="block text-xs font-medium text-(--fg-primary)">
              Location
            </label>
            <UInput
              id="event-location"
              v-model="form.location"
              icon="i-lucide-map-pin"
              placeholder="Room, building, or address"
              class="w-full"
            />
            <label
              class="inline-flex cursor-pointer items-center gap-2 text-xs text-(--fg-muted) select-none"
            >
              <UCheckbox v-model="form.isVirtual" />
              <UIcon name="i-lucide-video" class="size-3.5" />
              <span>Virtual event (include a link)</span>
            </label>
          </div>

          <!-- Description -->
          <div class="space-y-1.5">
            <label for="event-description" class="block text-xs font-medium text-(--fg-primary)">
              Description
            </label>
            <UTextarea
              id="event-description"
              v-model="form.description"
              :rows="4"
              placeholder="Describe the event, agenda, and anything attendees should prepare..."
              class="w-full"
            />
            <p class="text-right text-[11px] text-(--fg-muted)">
              {{ form.description.length }} characters
            </p>
          </div>

          <!-- Invite guests -->
          <div class="space-y-2">
            <label for="invite-guests" class="block text-xs font-medium text-(--fg-primary)">
              Invite guests
            </label>
            <UInput
              id="invite-guests"
              v-model="guestInput"
              icon="i-lucide-user-plus"
              placeholder="Type an email and press Enter"
              class="w-full"
              @keydown="handleGuestKeydown"
            />
            <p class="text-[11px] text-(--fg-muted)">Press Enter or comma to add each guest.</p>
            <div v-if="guests.length > 0" class="flex flex-wrap gap-1.5 pt-1">
              <span
                v-for="email in guests"
                :key="email"
                class="inline-flex items-center gap-1.5 rounded-full border border-(--border-default) bg-(--bg-elevated) px-2.5 py-1 text-xs text-(--fg-primary)"
              >
                <span>{{ email }}</span>
                <button
                  type="button"
                  class="text-(--fg-muted) hover:text-(--fg-primary)"
                  :aria-label="`Remove ${email}`"
                  @click="removeGuest(email)"
                >
                  <UIcon name="i-lucide-x" class="size-3" />
                </button>
              </span>
            </div>
          </div>
        </div>

        <!-- Right Sidebar: Summary + Max Attendees -->
        <div class="space-y-5 lg:col-span-3">
          <div class="rounded-xl border border-(--border-default) bg-(--bg-elevated) p-4 space-y-3">
            <h2 class="text-xs font-semibold text-(--fg-primary)">Summary</h2>
            <dl class="space-y-2.5 text-xs">
              <div class="flex items-center justify-between gap-2">
                <dt class="text-(--fg-muted)">Name</dt>
                <dd class="truncate font-medium text-(--fg-primary)">
                  {{ form.title.trim() || '—' }}
                </dd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <dt class="text-(--fg-muted)">Type</dt>
                <dd>
                  <span
                    class="rounded-full border border-(--border-default) bg-(--bg-surface) px-2 py-0.5 text-[11px] font-medium text-(--fg-primary)"
                  >
                    {{ form.type }}
                  </span>
                </dd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <dt class="text-(--fg-muted)">Date</dt>
                <dd class="font-medium text-(--fg-primary)">{{ formattedSummaryDate }}</dd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <dt class="text-(--fg-muted)">Mode</dt>
                <dd class="font-medium text-(--fg-primary)">
                  {{ form.isVirtual ? 'Virtual' : form.location.trim() ? 'In-person' : '—' }}
                </dd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <dt class="text-(--fg-muted)">Guests</dt>
                <dd class="font-medium text-(--fg-primary)">{{ guests.length }} invited</dd>
              </div>
            </dl>
          </div>

          <div class="space-y-1.5">
            <label for="max-attendees" class="block text-xs font-medium text-(--fg-primary)">
              Max attendees (optional)
            </label>
            <UInput
              id="max-attendees"
              v-model="form.maxAttendees"
              type="number"
              min="1"
              placeholder="No limit"
              class="w-full"
            />
            <p class="text-[11px] text-(--fg-muted)">Leave empty for an unlimited event.</p>
          </div>
        </div>
      </div>

      <!-- Footer Actions -->
      <div class="mt-6 flex items-center justify-end gap-2 border-t border-(--border-default) pt-4">
        <UButton type="button" variant="outline" color="neutral" @click="clearForm">
          Clear
        </UButton>
        <UButton
          type="submit"
          class="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-xs transition-opacity hover:opacity-90"
        >
          <UIcon name="i-lucide-calendar-plus" class="size-4" />
          <span>Create Event</span>
        </UButton>
      </div>
    </form>
  </div>
</template>
