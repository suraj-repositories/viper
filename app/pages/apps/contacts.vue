<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

interface ContactItem {
  id: string
  name: string
  email: string
  phone: string
  role: string
  company: string
  location: string
  avatarUrl: string | null
  status: 'online' | 'away' | 'offline'
}

const search = ref('')
const selectedContact = ref<ContactItem | null>(null)
const drawerOpen = ref(false)
const toast = useAppToast()

const contacts = ref<ContactItem[]>([
  {
    id: 'c-1',
    name: 'Alice Johnson',
    email: 'alice@viper.dev',
    phone: '+1 415 555 0131',
    role: 'Product Designer',
    company: 'Viper Systems',
    location: 'San Francisco, CA',
    status: 'online',
    avatarUrl: null,
  },
  {
    id: 'c-2',
    name: 'Bob Smith',
    email: 'bob@viper.dev',
    phone: '+1 212 555 0198',
    role: 'DevOps Lead',
    company: 'CloudForge',
    location: 'New York, NY',
    status: 'online',
    avatarUrl: null,
  },
  {
    id: 'c-3',
    name: 'Clara Chen',
    email: 'clara@viper.dev',
    phone: '+44 20 7946 0182',
    role: 'Security Engineer',
    company: 'Viper Systems',
    location: 'London, UK',
    status: 'away',
    avatarUrl: '/avatars/frog.png',
  },
  {
    id: 'c-4',
    name: 'David Patel',
    email: 'david@viper.dev',
    phone: '+91 80 5550 1420',
    role: 'Frontend Architect',
    company: 'PixelCraft',
    location: 'Bengaluru, IN',
    status: 'offline',
    avatarUrl: null,
  },
  {
    id: 'c-5',
    name: 'Clara Chen',
    email: 'clara@viper.dev',
    phone: '+44 20 7946 0182',
    role: 'Security Engineer',
    company: 'Viper Systems',
    location: 'London, UK',
    status: 'away',
    avatarUrl: '/avatars/cat.png',
  },
  {
    id: 'c-6',
    name: 'David Patel',
    email: 'david@viper.dev',
    phone: '+91 80 5550 1420',
    role: 'Frontend Architect',
    company: 'PixelCraft',
    location: 'Bengaluru, IN',
    status: 'offline',
    avatarUrl: '/avatars/bunny.png',
  },
  {
    id: 'c-7',
    name: 'David Patel',
    email: 'david@viper.dev',
    phone: '+91 80 5550 1420',
    role: 'Frontend Architect',
    company: 'PixelCraft',
    location: 'Bengaluru, IN',
    status: 'offline',
    avatarUrl: '/avatars/owl.png',
  },
])

const filteredContacts = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return contacts.value
  return contacts.value.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.role.toLowerCase().includes(q) ||
      c.company.toLowerCase().includes(q),
  )
})

function openDetail(contact: ContactItem) {
  selectedContact.value = contact
  drawerOpen.value = true
}
</script>

<template>
  <div class="w-full space-y-5">
    <AppPageHeader
      title="Contacts"
      subtitle="Searchable team and client directory with quick detail inspection."
    >
      <template #primary>
        <UInput
          v-model="search"
          icon="i-lucide-search"
          placeholder="Search contacts..."
          size="sm"
          class="w-64"
        />
      </template>
    </AppPageHeader>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div
        v-for="contact in filteredContacts"
        :key="contact.id"
        class="flex flex-col justify-between gap-4 rounded-xl border border-(--border-default) bg-(--bg-surface)"
      >
        <div class="flex items-start gap-3 px-3 pt-4">
          <AppAvatar
            :src="contact.avatarUrl"
            :name="contact.name"
            size="md"
            :status="contact.status"
          />
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold">{{ contact.name }}</p>
            <p class="truncate text-xs text-(--fg-muted)">{{ contact.role }}</p>
            <p class="truncate text-[11px] text-(--fg-muted)">{{ contact.company }}</p>
          </div>
        </div>

        <div class="space-y-1 text-xs text-(--fg-secondary) px-3">
          <p class="truncate">{{ contact.email }}</p>
          <p class="truncate text-(--fg-muted)">{{ contact.phone }}</p>
        </div>

        <div class="flex items-center justify-between border-t border-(--border-default) p-3">
          <UButton size="xs" variant="ghost" color="neutral" @click="openDetail(contact)">
            View Details
          </UButton>
          <UButton
            size="xs"
            variant="soft"
            color="primary"
            icon="i-lucide-mail"
            @click="toast.info({ title: `Composing email to ${contact.email}` })"
          >
            Email
          </UButton>
        </div>
      </div>
    </div>

    <AppDrawer
      v-model:open="drawerOpen"
      :title="selectedContact?.name || 'Contact'"
      description="Contact directory profile"
    >
      <div v-if="selectedContact" class="space-y-4 text-sm">
        <div class="flex items-center gap-3">
          <AppAvatar
            :src="selectedContact.avatarUrl"
            :name="selectedContact.name"
            size="lg"
            :status="selectedContact.status"
          />
          <div>
            <p class="font-semibold">{{ selectedContact.name }}</p>
            <p class="text-xs text-(--fg-muted)">
              {{ selectedContact.role }} · {{ selectedContact.company }}
            </p>
          </div>
        </div>

        <div class="space-y-2 rounded-lg border border-(--border-default) p-4 text-xs">
          <div class="flex justify-between">
            <span class="text-(--fg-muted)">Email</span>
            <span>{{ selectedContact.email }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-(--fg-muted)">Phone</span>
            <span>{{ selectedContact.phone }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-(--fg-muted)">Location</span>
            <span>{{ selectedContact.location }}</span>
          </div>
        </div>
      </div>
    </AppDrawer>
  </div>
</template>
