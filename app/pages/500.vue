<template>
  <main class="flex min-h-screen items-center justify-center bg-(--bg-surface) p-6">
    <div
      class="flex w-full max-w-md flex-col items-center rounded-xl border border-(--border-default) bg-(--bg-elevated) p-8 text-center"
    >
      <UIcon name="i-lucide-server-crash" class="mb-3 size-8 text-(--status-error)" />
      <span class="font-mono text-xs text-(--fg-muted) uppercase">Error 500</span>
      <h1 class="mt-2 text-xl font-semibold text-(--fg-primary)">Server Error</h1>
      <p class="mt-2 text-sm text-(--fg-muted)">
        Something went wrong on our end. Please try again shortly.
      </p>
      <UButton to="/dashboard" class="mt-6" icon="i-lucide-refresh-cw">Try Again</UButton>
    </div>
  </main>
</template>
