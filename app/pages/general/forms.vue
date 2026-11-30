<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const toast = useAppToast()

const form = reactive({
  name: 'System Administrator',
  email: 'admin@viper.local',
  password: 'Password123!',
  role: 'admin',
  publishDate: '2026-12-01',
  publishTime: '09:30',
  scheduledAt: '2026-12-05T14:00',
  dateRange: { start: '2026-12-01', end: '2026-12-15' },
  bioHtml: '<p><strong>Viper</strong> workspace administrator account.</p>',
  bioText: 'Viper workspace administrator account.',
  notes: '',
})

const touched = reactive<Record<string, boolean>>({})
const submitted = ref(false)

const roleOptions = [
  { label: 'Super Admin', value: 'super-admin' },
  { label: 'Admin', value: 'admin' },
  { label: 'Manager', value: 'manager' },
  { label: 'User', value: 'user' },
]

const errors = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}

  if (!form.name.trim()) {
    errs.name = 'Full name is required.'
  } else if (form.name.trim().length < 3) {
    errs.name = 'Full name must be at least 3 characters.'
  } else if (form.name.trim().length > 60) {
    errs.name = 'Full name cannot exceed 60 characters.'
  }

  if (!form.email.trim()) {
    errs.email = 'Email address is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errs.email = 'Please enter a valid email address.'
  }

  if (!form.password) {
    errs.password = 'Password is required.'
  } else if (form.password.length < 8) {
    errs.password = 'Password must be at least 8 characters.'
  } else if (!/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
    errs.password = 'Password must include at least one uppercase letter and one number.'
  }

  if (!form.publishDate) {
    errs.publishDate = 'Publish date is required.'
  } else if (form.publishDate < '2026-01-01') {
    errs.publishDate = 'Publish date must be in 2026 or later.'
  }

  if (!form.publishTime) {
    errs.publishTime = 'Publish time is required.'
  }

  if (!form.scheduledAt) {
    errs.scheduledAt = 'Scheduled date & time is required.'
  }

  if (form.bioText.trim().length < 10) {
    errs.bioHtml = 'Rich text description must be at least 10 characters.'
  }

  return errs
})

const isValid = computed(() => Object.keys(errors.value).length === 0)

function fieldError(name: string): string | undefined {
  if (!submitted.value && !touched[name]) return undefined
  return errors.value[name]
}

function touch(name: string) {
  touched[name] = true
}

function onSubmit() {
  submitted.value = true
  if (!isValid.value) {
    toast.error({
      title: 'Validation failed',
      description: 'Please fix the highlighted fields before submitting.',
    })
    return
  }
  toast.success({
    title: 'Form submitted successfully',
    description: `Scheduled for ${form.publishDate} at ${form.publishTime}`,
  })
}

function triggerInvalidTest() {
  form.name = 'Ab'
  form.email = 'invalid-email'
  form.password = '123'
  submitted.value = true
}
</script>

<template>
  <div class="w-full space-y-5">
    <AppPageHeader
      title="Forms"
      subtitle="Rich text editor, field/form validations, and date & time pickers."
    >
      <template #primary>
        <UButton size="xs" variant="outline" color="neutral" @click="triggerInvalidTest">
          Test Validation Errors
        </UButton>
      </template>
    </AppPageHeader>

    <UAlert
      v-if="submitted && !isValid"
      color="error"
      variant="subtle"
      icon="i-lucide-alert-circle"
      title="Form contains validation errors"
      :description="`${Object.keys(errors).length} field(s) need your attention before submission.`"
    />

    <form
      class="space-y-5 rounded-xl border border-(--border-default) bg-(--bg-surface) p-6"
      novalidate
      @submit.prevent="onSubmit"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <AppFormField label="Full Name" name="name" required :error="fieldError('name')">
          <UInput v-model="form.name" class="w-full" @blur="touch('name')" />
        </AppFormField>

        <AppFormField label="Email Address" name="email" required :error="fieldError('email')">
          <UInput v-model="form.email" type="email" class="w-full" @blur="touch('email')" />
        </AppFormField>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <AppFormField
          label="Password"
          name="password"
          required
          hint="Min 8 chars, 1 uppercase, 1 number"
          :error="fieldError('password')"
        >
          <AppPasswordInput v-model="form.password" @blur="touch('password')" />
        </AppFormField>

        <AppFormField label="Role" name="role">
          <AppSelectMenu v-model="form.role" :items="roleOptions" />
        </AppFormField>
      </div>

      <!-- Date & Time Pickers -->
      <div class="grid gap-4 sm:grid-cols-3">
        <AppFormField
          label="Date Picker"
          name="publishDate"
          required
          :error="fieldError('publishDate')"
        >
          <UInput
            v-model="form.publishDate"
            type="date"
            min="2026-01-01"
            max="2028-12-31"
            class="w-full"
            @blur="touch('publishDate')"
          />
        </AppFormField>

        <AppFormField
          label="Time Picker"
          name="publishTime"
          required
          :error="fieldError('publishTime')"
        >
          <UInput
            v-model="form.publishTime"
            type="time"
            class="w-full"
            @blur="touch('publishTime')"
          />
        </AppFormField>

        <AppFormField
          label="Combined Date & Time"
          name="scheduledAt"
          required
          :error="fieldError('scheduledAt')"
        >
          <UInput
            v-model="form.scheduledAt"
            type="datetime-local"
            min="2026-01-01T00:00"
            max="2028-12-31T23:59"
            class="w-full"
            @blur="touch('scheduledAt')"
          />
        </AppFormField>
      </div>

      <AppFormField label="Date Range" name="dateRange">
        <AppDateRangePicker v-model="form.dateRange" />
      </AppFormField>

      <!-- Rich Text Editor -->
      <AppFormField
        label="Rich Text Description"
        name="bioHtml"
        required
        :error="fieldError('bioHtml')"
      >
        <AppRichTextEditor v-model="form.bioHtml" @update:text="form.bioText = $event" />
      </AppFormField>

      <div class="rounded-lg border border-(--border-default) bg-(--bg-elevated) p-3 text-xs">
        <p class="font-medium text-(--fg-primary)">Extracted HTML Output:</p>
        <code class="mt-1 block break-all text-[11px] text-(--fg-muted)">{{ form.bioHtml }}</code>
      </div>

      <AppFormField label="Notes" name="notes">
        <UTextarea v-model="form.notes" placeholder="Optional notes..." class="w-full" />
      </AppFormField>

      <div class="flex items-center justify-between border-t border-(--border-default) pt-4">
        <span class="text-xs text-(--fg-muted)">
          Status:
          <strong :class="isValid ? 'text-emerald-500' : 'text-rose-500'">
            {{ isValid ? 'Valid' : 'Has errors' }}
          </strong>
        </span>
        <UButton type="submit" color="primary">Submit Form</UButton>
      </div>
    </form>
  </div>
</template>
