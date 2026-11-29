<script setup lang="ts">
import { THEME_PALETTES } from '#shared/constants/themes'

definePageMeta({
  layout: 'dashboard',
  middleware: 'permission',
  permission: 'settings:manage',
})

const toast = useAppToast()

const [{ data: settingsRes }, { data: rolesRes }] = await Promise.all([
  useFetch<{ success: boolean; data: Record<string, unknown> }>('/api/settings'),
  useFetch<{ success: boolean; data: Array<{ name: string; slug: string }> }>('/api/roles'),
])

const form = reactive({
  appName: String(settingsRes.value?.data['app.name'] ?? 'Viper'),
  logoUrl: (settingsRes.value?.data['app.logoUrl'] as string | null) ?? null,
  faviconUrl: (settingsRes.value?.data['app.faviconUrl'] as string | null) ?? null,
  allowRegistration: Boolean(settingsRes.value?.data['app.allowRegistration'] ?? true),
  requireEmailVerification: Boolean(
    settingsRes.value?.data['app.requireEmailVerification'] ?? true,
  ),
  defaultRole: String(settingsRes.value?.data['app.defaultRole'] ?? 'user'),
  defaultTheme: String(settingsRes.value?.data['app.defaultTheme'] ?? 'Monochrome'),
  maintenanceMode: Boolean(settingsRes.value?.data['app.maintenanceMode'] ?? false),
})

const saving = ref(false)
const testEmailTo = ref('')
const sendingTest = ref(false)

const roleOptions = computed(() =>
  (rolesRes.value?.data ?? []).map((r) => ({ label: r.name, value: r.slug })),
)

const themeOptions = THEME_PALETTES.map((p) => ({ label: p.name, value: p.name }))

async function saveSettings() {
  saving.value = true
  try {
    await $fetch('/api/settings', {
      method: 'PATCH',
      body: {
        'app.name': form.appName,
        'app.logoUrl': form.logoUrl,
        'app.faviconUrl': form.faviconUrl,
        'app.allowRegistration': form.allowRegistration,
        'app.requireEmailVerification': form.requireEmailVerification,
        'app.defaultRole': form.defaultRole,
        'app.defaultTheme': form.defaultTheme,
        'app.maintenanceMode': form.maintenanceMode,
      },
    })
    toast.success({ title: 'Application settings saved' })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    toast.error({ title: fetchErr?.data?.error?.message || 'Failed to save settings' })
  } finally {
    saving.value = false
  }
}

async function sendTestEmail() {
  sendingTest.value = true
  try {
    const res = await $fetch<{ success: boolean; data: { sentTo: string } }>(
      '/api/settings/test-email',
      {
        method: 'POST',
        body: testEmailTo.value ? { to: testEmailTo.value } : {},
      },
    )
    toast.success({ title: `Test email sent to ${res.data.sentTo}` })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    toast.error({ title: fetchErr?.data?.error?.message || 'SMTP test failed' })
  } finally {
    sendingTest.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-6">
    <AppPageHeader
      title="Application Settings"
      subtitle="Configure global branding, registration, defaults, SMTP, and maintenance mode."
    />

    <form class="space-y-6" @submit.prevent="saveSettings">
      <!-- Branding -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-6 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Branding</h2>
        <AppFormField label="Application Name" name="appName" required>
          <UInput v-model="form.appName" required class="w-full max-w-sm" />
        </AppFormField>

        <div class="grid gap-6 sm:grid-cols-2">
          <AppFormField label="Logo" name="logo">
            <AppAvatarUpload v-model="form.logoUrl" :name="form.appName" :output-size="128" />
          </AppFormField>

          <AppFormField label="Favicon" name="favicon">
            <AppAvatarUpload v-model="form.faviconUrl" :name="form.appName" :output-size="64" />
          </AppFormField>
        </div>
      </section>

      <!-- Registration & Defaults -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-6 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Registration &amp; Defaults</h2>

        <div class="flex items-center justify-between py-2">
          <div>
            <p class="text-sm font-medium text-(--fg-primary)">Allow Public Registration</p>
            <p class="text-xs text-(--fg-muted)">
              Enable or disable new user signups on /auth/register.
            </p>
          </div>
          <USwitch v-model="form.allowRegistration" />
        </div>

        <div class="flex items-center justify-between border-t border-(--border-default) py-3">
          <div>
            <p class="text-sm font-medium text-(--fg-primary)">Require Email Verification</p>
            <p class="text-xs text-(--fg-muted)">
              Require users to verify their email before activation.
            </p>
          </div>
          <USwitch v-model="form.requireEmailVerification" />
        </div>

        <div class="grid gap-4 border-t border-(--border-default) pt-4 sm:grid-cols-2">
          <AppFormField label="Default User Role" name="defaultRole">
            <AppSelectMenu v-model="form.defaultRole" :items="roleOptions" />
          </AppFormField>

          <AppFormField label="Default Theme" name="defaultTheme">
            <AppSelectMenu v-model="form.defaultTheme" :items="themeOptions" />
          </AppFormField>
        </div>
      </section>

      <!-- Maintenance Mode -->
      <section
        class="flex items-center justify-between rounded-xl border border-(--border-default) bg-(--bg-surface) p-6"
      >
        <div>
          <p class="text-sm font-semibold text-(--fg-primary)">Maintenance Mode</p>
          <p class="text-xs text-(--fg-muted)">
            Redirect public traffic to /maintenance while keeping admin APIs accessible.
          </p>
        </div>
        <USwitch v-model="form.maintenanceMode" />
      </section>

      <div class="flex justify-end">
        <UButton type="submit" :loading="saving">Save Application Settings</UButton>
      </div>
    </form>

    <!-- SMTP Test -->
    <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-6 space-y-3">
      <h2 class="text-sm font-semibold text-(--fg-primary)">SMTP / Email Test</h2>
      <p class="text-xs text-(--fg-muted)">
        Send a test email using the configured Nodemailer SMTP environment variables.
      </p>
      <div class="flex flex-wrap items-center gap-2">
        <UInput
          v-model="testEmailTo"
          type="email"
          placeholder="Leave blank to send to your email"
          class="w-full sm:w-72"
        />
        <UButton
          variant="outline"
          color="neutral"
          icon="i-lucide-send"
          :loading="sendingTest"
          @click="sendTestEmail"
        >
          Send Test Email
        </UButton>
      </div>
    </section>
  </div>
</template>
