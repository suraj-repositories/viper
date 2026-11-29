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

const monthLabel = computed(() =>
  currentDate.value.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
)

const daysInMonth = computed(() => {
  const y = currentDate.value.getFullYear()
  const m = currentDate.value.getMonth()
  const count = new Date(y, m + 1, 0).getDate()
  return Array.from({ length: count }, (_, i) => i + 1)
})

const categoryOptions = [
  { label: 'Meeting', value: 'meeting' },
  { label: 'Release', value: 'release' },
  { label: 'Reminder', value: 'reminder' },
]

function openCreateForDay(day: number) {
  form.day = day
  form.title = ''
  form.time = '10:00 AM'
  modalOpen.value = true
}

function addEvent() {
  if (!form.title.trim()) return
  events.value.push({
    id: `ev-${Date.now()}`,
    day: Number(form.day),
    title: form.title.trim(),
    time: form.time,
    category: form.category,
  })
  modalOpen.value = false
  toast.success({ title: 'Event added to calendar' })
}
</script>

<template>
  <div class="w-full space-y-5">
    <AppPageHeader :title="`Calendar · ${monthLabel}`" subtitle="Schedule and view team events.">
      <template #primary>
        <UButton color="primary" size="sm" icon="i-lucide-plus" @click="openCreateForDay(15)">
          New Event
        </UButton>
      </template>
    </AppPageHeader>

    <div
      class="grid grid-cols-2 gap-2 rounded-xl border border-(--border-default) bg-(--bg-surface) p-4 sm:grid-cols-4 md:grid-cols-7"
    >
      <div
        v-for="day in daysInMonth"
        :key="day"
        class="min-h-24 cursor-pointer rounded-lg border border-(--border-default) bg-(--bg-elevated) p-2 transition-colors hover:border-(--border-strong)"
        @click="openCreateForDay(day)"
      >
        <div class="flex items-center justify-between text-xs font-medium text-(--fg-muted)">
          <span>{{ day }}</span>
        </div>
        <div class="mt-1.5 space-y-1">
          <div
            v-for="ev in events.filter((e) => e.day === day)"
            :key="ev.id"
            class="bg-primary/15 text-primary truncate rounded px-1.5 py-0.5 text-[11px] font-medium"
          >
            {{ ev.time }} · {{ ev.title }}
          </div>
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
            <UInput v-model.number="form.day" type="number" min="1" max="31" class="w-full" />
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
