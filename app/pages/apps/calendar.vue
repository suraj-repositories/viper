<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

interface CalendarEvent {
  id: string
  day: number
  title: string
  time: string
  category: 'meeting' | 'release' | 'reminder'
}

const toast = useAppToast()
const currentDate = ref(new Date())
const modalOpen = ref(false)
const form = reactive({
  day: 15,
  title: '',
  time: '10:00 AM',
  category: 'meeting' as CalendarEvent['category'],
})

const events = ref<CalendarEvent[]>([
  { id: 'ev-1', day: 5, title: 'Design Sync', time: '10:00 AM', category: 'meeting' },
  { id: 'ev-2', day: 12, title: 'Viper v1.1 Release', time: '02:00 PM', category: 'release' },
  { id: 'ev-3', day: 21, title: 'Security Audit Review', time: '11:30 AM', category: 'reminder' },
])

const weekdays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

const categoryStyles: Record<
  CalendarEvent['category'],
  { pill: string; dot: string; cardBg: string; cardText: string }
> = {
  meeting: {
    pill: 'bg-blue-500/12 text-blue-600 dark:text-blue-400',
    dot: 'bg-blue-500',
    cardBg: 'bg-blue-500/10',
    cardText: 'text-blue-600 dark:text-blue-400',
  },
  release: {
    pill: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
    dot: 'bg-emerald-500',
    cardBg: 'bg-emerald-500/10',
    cardText: 'text-emerald-600 dark:text-emerald-400',
  },
  reminder: {
    pill: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
    dot: 'bg-amber-500',
    cardBg: 'bg-amber-500/10',
    cardText: 'text-amber-600 dark:text-amber-400',
  },
}

const monthLabel = computed(() =>
  currentDate.value.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
)

const shortMonthLabel = computed(() =>
  currentDate.value.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
)

const totalDaysInMonth = computed(() => {
  const y = currentDate.value.getFullYear()
  const m = currentDate.value.getMonth()
  return new Date(y, m + 1, 0).getDate()
})

const startWeekdayOffset = computed(() => {
  const y = currentDate.value.getFullYear()
  const m = currentDate.value.getMonth()
  return new Date(y, m, 1).getDay()
})

const daysInMonth = computed(() => Array.from({ length: totalDaysInMonth.value }, (_, i) => i + 1))

const isCurrentMonthToday = (day: number) => {
  const now = new Date()
  return (
    now.getFullYear() === currentDate.value.getFullYear() &&
    now.getMonth() === currentDate.value.getMonth() &&
    now.getDate() === day
  )
}

const sortedEvents = computed(() =>
  [...events.value].sort((a, b) => a.day - b.day || a.time.localeCompare(b.time)),
)

const meetingCount = computed(() => events.value.filter((e) => e.category === 'meeting').length)

const categoryOptions = [
  { label: 'Meeting', value: 'meeting' },
  { label: 'Release', value: 'release' },
  { label: 'Reminder', value: 'reminder' },
]

function shiftMonth(delta: number) {
  const d = currentDate.value
  currentDate.value = new Date(d.getFullYear(), d.getMonth() + delta, 1)
}

function goToToday() {
  currentDate.value = new Date()
}

function openCreateForDay(day: number, existing?: CalendarEvent) {
  form.day = Math.min(Math.max(day, 1), totalDaysInMonth.value)
  form.title = existing ? existing.title : ''
  form.time = existing ? existing.time : '10:00 AM'
  form.category = existing ? existing.category : 'meeting'
  modalOpen.value = true
}

function addEvent() {
  if (!form.title.trim()) return
  const clampedDay = Math.min(Math.max(Number(form.day) || 1, 1), totalDaysInMonth.value)
  events.value.push({
    id: `ev-${Date.now()}`,
    day: clampedDay,
    title: form.title.trim(),
    time: form.time.trim() || '10:00 AM',
    category: form.category,
  })
  modalOpen.value = false
  toast.success({ title: 'Event added to calendar' })
}
</script>

<template>
  <div class="w-full space-y-5">
    <AppPageHeader
      title="Calendar"
      subtitle="Manage your schedule, meetings, and deadlines in one place."
    >
      <template #primary>
        <UButton color="primary" size="sm" icon="i-lucide-plus" @click="openCreateForDay(15)">
          New Event
        </UButton>
      </template>
    </AppPageHeader>

    <div class="grid items-start gap-5 lg:grid-cols-12">
      <!-- Left: Month Calendar Grid -->
      <div
        class="rounded-2xl border border-(--border-default) bg-(--bg-surface) p-4 sm:p-5 lg:col-span-8"
      >
        <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div
              class="bg-primary/12 text-primary flex h-9 w-9 items-center justify-center rounded-xl"
            >
              <UIcon name="i-lucide-calendar" class="h-4 w-4" />
            </div>
            <h2 class="text-base font-semibold tracking-tight text-(--fg-default) sm:text-lg">
              {{ monthLabel }}
            </h2>
          </div>

          <div class="flex items-center gap-1.5">
            <UButton
              variant="outline"
              color="neutral"
              size="xs"
              class="rounded-lg px-2.5 font-medium"
              @click="goToToday"
            >
              Today
            </UButton>
            <UButton
              variant="ghost"
              color="neutral"
              size="xs"
              icon="i-lucide-chevron-left"
              aria-label="Previous month"
              @click="shiftMonth(-1)"
            />
            <UButton
              variant="ghost"
              color="neutral"
              size="xs"
              icon="i-lucide-chevron-right"
              aria-label="Next month"
              @click="shiftMonth(1)"
            />
          </div>
        </div>

        <!-- Weekday Headers -->
        <div class="mb-2 grid grid-cols-7 gap-2 text-center">
          <div
            v-for="weekday in weekdays"
            :key="weekday"
            class="py-1 text-[11px] font-semibold tracking-wider text-(--fg-muted)"
          >
            {{ weekday }}
          </div>
        </div>

        <!-- Days Grid -->
        <div class="grid grid-cols-7 gap-2">
          <div
            v-for="blank in startWeekdayOffset"
            :key="`blank-${blank}`"
            class="min-h-24 rounded-xl bg-transparent p-2"
            aria-hidden="true"
          />

          <div
            v-for="day in daysInMonth"
            :key="day"
            class="group flex min-h-24 cursor-pointer flex-col justify-between rounded-xl border border-(--border-default) bg-(--bg-elevated)/60 p-2 transition-colors hover:border-(--border-strong) hover:bg-(--bg-elevated)"
            @click="openCreateForDay(day)"
          >
            <div>
              <div class="flex items-center justify-between gap-1">
                <span
                  class="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold"
                  :class="
                    isCurrentMonthToday(day) ? 'bg-primary text-white' : 'text-(--fg-default)'
                  "
                >
                  {{ day }}
                </span>

                <span
                  v-if="events.some((e) => e.day === day)"
                  class="h-1.5 w-1.5 rounded-full"
                  :class="categoryStyles[events.find((e) => e.day === day)!.category].dot"
                />
              </div>

              <div class="mt-1.5 space-y-1">
                <button
                  v-for="ev in events.filter((e) => e.day === day)"
                  :key="ev.id"
                  type="button"
                  class="flex w-full items-center justify-between gap-1 rounded-md px-1.5 py-0.5 text-left text-[11px] font-medium transition-opacity hover:opacity-85"
                  :class="categoryStyles[ev.category].pill"
                  @click.stop="openCreateForDay(day, ev)"
                >
                  <span class="truncate">{{ ev.title }}</span>
                  <span class="shrink-0 text-[10px] opacity-80">{{ ev.time }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Monthly Summary & Upcoming Feed -->
      <div class="space-y-5 lg:col-span-4">
        <div class="rounded-2xl border border-(--border-default) bg-(--bg-surface) p-4 sm:p-5">
          <div class="mb-3.5 flex items-center justify-between">
            <h3 class="text-sm font-semibold text-(--fg-default)">Monthly Summary</h3>
            <UIcon name="i-lucide-sparkles" class="text-primary h-4 w-4" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl bg-indigo-500/8 p-3.5 dark:bg-indigo-500/15">
              <p class="text-xs font-medium text-indigo-600 dark:text-indigo-300">Events</p>
              <p class="mt-1 text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {{ events.length }}
              </p>
            </div>
            <div class="rounded-xl bg-emerald-500/8 p-3.5 dark:bg-emerald-500/15">
              <p class="text-xs font-medium text-emerald-600 dark:text-emerald-300">Meetings</p>
              <p class="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {{ meetingCount }}
              </p>
            </div>
          </div>
        </div>

        <div class="rounded-2xl border border-(--border-default) bg-(--bg-surface) p-4 sm:p-5">
          <div class="mb-4 flex items-center justify-between gap-2">
            <h3 class="text-sm font-semibold text-(--fg-default)">Upcoming</h3>
            <span
              class="rounded-md border border-(--border-default) bg-(--bg-elevated) px-2 py-0.5 text-[11px] font-medium text-(--fg-muted)"
            >
              {{ monthLabel }}
            </span>
          </div>

          <div v-if="sortedEvents.length" class="divide-y divide-(--border-default)">
            <button
              v-for="ev in sortedEvents"
              :key="ev.id"
              type="button"
              class="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors first:pt-0 last:pb-0 hover:opacity-80"
              @click="openCreateForDay(ev.day, ev)"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div
                  class="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl"
                  :class="[
                    categoryStyles[ev.category].cardBg,
                    categoryStyles[ev.category].cardText,
                  ]"
                >
                  <span class="text-sm font-bold leading-none">{{ ev.day }}</span>
                  <span class="mt-1 text-[9px] font-semibold tracking-wider leading-none">
                    {{ shortMonthLabel }}
                  </span>
                </div>

                <div class="min-w-0">
                  <p class="truncate text-sm font-semibold text-(--fg-default)">
                    {{ ev.title }}
                  </p>
                  <p class="mt-0.5 text-xs text-(--fg-muted)">
                    {{ ev.time }}
                  </p>
                </div>
              </div>

              <span
                class="h-2 w-2 shrink-0 rounded-full"
                :class="categoryStyles[ev.category].dot"
              />
            </button>
          </div>

          <p v-else class="py-6 text-center text-xs text-(--fg-muted)">
            No events scheduled for {{ monthLabel }}.
          </p>
        </div>
      </div>
    </div>

    <AppModal v-model:open="modalOpen" title="Add Calendar Event" size="sm">
      <form class="space-y-4" @submit.prevent="addEvent">
        <AppFormField label="Event Title" name="title" required>
          <UInput v-model="form.title" required placeholder="Sprint Planning" class="w-full" />
        </AppFormField>
        <div class="grid gap-4 sm:grid-cols-2">
          <AppFormField label="Day of Month" name="day">
            <UInput
              v-model.number="form.day"
              type="number"
              min="1"
              :max="totalDaysInMonth"
              class="w-full"
            />
          </AppFormField>
          <AppFormField label="Time" name="time">
            <UInput v-model="form.time" placeholder="10:00 AM" class="w-full" />
          </AppFormField>
        </div>
        <AppFormField label="Category" name="category">
          <AppSelectMenu v-model="form.category" :items="categoryOptions" />
        </AppFormField>
        <div class="flex justify-end gap-2">
          <UButton variant="ghost" color="neutral" @click="modalOpen = false">Cancel</UButton>
          <UButton type="submit" color="primary">Save Event</UButton>
        </div>
      </form>
    </AppModal>
  </div>
</template>
