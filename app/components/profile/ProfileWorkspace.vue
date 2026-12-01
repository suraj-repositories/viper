<script setup lang="ts">
import { nullable } from 'zod'

interface WorkExperienceItem {
  id: string
  role: string
  company: string
  period: string
  description: string
}

interface EducationItem {
  id: string
  degree: string
  institution: string
  year: string
  field: string
}

interface FriendItem {
  id: string
  name: string
  handle: string
  title: string
  status: 'online' | 'away' | 'offline'
  mutual: number
  connected: boolean
  avatarUrl: string | null
}

interface ProfileExtensions {
  coverUrl: string | null
  headline: string
  location: string
  website: string
  skills: string[]
  experience: WorkExperienceItem[]
  education: EducationItem[]
  friends: FriendItem[]
}

const DEFAULT_EXTENSIONS: ProfileExtensions = {
  coverUrl: null,
  headline: 'Full-Stack Engineer & Platform Architect',
  location: 'San Francisco, CA',
  website: 'https://viper.dev',
  skills: ['Nuxt 4', 'Vue 3', 'TypeScript', 'PostgreSQL', 'Drizzle ORM', 'Tailwind CSS'],
  experience: [
    {
      id: 'exp-1',
      role: 'Senior Staff Engineer',
      company: 'Viper Systems',
      period: '2023 — Present',
      description:
        'Leading core authentication, multi-tenant RBAC, and design system architecture.',
    },
    {
      id: 'exp-2',
      role: 'Full-Stack Developer',
      company: 'CloudForge Labs',
      period: '2020 — 2023',
      description: 'Built real-time analytics dashboards, OAuth integrations, and CI/CD pipelines.',
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'B.S. in Computer Science',
      institution: 'University of California',
      year: '2016 — 2020',
      field: 'Distributed Systems & Software Engineering',
    },
  ],
  friends: [
    {
      id: 'fr-1',
      name: 'Alice Johnson',
      handle: '@alice',
      title: 'Product Designer',
      status: 'online',
      mutual: 12,
      connected: true,
      avatarUrl: '/avatars/frog.png',
    },
    {
      id: 'fr-2',
      name: 'Bob Smith',
      handle: '@bob',
      title: 'DevOps Lead',
      status: 'online',
      mutual: 8,
      connected: true,
      avatarUrl: null,
    },
    {
      id: 'fr-3',
      name: 'Clara Chen',
      handle: '@clara',
      title: 'Security Engineer',
      status: 'away',
      mutual: 5,
      connected: true,
      avatarUrl: '/avatars/dino.png',
    },
    {
      id: 'fr-4',
      name: 'David Patel',
      handle: '@david',
      title: 'Frontend Architect',
      status: 'offline',
      mutual: 14,
      connected: true,
      avatarUrl: '/avatars/tiger.png',
    },
    {
      id: 'fr-5',
      name: 'Elena Rostova',
      handle: '@elena',
      title: 'Data Engineer',
      status: 'online',
      mutual: 3,
      connected: false,
      avatarUrl: '/avatars/koala.png',
    },
    {
      id: 'fr-6',
      name: 'Marcus Vance',
      handle: '@marcus',
      title: 'Engineering Manager',
      status: 'away',
      mutual: 9,
      connected: true,
      avatarUrl: null,
    },
  ],
}
const authStore = useAuthStore()
const toast = useAppToast()

const { data } = await useFetch<{
  success: boolean
  data: {
    user: { id?: string; email: string; username: string }
    profile: {
      fullName?: string | null
      avatarUrl?: string | null
      phone?: string | null
      bio?: string | null
      timezone?: string
      language?: string
    } | null
  }
}>('/api/account/profile')

const form = reactive({
  fullName: data.value?.data.profile?.fullName ?? '',
  username: data.value?.data.user.username ?? '',
  email: data.value?.data.user.email ?? '',
  phone: data.value?.data.profile?.phone ?? '',
  bio:
    data.value?.data.profile?.bio ??
    'Building clean, resilient full-stack products with Nuxt 4 and TypeScript.',
  timezone: data.value?.data.profile?.timezone ?? 'UTC',
  language: data.value?.data.profile?.language ?? 'en',
  avatarUrl: data.value?.data.profile?.avatarUrl ?? null,
})

const storageKey = computed(
  () => `viper_profile_ext_${authStore.user?.id || data.value?.data.user.username || 'default'}`,
)

const extensions = reactive<ProfileExtensions>(structuredClone(DEFAULT_EXTENSIONS))
const activeTab = ref<'overview' | 'settings' | 'friends'>('overview')
const saving = ref(false)
const coverInputRef = ref<HTMLInputElement | null>(null)

const editingAbout = ref(false)
const skillsInput = ref(extensions.skills.join(', '))

const expModalOpen = ref(false)
const editingExpId = ref<string | null>(null)
const expForm = reactive({ role: '', company: '', period: '', description: '' })

const eduModalOpen = ref(false)
const editingEduId = ref<string | null>(null)
const eduForm = reactive({ degree: '', institution: '', year: '', field: '' })

const friendSearch = ref('')

const filteredFriends = computed(() => {
  const q = friendSearch.value.trim().toLowerCase()
  if (!q) return extensions.friends
  return extensions.friends.filter(
    (f) =>
      f.name.toLowerCase().includes(q) ||
      f.title.toLowerCase().includes(q) ||
      f.handle.toLowerCase().includes(q),
  )
})

console.log(filteredFriends)

const timezoneOptions = [
  { label: 'UTC', value: 'UTC' },
  { label: 'America/New_York', value: 'America/New_York' },
  { label: 'America/Los_Angeles', value: 'America/Los_Angeles' },
  { label: 'Europe/London', value: 'Europe/London' },
  { label: 'Asia/Kolkata', value: 'Asia/Kolkata' },
  { label: 'Asia/Tokyo', value: 'Asia/Tokyo' },
]

const languageOptions = [
  { label: 'English (en)', value: 'en' },
  { label: 'Spanish (es)', value: 'es' },
  { label: 'French (fr)', value: 'fr' },
  { label: 'German (de)', value: 'de' },
]

function normalizeAvatarUrl(url: string | null | undefined): string | null {
  if (!url) return null
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('/')
  ) {
    return url
  }
  return `/${url}`
}

function persistExtensions() {
  if (import.meta.server) return
  try {
    localStorage.setItem(storageKey.value, JSON.stringify(extensions))
  } catch {
    // Ignore storage quota errors
  }
}

onMounted(() => {
  try {
    const raw = localStorage.getItem(storageKey.value)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ProfileExtensions>
      const mergedFriends = (parsed.friends ?? DEFAULT_EXTENSIONS.friends).map((f) => ({
        ...f,
        avatarUrl: normalizeAvatarUrl(f.avatarUrl),
      }))
      Object.assign(extensions, {
        ...DEFAULT_EXTENSIONS,
        ...parsed,
        friends: mergedFriends,
      })
      skillsInput.value = extensions.skills.join(', ')
    }
  } catch {
    // Ignore invalid JSON
  }
})

function onCoverFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (file.size > 3 * 1024 * 1024) {
    toast.error({ title: 'Cover image must be under 3 MB' })
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    extensions.coverUrl = typeof reader.result === 'string' ? reader.result : null
    persistExtensions()
    toast.success({ title: 'Cover image updated' })
  }
  reader.readAsDataURL(file)
  input.value = ''
}

function removeCover() {
  extensions.coverUrl = null
  persistExtensions()
  toast.info({ title: 'Cover image reset to default' })
}

async function onSubmitSettings() {
  saving.value = true
  try {
    await $fetch('/api/account/profile', {
      method: 'PATCH',
      body: {
        fullName: form.fullName,
        username: form.username,
        email: form.email,
        phone: form.phone || null,
        bio: form.bio || null,
        timezone: form.timezone,
        language: form.language,
        avatarUrl: form.avatarUrl,
      },
    })
    await authStore.fetchMe(true)
    persistExtensions()
    toast.success({ title: 'Profile updated' })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    toast.error({ title: fetchErr?.data?.error?.message || 'Failed to update profile' })
  } finally {
    saving.value = false
  }
}

function saveAbout() {
  extensions.skills = skillsInput.value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  persistExtensions()
  editingAbout.value = false
  toast.success({ title: 'About section saved' })
}

function openAddExperience() {
  editingExpId.value = null
  Object.assign(expForm, { role: '', company: '', period: '', description: '' })
  expModalOpen.value = true
}

function openEditExperience(item: WorkExperienceItem) {
  editingExpId.value = item.id
  Object.assign(expForm, item)
  expModalOpen.value = true
}

function saveExperience() {
  if (!expForm.role.trim() || !expForm.company.trim()) return
  if (editingExpId.value) {
    const idx = extensions.experience.findIndex((e) => e.id === editingExpId.value)
    if (idx !== -1) {
      extensions.experience[idx] = { id: editingExpId.value, ...expForm }
    }
  } else {
    extensions.experience.unshift({ id: `exp-${Date.now()}`, ...expForm })
  }
  persistExtensions()
  expModalOpen.value = false
  toast.success({ title: 'Work experience saved' })
}

function removeExperience(id: string) {
  extensions.experience = extensions.experience.filter((e) => e.id !== id)
  persistExtensions()
  toast.info({ title: 'Work experience removed' })
}

function openAddEducation() {
  editingEduId.value = null
  Object.assign(eduForm, { degree: '', institution: '', year: '', field: '' })
  eduModalOpen.value = true
}

function openEditEducation(item: EducationItem) {
  editingEduId.value = item.id
  Object.assign(eduForm, item)
  eduModalOpen.value = true
}

function saveEducation() {
  if (!eduForm.degree.trim() || !eduForm.institution.trim()) return
  if (editingEduId.value) {
    const idx = extensions.education.findIndex((e) => e.id === editingEduId.value)
    if (idx !== -1) {
      extensions.education[idx] = { id: editingEduId.value, ...eduForm }
    }
  } else {
    extensions.education.unshift({ id: `edu-${Date.now()}`, ...eduForm })
  }
  persistExtensions()
  eduModalOpen.value = false
  toast.success({ title: 'Education entry saved' })
}

function removeEducation(id: string) {
  extensions.education = extensions.education.filter((e) => e.id !== id)
  persistExtensions()
  toast.info({ title: 'Education entry removed' })
}

function toggleFriendConnection(friend: FriendItem) {
  friend.connected = !friend.connected
  persistExtensions()
  toast.success({
    title: friend.connected ? `Connected with ${friend.name}` : `Removed ${friend.name}`,
  })
}
</script>

<template>
  <div class="w-full space-y-5">
    <AppPageHeader
      title="Profile"
      subtitle="Your personal workspace profile, experience, connections, and account settings."
    />

    <!-- Cover Banner & Identity Card -->
    <div class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface)">
      <div class="relative h-44 w-full sm:h-52">
        <img
          v-if="extensions.coverUrl"
          :src="extensions.coverUrl"
          alt="Profile cover"
          class="h-full w-full object-cover"
        />
        <div
          v-else
          class="h-full w-full bg-linear-to-r from-orange-600/30 via-amber-500/15 to-neutral-900/60"
        />

        <input
          ref="coverInputRef"
          type="file"
          accept="image/*"
          class="hidden"
          @change="onCoverFileChange"
        />

        <div class="absolute top-3 right-3 flex items-center gap-2">
          <UButton
            size="xs"
            color="neutral"
            variant="solid"
            icon="i-lucide-camera"
            @click="coverInputRef?.click()"
          >
            Change Cover
          </UButton>
          <UButton
            v-if="extensions.coverUrl"
            size="xs"
            color="neutral"
            variant="soft"
            icon="i-lucide-trash-2"
            aria-label="Remove cover image"
            @click="removeCover"
          />
        </div>
      </div>

      <div class="px-5 pt-3 pb-5">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div
              class="-mt-12 w-fit rounded-full border-4 border-(--bg-surface) bg-(--bg-surface) shadow-md sm:-mt-14"
            >
              <AppAvatar
                :src="form.avatarUrl"
                :name="form.fullName || form.username"
                size="xl"
                status="online"
              />
            </div>
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-lg font-semibold text-(--fg-primary)">
                  {{ form.fullName || form.username }}
                </h2>
                <AppStatusBadge status="active" label="Active" />
              </div>
              <p class="text-xs text-(--fg-secondary)">{{ extensions.headline }}</p>
              <div class="flex flex-wrap items-center gap-3 text-xs text-(--fg-muted)">
                <span class="inline-flex items-center gap-1">
                  <UIcon name="i-lucide-at-sign" class="size-3.5" />
                  {{ form.username }}
                </span>
                <span v-if="extensions.location" class="inline-flex items-center gap-1">
                  <UIcon name="i-lucide-map-pin" class="size-3.5" />
                  {{ extensions.location }}
                </span>
                <a
                  v-if="extensions.website"
                  :href="extensions.website"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-primary inline-flex items-center gap-1 hover:underline"
                >
                  <UIcon name="i-lucide-globe" class="size-3.5" />
                  {{ extensions.website }}
                </a>
              </div>
            </div>
          </div>

          <!-- Profile Tabs -->
          <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-1">
            <UButton
              size="xs"
              :variant="activeTab === 'overview' ? 'solid' : 'ghost'"
              :color="activeTab === 'overview' ? 'primary' : 'neutral'"
              icon="i-lucide-user"
              @click="activeTab = 'overview'"
            >
              Overview
            </UButton>
            <UButton
              size="xs"
              :variant="activeTab === 'friends' ? 'solid' : 'ghost'"
              :color="activeTab === 'friends' ? 'primary' : 'neutral'"
              icon="i-lucide-users"
              @click="activeTab = 'friends'"
            >
              Friends ({{ extensions.friends.filter((f) => f.connected).length }})
            </UButton>
            <UButton
              size="xs"
              :variant="activeTab === 'settings' ? 'solid' : 'ghost'"
              :color="activeTab === 'settings' ? 'primary' : 'neutral'"
              icon="i-lucide-settings"
              @click="activeTab = 'settings'"
            >
              Settings
            </UButton>
          </div>
        </div>
      </div>
    </div>

    <!-- OVERVIEW TAB -->
    <div v-if="activeTab === 'overview'" class="grid gap-5 lg:grid-cols-3">
      <!-- About / Bio -->
      <div
        class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 lg:col-span-1"
      >
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold">About</h3>
          <UButton
            size="xs"
            variant="ghost"
            color="neutral"
            :icon="editingAbout ? 'i-lucide-x' : 'i-lucide-pencil'"
            @click="editingAbout = !editingAbout"
          >
            {{ editingAbout ? 'Cancel' : 'Edit' }}
          </UButton>
        </div>

        <div v-if="editingAbout" class="space-y-3">
          <AppFormField label="Headline" name="headline">
            <UInput v-model="extensions.headline" size="sm" class="w-full" />
          </AppFormField>
          <AppFormField label="Location" name="location">
            <UInput v-model="extensions.location" size="sm" class="w-full" />
          </AppFormField>
          <AppFormField label="Website" name="website">
            <UInput v-model="extensions.website" size="sm" class="w-full" />
          </AppFormField>
          <AppFormField label="Skills (comma separated)" name="skills">
            <UInput v-model="skillsInput" size="sm" class="w-full" />
          </AppFormField>
          <AppFormField label="Bio" name="aboutBio">
            <UTextarea v-model="form.bio" :rows="3" class="w-full" />
          </AppFormField>
          <UButton size="xs" color="primary" icon="i-lucide-check" @click="saveAbout">
            Save About
          </UButton>
        </div>

        <div v-else class="space-y-4 text-sm">
          <p class="leading-relaxed text-(--fg-secondary)">
            {{ form.bio || 'No bio added yet.' }}
          </p>

          <div class="space-y-2 border-t border-(--border-default) pt-3 text-xs">
            <div class="flex items-center justify-between">
              <span class="text-(--fg-muted)">Email</span>
              <span class="font-medium">{{ form.email }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-(--fg-muted)">Timezone</span>
              <span class="font-medium">{{ form.timezone }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-(--fg-muted)">Language</span>
              <span class="font-medium uppercase">{{ form.language }}</span>
            </div>
          </div>

          <div class="border-t border-(--border-default) pt-3">
            <p class="mb-2 text-xs font-medium text-(--fg-muted)">Skills</p>
            <div class="flex flex-wrap gap-1.5">
              <UBadge
                v-for="skill in extensions.skills"
                :key="skill"
                color="neutral"
                variant="subtle"
                size="xs"
              >
                {{ skill }}
              </UBadge>
            </div>
          </div>
        </div>
      </div>

      <!-- Work Experience & Education -->
      <div class="space-y-5 lg:col-span-2">
        <!-- Work Experience -->
        <div class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-briefcase" class="text-primary size-4" />
              <h3 class="text-sm font-semibold">Work Experience</h3>
            </div>
            <UButton
              size="xs"
              variant="soft"
              color="primary"
              icon="i-lucide-plus"
              @click="openAddExperience"
            >
              Add Experience
            </UButton>
          </div>

          <div v-if="extensions.experience.length" class="space-y-3">
            <div
              v-for="exp in extensions.experience"
              :key="exp.id"
              class="flex items-start justify-between gap-3 rounded-lg border border-(--border-default) bg-(--bg-elevated) p-3.5"
            >
              <div class="space-y-1">
                <p class="text-sm font-medium text-(--fg-primary)">{{ exp.role }}</p>
                <p class="text-xs text-(--fg-muted)">{{ exp.company }} · {{ exp.period }}</p>
                <p v-if="exp.description" class="text-xs text-(--fg-secondary)">
                  {{ exp.description }}
                </p>
              </div>
              <div class="flex shrink-0 items-center gap-1">
                <UButton
                  size="xs"
                  variant="ghost"
                  color="neutral"
                  icon="i-lucide-pencil"
                  aria-label="Edit experience"
                  @click="openEditExperience(exp)"
                />
                <UButton
                  size="xs"
                  variant="ghost"
                  color="error"
                  icon="i-lucide-trash-2"
                  aria-label="Remove experience"
                  @click="removeExperience(exp.id)"
                />
              </div>
            </div>
          </div>
          <AppEmptyState
            v-else
            icon="i-lucide-briefcase"
            title="No work experience"
            description="Add your previous roles and accomplishments."
          />
        </div>

        <!-- Education -->
        <div class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-graduation-cap" class="text-primary size-4" />
              <h3 class="text-sm font-semibold">Education</h3>
            </div>
            <UButton
              size="xs"
              variant="soft"
              color="primary"
              icon="i-lucide-plus"
              @click="openAddEducation"
            >
              Add Education
            </UButton>
          </div>

          <div v-if="extensions.education.length" class="space-y-3">
            <div
              v-for="edu in extensions.education"
              :key="edu.id"
              class="flex items-start justify-between gap-3 rounded-lg border border-(--border-default) bg-(--bg-elevated) p-3.5"
            >
              <div class="space-y-1">
                <p class="text-sm font-medium text-(--fg-primary)">{{ edu.degree }}</p>
                <p class="text-xs text-(--fg-muted)">{{ edu.institution }} · {{ edu.year }}</p>
                <p v-if="edu.field" class="text-xs text-(--fg-secondary)">{{ edu.field }}</p>
              </div>
              <div class="flex shrink-0 items-center gap-1">
                <UButton
                  size="xs"
                  variant="ghost"
                  color="neutral"
                  icon="i-lucide-pencil"
                  aria-label="Edit education"
                  @click="openEditEducation(edu)"
                />
                <UButton
                  size="xs"
                  variant="ghost"
                  color="error"
                  icon="i-lucide-trash-2"
                  aria-label="Remove education"
                  @click="removeEducation(edu.id)"
                />
              </div>
            </div>
          </div>
          <AppEmptyState
            v-else
            icon="i-lucide-graduation-cap"
            title="No education added"
            description="Add your degrees, certifications, or institutions."
          />
        </div>
      </div>
    </div>

    <!-- FRIENDS TAB -->
    <div
      v-else-if="activeTab === 'friends'"
      class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5"
    >
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 class="text-sm font-semibold">Friends & Connections</h3>
          <p class="text-xs text-(--fg-muted)">
            Manage your workspace connections and quick contacts.
          </p>
        </div>
        <UInput
          v-model="friendSearch"
          icon="i-lucide-search"
          placeholder="Search friends..."
          size="sm"
          class="w-full sm:w-64"
        />
      </div>

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="friend in filteredFriends"
          :key="friend.id"
          class="group flex flex-col justify-between gap-4 rounded-xl border border-(--border-default) bg-(--bg-surface) transition-all"
        >
          <div class="flex items-start justify-between gap-3 px-3 pt-3">
            <div class="flex min-w-0 items-start gap-3">
              <AppAvatar
                :src="friend.avatarUrl"
                :name="friend.name"
                size="md"
                :status="friend.status"
              />
              <div class="min-w-0 flex-1 space-y-0.5">
                <p class="truncate text-sm font-semibold text-(--fg-primary)">{{ friend.name }}</p>
                <p class="truncate text-xs text-(--fg-secondary)">{{ friend.title }}</p>
                <p class="text-[11px] text-(--fg-muted)">
                  {{ friend.handle }} · {{ friend.mutual }} mutual
                </p>
              </div>
            </div>
            <UBadge
              :color="
                friend.status === 'online'
                  ? 'success'
                  : friend.status === 'away'
                    ? 'warning'
                    : 'neutral'
              "
              variant="subtle"
              size="xs"
              class="capitalize shrink-0"
            >
              {{ friend.status }}
            </UBadge>
          </div>

          <div
            class="flex items-center justify-between gap-2 border-t border-(--border-default) p-3"
          >
            <UButton
              size="xs"
              variant="outline"
              color="neutral"
              icon="i-lucide-message-square"
              @click="toast.info({ title: `Opening chat with ${friend.name}` })"
            >
              Message
            </UButton>
            <UButton
              size="xs"
              :variant="friend.connected ? 'soft' : 'solid'"
              :color="friend.connected ? 'neutral' : 'primary'"
              :icon="friend.connected ? 'i-lucide-check' : 'i-lucide-user-plus'"
              @click="toggleFriendConnection(friend)"
            >
              {{ friend.connected ? 'Connected' : 'Connect' }}
            </UButton>
          </div>
        </div>
      </div>
    </div>

    <!-- SETTINGS TAB -->
    <form
      v-else
      class="space-y-6 rounded-xl border border-(--border-default) bg-(--bg-surface) p-6"
      @submit.prevent="onSubmitSettings"
    >
      <AppFormField label="Profile Photo" name="avatar">
        <AppAvatarUpload v-model="form.avatarUrl" :name="form.fullName || form.username" />
      </AppFormField>

      <div class="grid gap-4 sm:grid-cols-2">
        <AppFormField label="Full Name" name="fullName" required>
          <UInput v-model="form.fullName" required class="w-full" />
        </AppFormField>

        <AppFormField label="Username" name="username" required>
          <UInput v-model="form.username" required class="w-full" />
        </AppFormField>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <AppFormField label="Email" name="email" required>
          <UInput v-model="form.email" type="email" required class="w-full" />
        </AppFormField>

        <AppFormField label="Phone" name="phone">
          <UInput v-model="form.phone" placeholder="+1 555 0100" class="w-full" />
        </AppFormField>
      </div>

      <AppFormField label="Bio" name="bio">
        <UTextarea
          v-model="form.bio"
          placeholder="Tell us a little about yourself..."
          class="w-full"
        />
      </AppFormField>

      <div class="grid gap-4 sm:grid-cols-2">
        <AppFormField label="Timezone" name="timezone">
          <AppSelectMenu v-model="form.timezone" :items="timezoneOptions" />
        </AppFormField>

        <AppFormField label="Language" name="language">
          <AppSelectMenu v-model="form.language" :items="languageOptions" />
        </AppFormField>
      </div>

      <div class="flex justify-end border-t border-(--border-default) pt-4">
        <UButton type="submit" color="primary" :loading="saving">Save Changes</UButton>
      </div>
    </form>

    <!-- Experience Modal -->
    <AppModal
      v-model:open="expModalOpen"
      :title="editingExpId ? 'Edit Work Experience' : 'Add Work Experience'"
      size="md"
    >
      <form class="space-y-4" @submit.prevent="saveExperience">
        <AppFormField label="Role / Title" name="expRole" required>
          <UInput v-model="expForm.role" required placeholder="Senior Engineer" class="w-full" />
        </AppFormField>
        <div class="grid gap-4 sm:grid-cols-2">
          <AppFormField label="Company" name="expCompany" required>
            <UInput v-model="expForm.company" required placeholder="Acme Inc." class="w-full" />
          </AppFormField>
          <AppFormField label="Period" name="expPeriod">
            <UInput v-model="expForm.period" placeholder="2022 — Present" class="w-full" />
          </AppFormField>
        </div>
        <AppFormField label="Description" name="expDesc">
          <UTextarea v-model="expForm.description" :rows="3" class="w-full" />
        </AppFormField>
        <div class="flex justify-end gap-2">
          <UButton variant="ghost" color="neutral" @click="expModalOpen = false">Cancel</UButton>
          <UButton type="submit" color="primary">Save</UButton>
        </div>
      </form>
    </AppModal>

    <!-- Education Modal -->
    <AppModal
      v-model:open="eduModalOpen"
      :title="editingEduId ? 'Edit Education' : 'Add Education'"
      size="md"
    >
      <form class="space-y-4" @submit.prevent="saveEducation">
        <AppFormField label="Degree / Certificate" name="eduDegree" required>
          <UInput
            v-model="eduForm.degree"
            required
            placeholder="B.S. Computer Science"
            class="w-full"
          />
        </AppFormField>
        <div class="grid gap-4 sm:grid-cols-2">
          <AppFormField label="Institution" name="eduInstitution" required>
            <UInput
              v-model="eduForm.institution"
              required
              placeholder="State University"
              class="w-full"
            />
          </AppFormField>
          <AppFormField label="Years" name="eduYear">
            <UInput v-model="eduForm.year" placeholder="2018 — 2022" class="w-full" />
          </AppFormField>
        </div>
        <AppFormField label="Field of Study" name="eduField">
          <UInput v-model="eduForm.field" placeholder="Software Engineering" class="w-full" />
        </AppFormField>
        <div class="flex justify-end gap-2">
          <UButton variant="ghost" color="neutral" @click="eduModalOpen = false">Cancel</UButton>
          <UButton type="submit" color="primary">Save</UButton>
        </div>
      </form>
    </AppModal>
  </div>
</template>
