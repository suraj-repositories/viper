<template>
  <main class="flex min-h-screen items-center justify-center bg-(--bg-surface) p-6">
    <div
      class="flex w-full max-w-md flex-col items-center rounded-xl border border-(--border-default) bg-(--bg-elevated) p-8 text-center"
    >
      <UIcon name="i-lucide-file-question" class="mb-3 size-8 text-primary" />
      <span class="font-mono text-xs text-(--fg-muted) uppercase">Error 404</span>
      <h1 class="mt-2 text-xl font-semibold text-(--fg-primary)">Page Not Found</h1>
      <p class="mt-2 text-sm text-(--fg-muted)">The page you requested could not be found.</p>
      <UButton to="/dashboard" class="mt-6" icon="i-lucide-home">Return to Dashboard</UButton>
    </div>
  </main>
</template>
