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
  notes: '',
  dateRange: { start: '', end: '' },
})

const roleOptions = [
  { label: 'Super Admin', value: 'super-admin' },
  { label: 'Admin', value: 'admin' },
  { label: 'Manager', value: 'manager' },
  { label: 'User', value: 'user' },
]

function onSubmit() {
  toast.success({ title: 'Form submitted successfully' })
}
</script>

<template>
  <div class="w-full space-y-5">
    <AppPageHeader
      title="Forms"
      subtitle="Reusable form controls, validation wrappers, password visibility toggles, and uploads."
    />

    <form
      class="space-y-5 rounded-xl border border-(--border-default) bg-(--bg-surface) p-6"
      @submit.prevent="onSubmit"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <AppFormField label="Full Name" name="name" required>
          <UInput v-model="form.name" required class="w-full" />
        </AppFormField>

        <AppFormField label="Email Address" name="email" required>
          <UInput v-model="form.email" type="email" required class="w-full" />
        </AppFormField>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <AppFormField label="Password" name="password" hint="Includes visibility toggle">
          <AppPasswordInput v-model="form.password" />
        </AppFormField>

        <AppFormField label="Role" name="role">
          <AppSelectMenu v-model="form.role" :items="roleOptions" />
        </AppFormField>
      </div>

      <AppFormField label="Date Range" name="dateRange">
        <AppDateRangePicker v-model="form.dateRange" />
      </AppFormField>

      <AppFormField label="Notes" name="notes">
        <UTextarea v-model="form.notes" placeholder="Optional notes..." class="w-full" />
      </AppFormField>

      <div class="flex justify-end border-t border-(--border-default) pt-4">
        <UButton type="submit" color="primary">Submit Form</UButton>
      </div>
    </form>
  </div>
</template>
