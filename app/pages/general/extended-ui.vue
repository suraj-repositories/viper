<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const toast = useAppToast()
const confirmOpen = ref(false)
const paletteOpen = ref(false)

function handleConfirmAction() {
  confirmOpen.value = false
  toast.success({ title: 'Confirmed action' })
}
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader
      title="Extended UI"
      subtitle="Interactive toasts, confirmation dialogs, command palette, and theme switcher."
    />

    <div class="grid gap-5 lg:grid-cols-2">
      <div class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <h3 class="text-sm font-semibold">Toast Notifications</h3>
        <div class="flex flex-wrap gap-2">
          <UButton
            size="sm"
            color="success"
            variant="soft"
            @click="toast.success({ title: 'Changes saved successfully' })"
          >
            Success Toast
          </UButton>
          <UButton
            size="sm"
            color="warning"
            variant="soft"
            @click="toast.warning({ title: 'Session expires in 5 minutes' })"
          >
            Warning Toast
          </UButton>
          <UButton
            size="sm"
            color="error"
            variant="soft"
            @click="toast.error({ title: 'Failed to connect to SMTP host' })"
          >
            Error Toast
          </UButton>
          <UButton
            size="sm"
            color="neutral"
            variant="soft"
            @click="toast.info({ title: 'New update available' })"
          >
            Info Toast
          </UButton>
        </div>
      </div>

      <div class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5">
        <h3 class="text-sm font-semibold">Confirm Dialog & Command Palette</h3>
        <div class="flex flex-wrap items-center gap-2">
          <UButton size="sm" color="error" variant="outline" @click="confirmOpen = true">
            Open Confirm Dialog
          </UButton>
          <UButton size="sm" color="primary" icon="i-lucide-command" @click="paletteOpen = true">
            Open Command Palette
          </UButton>
          <AppThemeSelector />
        </div>
      </div>
    </div>

    <AppConfirmDialog
      v-model:open="confirmOpen"
      title="Delete Sample Resource?"
      description="This is a demonstration confirmation dialog with destructive styling."
      confirm-label="Confirm"
      destructive
      @confirm="handleConfirmAction"
    />

    <AppCommandPalette v-model:open="paletteOpen" />
  </div>
</template>
