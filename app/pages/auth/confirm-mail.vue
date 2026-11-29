<script setup lang="ts">
definePageMeta({
  layout: false,
})
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-(--bg-surface) p-4">
    <div
      class="w-full max-w-md space-y-5 rounded-xl border border-(--border-default) bg-(--bg-elevated) p-6 text-center shadow-sm"
    >
      <div
        class="mx-auto flex size-12 items-center justify-center rounded-full border border-(--border-default) bg-(--bg-surface)"
      >
        <UIcon name="i-lucide-mail-check" class="text-primary size-6" />
      </div>

      <div class="space-y-1.5">
        <h1 class="text-lg font-semibold">Check Your Inbox</h1>
        <p class="text-xs leading-relaxed text-(--fg-muted)">
          We have sent a confirmation email with an activation link. Please check your inbox and
          follow the instructions to confirm your email address.
        </p>
      </div>

      <div class="flex flex-col gap-2 pt-2">
        <UButton to="/dashboard" color="primary" block>Back to Dashboard</UButton>
        <UButton to="/auth/login" variant="ghost" color="neutral" block>Return to Log In</UButton>
      </div>
    </div>
  </div>
</template>
