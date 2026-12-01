<script setup lang="ts">
const toggleOne = ref(false)
const toggleTwo = ref(true)
const btnLoading = ref(false)
const activeGroupTab = ref('Active link')
function triggerLoading() {
  btnLoading.value = true
  setTimeout(() => {
    btnLoading.value = false
  }, 1500)
}
</script>
<template>
  <div class="space-y-6">
    <!-- Main 2-Column Showcase Grid -->
    <div class="grid gap-6 lg:grid-cols-2">
      <!-- Default Buttons -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Default Buttons</h2>
        <div class="flex flex-wrap items-center gap-2.5">
          <UButton color="primary" variant="solid">Primary</UButton>
          <UButton color="secondary" variant="solid">Secondary</UButton>
          <UButton color="success" variant="solid">Success</UButton>
          <UButton color="error" variant="solid">Danger</UButton>
          <UButton color="warning" variant="solid">Warning</UButton>
          <UButton color="info" variant="solid">Info</UButton>
          <UButton color="neutral" variant="soft">Light</UButton>
          <UButton color="neutral" variant="solid">Dark</UButton>
          <UButton color="primary" variant="link">Link</UButton>
        </div>
      </section>

      <!-- Outline Buttons -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Outline Buttons</h2>
        <div class="flex flex-wrap items-center gap-2.5">
          <UButton color="primary" variant="outline">Primary</UButton>
          <UButton color="secondary" variant="outline">Secondary</UButton>
          <UButton color="success" variant="outline">Success</UButton>
          <UButton color="error" variant="outline">Danger</UButton>
          <UButton color="warning" variant="outline">Warning</UButton>
          <UButton color="info" variant="outline">Info</UButton>
          <UButton color="neutral" variant="subtle">Light</UButton>
          <UButton color="neutral" variant="outline">Dark</UButton>
        </div>
      </section>

      <!-- Rounded Default Buttons -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Rounded Default Buttons</h2>
        <div class="flex flex-wrap items-center gap-2.5">
          <UButton color="primary" variant="solid" class="rounded-full">Primary</UButton>
          <UButton color="secondary" variant="solid" class="rounded-full">Secondary</UButton>
          <UButton color="success" variant="solid" class="rounded-full">Success</UButton>
          <UButton color="error" variant="solid" class="rounded-full">Danger</UButton>
          <UButton color="warning" variant="solid" class="rounded-full">Warning</UButton>
          <UButton color="info" variant="solid" class="rounded-full">Info</UButton>
          <UButton color="neutral" variant="soft" class="rounded-full">Light</UButton>
          <UButton color="neutral" variant="solid" class="rounded-full">Dark</UButton>
          <UButton color="primary" variant="link">Link</UButton>
        </div>
      </section>

      <!-- Rounded Outline Buttons -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Rounded Outline Buttons</h2>
        <div class="flex flex-wrap items-center gap-2.5">
          <UButton color="primary" variant="outline" class="rounded-full">Primary</UButton>
          <UButton color="secondary" variant="outline" class="rounded-full">Secondary</UButton>
          <UButton color="success" variant="outline" class="rounded-full">Success</UButton>
          <UButton color="error" variant="outline" class="rounded-full">Danger</UButton>
          <UButton color="warning" variant="outline" class="rounded-full">Warning</UButton>
          <UButton color="info" variant="outline" class="rounded-full">Info</UButton>
          <UButton color="neutral" variant="subtle" class="rounded-full">Light</UButton>
          <UButton color="neutral" variant="outline" class="rounded-full">Dark</UButton>
        </div>
      </section>

      <!-- Button Tags & Variants -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Button Tags &amp; Extra Variants</h2>
        <div class="flex flex-wrap items-center gap-2.5">
          <UButton to="#" color="primary" variant="solid">Link Tag</UButton>
          <UButton type="button" color="secondary" variant="solid">Button</UButton>
          <UButton type="submit" color="success" variant="solid">Submit</UButton>
          <UButton type="reset" color="error" variant="solid">Reset</UButton>
          <UButton color="warning" variant="soft">Soft</UButton>
          <UButton color="info" variant="ghost">Ghost</UButton>
        </div>
      </section>

      <!-- Button Sizes & Interactive States -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Button Sizes &amp; Loading</h2>
        <div class="flex flex-wrap items-center gap-2.5">
          <UButton size="lg" color="primary">Large button</UButton>
          <UButton size="lg" color="secondary">Large button</UButton>
          <UButton size="md" color="neutral" variant="outline">Medium</UButton>
          <UButton size="sm" color="success">Small button</UButton>
          <UButton size="xs" color="error">Extra small</UButton>
          <UButton
            :loading="btnLoading"
            icon="i-lucide-save"
            color="primary"
            variant="soft"
            @click="triggerLoading"
          >
            {{ btnLoading ? 'Saving...' : 'Click to Load' }}
          </UButton>
          <UButton icon="i-lucide-plus" color="primary" aria-label="Add item" />
        </div>
      </section>

      <!-- Disabled State -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Disabled State</h2>
        <div class="space-y-2.5">
          <div class="flex flex-wrap items-center gap-2.5">
            <UButton color="primary" variant="solid" disabled>Primary button</UButton>
            <UButton color="neutral" variant="solid" disabled>Button</UButton>
            <UButton color="primary" variant="outline" disabled>Primary button</UButton>
            <UButton color="neutral" variant="outline" disabled>Button</UButton>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <UButton to="#" color="primary" variant="solid" disabled>Primary link</UButton>
            <UButton to="#" color="secondary" variant="solid" disabled>Link</UButton>
            <UButton to="#" color="primary" variant="outline" disabled>Primary link</UButton>
            <UButton to="#" color="secondary" variant="outline" disabled>Link</UButton>
          </div>
        </div>
      </section>

      <!-- Block Buttons -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Block Buttons</h2>
        <div class="space-y-2.5">
          <UButton block size="lg" color="primary" variant="solid">Block level button</UButton>
          <UButton block size="sm" color="secondary" variant="solid">Block level button</UButton>
        </div>
      </section>

      <!-- Toggle States (Interactive) -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Toggle States</h2>
        <div class="space-y-2.5">
          <div class="flex flex-wrap items-center gap-2.5">
            <UButton
              :variant="toggleOne ? 'outline' : 'ghost'"
              color="neutral"
              @click="toggleOne = !toggleOne"
            >
              {{ toggleOne ? 'Active toggle button' : 'Toggle button' }}
            </UButton>
            <UButton variant="outline" color="neutral">Active toggle button</UButton>
            <UButton variant="outline" color="neutral" disabled>Disabled toggle button</UButton>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <UButton
              color="primary"
              :variant="toggleTwo ? 'solid' : 'soft'"
              @click="toggleTwo = !toggleTwo"
            >
              {{ toggleTwo ? 'Active toggle button' : 'Toggle button' }}
            </UButton>
            <UButton color="primary" variant="solid">Active toggle button</UButton>
            <UButton color="primary" variant="solid" disabled>Disabled toggle button</UButton>
          </div>
        </div>
      </section>

      <!-- Button Group -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Button Group</h2>
        <div class="flex flex-wrap items-center gap-3">
          <!-- Nuxt UI v3 uses UFieldGroup (or UButtonGroup in v2) -->
          <UFieldGroup>
            <UButton color="primary" variant="solid">Left</UButton>
            <UButton color="primary" variant="solid">Middle</UButton>
            <UButton color="primary" variant="solid">Right</UButton>
          </UFieldGroup>

          <UFieldGroup>
            <UButton
              v-for="tab in ['Active link', 'Link 1', 'Link 2']"
              :key="tab"
              color="primary"
              :variant="activeGroupTab === tab ? 'solid' : 'subtle'"
              @click="activeGroupTab = tab"
            >
              {{ tab }}
            </UButton>
          </UFieldGroup>
        </div>
      </section>
    </div>
  </div>
</template>
