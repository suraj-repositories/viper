<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const authStore = useAuthStore()
const toast = useAppToast()

// 1. Change Password
const pwdForm = reactive({ currentPassword: '', newPassword: '', confirmPassword: '' })
const changingPwd = ref(false)

async function handleChangePassword() {
  if (pwdForm.newPassword !== pwdForm.confirmPassword) {
    toast.error({ title: 'New passwords do not match' })
    return
  }
  changingPwd.value = true
  try {
    await $fetch('/api/auth/change-password', {
      method: 'POST',
      body: { currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword },
    })
    pwdForm.currentPassword = ''
    pwdForm.newPassword = ''
    pwdForm.confirmPassword = ''
    toast.success({ title: 'Password updated' })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    toast.error({ title: fetchErr?.data?.error?.message || 'Failed to update password' })
  } finally {
    changingPwd.value = false
  }
}

// 2. Two-Factor Authentication
const twoFaModalOpen = ref(false)
const twoFaSetupData = ref<{ qrCodeDataUrl: string; secret: string } | null>(null)
const twoFaCode = ref('')
const twoFaRecoveryCodes = ref<string[]>([])
const twoFaLoading = ref(false)

const disable2faOpen = ref(false)
const disable2faPassword = ref('')
const disabling2fa = ref(false)

async function startTwoFactorSetup() {
  twoFaLoading.value = true
  twoFaRecoveryCodes.value = []
  twoFaCode.value = ''
  try {
    const res = await $fetch<{ success: boolean; data: { qrCodeDataUrl: string; secret: string } }>(
      '/api/auth/2fa/setup',
      { method: 'POST' },
    )
    twoFaSetupData.value = res.data
    twoFaModalOpen.value = true
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    toast.error({ title: fetchErr?.data?.error?.message || 'Unable to start 2FA setup' })
  } finally {
    twoFaLoading.value = false
  }
}

async function enableTwoFactor() {
  twoFaLoading.value = true
  try {
    const res = await $fetch<{ success: boolean; data: { recoveryCodes: string[] } }>(
      '/api/auth/2fa/enable',
      { method: 'POST', body: { code: twoFaCode.value } },
    )
    twoFaRecoveryCodes.value = res.data.recoveryCodes
    await authStore.fetchMe(true)
    toast.success({ title: 'Two-factor authentication enabled' })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    toast.error({ title: fetchErr?.data?.error?.message || 'Invalid code' })
  } finally {
    twoFaLoading.value = false
  }
}

function downloadRecoveryCodes() {
  if (import.meta.server || twoFaRecoveryCodes.value.length === 0) return
  const blob = new Blob([twoFaRecoveryCodes.value.join('\n')], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', 'viper-recovery-codes.txt')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

async function confirmDisable2fa() {
  disabling2fa.value = true
  try {
    await $fetch('/api/auth/2fa/disable', {
      method: 'POST',
      body: { password: disable2faPassword.value },
    })
    disable2faOpen.value = false
    disable2faPassword.value = ''
    await authStore.fetchMe(true)
    toast.success({ title: 'Two-factor authentication disabled' })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    toast.error({ title: fetchErr?.data?.error?.message || 'Incorrect password' })
  } finally {
    disabling2fa.value = false
  }
}

// 3. Connected OAuth Accounts
const { data: oauthRes, refresh: refreshOAuth } = await useFetch<{
  success: boolean
  data: Array<{ id: string; provider: string }>
}>('/api/account/oauth')

const connectedProviders = computed(
  () => new Set((oauthRes.value?.data ?? []).map((a) => a.provider)),
)

async function unlinkOAuth(provider: 'google' | 'github') {
  await $fetch(`/api/account/oauth/${provider}`, { method: 'DELETE' })
  await refreshOAuth()
  toast.success({ title: `${provider} account unlinked` })
}

// 4. Active Sessions
const { data: sessionsRes, refresh: refreshSessions } = await useFetch<{
  success: boolean
  data: Array<{
    id: string
    ipAddress?: string | null
    deviceName?: string | null
    lastActiveAt: string
    isCurrent: boolean
  }>
}>('/api/auth/sessions')

async function revokeSession(id: string) {
  await $fetch(`/api/auth/sessions/${id}`, { method: 'DELETE' })
  await refreshSessions()
  toast.success({ title: 'Session revoked' })
}

async function logoutAllSessions() {
  await $fetch('/api/auth/logout-all', { method: 'POST' })
  authStore.clear()
  await navigateTo('/auth/login')
}

// 5. Danger Zone
const deactivateOpen = ref(false)
const deactivating = ref(false)
const deleteOpen = ref(false)
const deletePassword = ref('')
const deleting = ref(false)

async function confirmDeactivate() {
  deactivating.value = true
  try {
    await $fetch('/api/auth/deactivate', { method: 'POST' })
    authStore.clear()
    await navigateTo('/auth/login')
  } finally {
    deactivating.value = false
  }
}

async function confirmDeleteAccount() {
  deleting.value = true
  try {
    await $fetch('/api/auth/account', {
      method: 'DELETE',
      body: { password: deletePassword.value, hardDelete: false },
    })
    authStore.clear()
    await navigateTo('/auth/login')
  } catch (err: unknown) {
    const fetchErr = err as { data?: { error?: { message?: string } } }
    toast.error({ title: fetchErr?.data?.error?.message || 'Unable to delete account' })
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-6">
    <AppPageHeader
      title="Security Settings"
      subtitle="Manage your password, two-factor authentication, connected accounts, and active sessions."
    />

    <!-- Change Password -->
    <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-6">
      <h2 class="text-sm font-semibold text-(--fg-primary)">Change Password</h2>
      <form class="mt-4 grid gap-4 sm:grid-cols-3" @submit.prevent="handleChangePassword">
        <AppFormField label="Current Password" name="currentPassword" required>
          <AppPasswordInput v-model="pwdForm.currentPassword" required />
        </AppFormField>
        <AppFormField label="New Password" name="newPassword" required>
          <AppPasswordInput v-model="pwdForm.newPassword" autocomplete="new-password" required />
        </AppFormField>
        <AppFormField label="Confirm Password" name="confirmPassword" required>
          <AppPasswordInput
            v-model="pwdForm.confirmPassword"
            autocomplete="new-password"
            required
          />
        </AppFormField>
        <div class="sm:col-span-3 flex justify-end">
          <UButton type="submit" :loading="changingPwd">Update Password</UButton>
        </div>
      </form>
    </section>

    <!-- Two-Factor Authentication -->
    <section
      class="flex flex-col justify-between gap-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-6 sm:flex-row sm:items-center"
    >
      <div>
        <div class="flex items-center gap-2">
          <h2 class="text-sm font-semibold text-(--fg-primary)">
            Two-Factor Authentication (TOTP)
          </h2>
          <AppStatusBadge :status="authStore.user?.twoFactorEnabled ? 'active' : 'inactive'" />
        </div>
        <p class="mt-1 text-xs text-(--fg-muted)">
          Add an extra layer of security using an authenticator app and recovery codes.
        </p>
      </div>

      <div>
        <UButton
          v-if="!authStore.user?.twoFactorEnabled"
          icon="i-lucide-shield-plus"
          :loading="twoFaLoading"
          @click="startTwoFactorSetup"
        >
          Enable 2FA
        </UButton>
        <UButton
          v-else
          color="error"
          variant="outline"
          icon="i-lucide-shield-off"
          @click="disable2faOpen = true"
        >
          Disable 2FA
        </UButton>
      </div>
    </section>

    <!-- Connected OAuth Accounts -->
    <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-6 space-y-4">
      <h2 class="text-sm font-semibold text-(--fg-primary)">Connected Accounts</h2>
      <div class="grid gap-3 sm:grid-cols-2">
        <div
          v-for="provider in ['google', 'github'] as const"
          :key="provider"
          class="flex items-center justify-between rounded-lg border border-(--border-default) bg-(--bg-elevated) p-4"
        >
          <div class="flex items-center gap-3">
            <UIcon
              :name="provider === 'google' ? 'i-lucide-globe' : 'i-lucide-github'"
              class="size-5 text-(--fg-primary)"
            />
            <div>
              <p class="text-sm font-medium capitalize text-(--fg-primary)">{{ provider }}</p>
              <p class="text-xs text-(--fg-muted)">
                {{ connectedProviders.has(provider) ? 'Connected' : 'Not connected' }}
              </p>
            </div>
          </div>

          <UButton
            v-if="connectedProviders.has(provider)"
            size="xs"
            variant="outline"
            color="error"
            @click="unlinkOAuth(provider)"
          >
            Unlink
          </UButton>
          <UButton
            v-else
            :to="`/api/auth/oauth/${provider}`"
            external
            size="xs"
            variant="outline"
            color="neutral"
          >
            Connect
          </UButton>
        </div>
      </div>
    </section>

    <!-- Active Sessions -->
    <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-6 space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-sm font-semibold text-(--fg-primary)">Active Sessions</h2>
          <p class="text-xs text-(--fg-muted)">Devices currently signed in to your account.</p>
        </div>
        <UButton size="xs" variant="outline" color="error" @click="logoutAllSessions">
          Log out all devices
        </UButton>
      </div>

      <ul class="divide-y divide-(--border-default)">
        <li
          v-for="sess in sessionsRes?.data ?? []"
          :key="sess.id"
          class="flex items-center justify-between py-3 text-xs"
        >
          <div>
            <div class="flex items-center gap-2">
              <span class="font-medium text-(--fg-primary)">
                {{ sess.deviceName || 'Web Browser' }}
              </span>
              <UBadge v-if="sess.isCurrent" color="success" variant="subtle" size="xs">
                Current
              </UBadge>
            </div>
            <p class="mt-0.5 font-mono text-(--fg-muted)">
              {{ sess.ipAddress || 'Unknown IP' }} · Last active
              {{ new Date(sess.lastActiveAt).toLocaleString() }}
            </p>
          </div>
          <UButton
            v-if="!sess.isCurrent"
            size="xs"
            variant="ghost"
            color="error"
            @click="revokeSession(sess.id)"
          >
            Revoke
          </UButton>
        </li>
      </ul>
    </section>

    <!-- Danger Zone -->
    <section
      class="rounded-xl border border-(--status-error)/30 bg-(--status-error-bg) p-6 space-y-4"
    >
      <h2 class="text-sm font-semibold text-(--status-error)">Danger Zone</h2>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-sm font-medium text-(--fg-primary)">Deactivate or Delete Account</p>
          <p class="text-xs text-(--fg-muted)">
            Deactivating suspends your account; deleting schedules permanent removal.
          </p>
        </div>
        <div class="flex items-center gap-2">
          <UButton size="xs" variant="outline" color="neutral" @click="deactivateOpen = true">
            Deactivate
          </UButton>
          <UButton size="xs" color="error" @click="deleteOpen = true">Delete Account</UButton>
        </div>
      </div>
    </section>

    <!-- 2FA Setup Modal -->
    <AppModal
      v-model:open="twoFaModalOpen"
      title="Set Up Two-Factor Authentication"
      description="Scan the QR code with your authenticator app and enter the 6-digit code."
    >
      <div v-if="twoFaRecoveryCodes.length > 0" class="space-y-4">
        <UAlert
          color="success"
          variant="subtle"
          title="Save your recovery codes"
          description="Each code can only be used once if you lose access to your authenticator."
        />
        <div
          class="grid grid-cols-2 gap-2 rounded-lg border border-(--border-default) bg-(--bg-elevated) p-3 font-mono text-xs"
        >
          <span v-for="code in twoFaRecoveryCodes" :key="code">{{ code }}</span>
        </div>
        <div class="flex justify-end gap-2">
          <UButton
            variant="outline"
            color="neutral"
            icon="i-lucide-download"
            @click="downloadRecoveryCodes"
          >
            Download Codes
          </UButton>
          <UButton @click="twoFaModalOpen = false">Done</UButton>
        </div>
      </div>

      <div v-else-if="twoFaSetupData" class="space-y-4">
        <div class="flex justify-center">
          <img
            :src="twoFaSetupData.qrCodeDataUrl"
            alt="TOTP QR Code"
            class="size-44 rounded-lg border border-(--border-default) bg-white p-2"
          />
        </div>
        <p class="text-center font-mono text-xs text-(--fg-muted)">
          Manual key: {{ twoFaSetupData.secret }}
        </p>
        <form class="space-y-3" @submit.prevent="enableTwoFactor">
          <AppFormField label="6-Digit Verification Code" name="twoFaCode" required>
            <UInput
              v-model="twoFaCode"
              placeholder="123456"
              maxlength="6"
              class="w-full font-mono"
              required
            />
          </AppFormField>
          <UButton type="submit" block :loading="twoFaLoading">Verify &amp; Enable</UButton>
        </form>
      </div>
    </AppModal>

    <!-- Disable 2FA Modal -->
    <AppModal
      v-model:open="disable2faOpen"
      title="Disable Two-Factor Authentication"
      description="Confirm your password to disable 2FA."
      size="sm"
    >
      <form class="space-y-4" @submit.prevent="confirmDisable2fa">
        <AppFormField label="Password" name="password" required>
          <AppPasswordInput v-model="disable2faPassword" required />
        </AppFormField>
        <div class="flex justify-end gap-2">
          <UButton variant="outline" color="neutral" @click="disable2faOpen = false"
            >Cancel</UButton
          >
          <UButton type="submit" color="error" :loading="disabling2fa">Disable 2FA</UButton>
        </div>
      </form>
    </AppModal>

    <!-- Deactivate Confirm -->
    <AppConfirmDialog
      v-model:open="deactivateOpen"
      variant="destructive"
      title="Deactivate Account"
      description="Your account will be suspended and all active sessions will be signed out."
      confirm-label="Deactivate"
      :loading="deactivating"
      @confirm="confirmDeactivate"
    />

    <!-- Delete Account Modal -->
    <AppModal
      v-model:open="deleteOpen"
      title="Delete Account"
      description="Enter your password to permanently delete your account."
      size="sm"
    >
      <form class="space-y-4" @submit.prevent="confirmDeleteAccount">
        <AppFormField label="Password" name="deletePassword" required>
          <AppPasswordInput v-model="deletePassword" required />
        </AppFormField>
        <div class="flex justify-end gap-2">
          <UButton variant="outline" color="neutral" @click="deleteOpen = false">Cancel</UButton>
          <UButton type="submit" color="error" :loading="deleting">Delete Account</UButton>
        </div>
      </form>
    </AppModal>
  </div>
</template>
