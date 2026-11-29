<template>
  <main class="flex min-h-screen items-center justify-center bg-(--bg-surface) p-6">
    <div
      class="w-full max-w-md rounded-xl border border-(--border-default) bg-(--bg-elevated) p-8 text-center"
    >
      <div
        class="mx-auto mb-4 flex size-12 items-center justify-center rounded-lg border border-(--border-default) bg-(--bg-surface)"
      >
        <UIcon name="i-lucide-wrench" class="size-6 text-primary" />
      </div>
      <h1 class="text-xl font-semibold tracking-tight text-(--fg-primary)">
        Scheduled Maintenance
      </h1>
      <p class="mt-2 text-sm text-(--fg-muted)">
        Viper is temporarily offline for scheduled maintenance. Please check back shortly.
      </p>
      <div class="mt-6">
        <UButton to="/auth/login" variant="outline" color="neutral">Administrator Sign In</UButton>
      </div>
    </div>
  </main>
</template>
