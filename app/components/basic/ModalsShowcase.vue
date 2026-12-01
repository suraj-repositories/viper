<script setup lang="ts">
type ModalVariant =
  | 'default'
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | 'fullscreen'
  | 'centered'
  | 'overlay'
  | 'grid'
  | 'static'
  | 'scrollable'

// Preserved size modal state
const modalOpen = ref(false)
const modalSize = ref<'sm' | 'md' | 'lg'>('md')

function openSizedModal(size: 'sm' | 'md' | 'lg') {
  modalSize.value = size
  modalOpen.value = true
}

// Active demo state for all image modal variants
const activeVariant = ref<ModalVariant>('default')
const demoModalOpen = ref(false)
const firstChainModalOpen = ref(false)
const secondChainModalOpen = ref(false)
const tooltipDemoOpen = ref(false)
const popoverDemoOpen = ref(false)
const responsiveBreakpoint = ref<'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'always'>('always')

function openVariant(variant: ModalVariant) {
  activeVariant.value = variant
  if (variant === 'sm' || variant === 'md' || variant === 'lg') {
    modalSize.value = variant
  }
  demoModalOpen.value = true
}

function openFullscreenBelow(bp: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'always') {
  responsiveBreakpoint.value = bp
  activeVariant.value = 'fullscreen'
  demoModalOpen.value = true
}

function openNextChainedModal() {
  firstChainModalOpen.value = false
  nextTick(() => {
    secondChainModalOpen.value = true
  })
}

function openPrevChainedModal() {
  secondChainModalOpen.value = false
  nextTick(() => {
    firstChainModalOpen.value = true
  })
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  if (secondChainModalOpen.value) {
    secondChainModalOpen.value = false
  } else if (firstChainModalOpen.value) {
    firstChainModalOpen.value = false
  } else if (demoModalOpen.value && activeVariant.value !== 'static') {
    demoModalOpen.value = false
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))

const isFullViewport = computed(
  () => activeVariant.value === 'fullscreen' && responsiveBreakpoint.value === 'always',
)

const modalPanelClass = computed(() => {
  if (activeVariant.value === 'fullscreen') {
    switch (responsiveBreakpoint.value) {
      case 'always':
        return 'w-screen h-screen max-w-none rounded-none'
      case 'sm':
        return 'max-sm:w-screen max-sm:h-screen max-sm:max-w-none max-sm:rounded-none w-full max-w-lg rounded-xl'
      case 'md':
        return 'max-md:w-screen max-md:h-screen max-md:max-w-none max-md:rounded-none w-full max-w-lg rounded-xl'
      case 'lg':
        return 'max-lg:w-screen max-lg:h-screen max-lg:max-w-none max-lg:rounded-none w-full max-w-lg rounded-xl'
      case 'xl':
        return 'max-xl:w-screen max-xl:h-screen max-xl:max-w-none max-xl:rounded-none w-full max-w-lg rounded-xl'
      case '2xl':
        return 'max-2xl:w-screen max-2xl:h-screen max-2xl:max-w-none max-2xl:rounded-none w-full max-w-lg rounded-xl'
    }
  }
  if (activeVariant.value === 'sm') return 'w-full max-w-sm rounded-xl'
  if (activeVariant.value === 'lg') return 'w-full max-w-2xl rounded-xl'
  if (activeVariant.value === 'xl') return 'w-full max-w-4xl rounded-xl'
  return 'w-full max-w-lg rounded-xl'
})

const modalTitle = computed(() => {
  switch (activeVariant.value) {
    case 'sm':
      return 'Small Modal'
    case 'md':
      return 'Medium Modal'
    case 'lg':
      return 'Large Modal'
    case 'xl':
      return 'Extra Large Modal'
    case 'fullscreen':
      return responsiveBreakpoint.value === 'always'
        ? 'Fullscreen Modal'
        : `Fullscreen Below ${responsiveBreakpoint.value}`
    case 'centered':
      return 'Vertically Centered Modal'
    case 'overlay':
      return 'Tooltips and Popovers in Modal'
    case 'grid':
      return 'Grids in Modal'
    case 'static':
      return 'Static Backdrop Modal'
    case 'scrollable':
      return 'Scrollable Modal'
    default:
      return 'Default Modal'
  }
})
</script>

<template>
  <div class="space-y-6">
    <!-- Preserved Size Variants Card -->
    <div
      class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 shadow-xs"
    >
      <h2 class="text-sm font-semibold text-(--fg-primary)">Modal Size Variants</h2>
      <div class="flex flex-wrap gap-2">
        <UButton size="sm" @click="openSizedModal('sm')">Small Modal (sm)</UButton>
        <UButton size="sm" variant="outline" color="neutral" @click="openSizedModal('md')">
          Medium Modal (md)
        </UButton>
        <UButton size="sm" variant="outline" color="neutral" @click="openSizedModal('lg')">
          Large Modal (lg)
        </UButton>
      </div>
      <AppModal
        v-model:open="modalOpen"
        :title="`Sample ${modalSize.toUpperCase()} Modal`"
        description="Includes backdrop click handling, Escape key close, and focus management."
        :size="modalSize"
      >
        <p class="text-xs text-(--fg-secondary)">
          This modal is rendered at size <strong>{{ modalSize }}</strong>.
        </p>
      </AppModal>
    </div>

    <!-- 2-Column Showcase Grid Matching Image -->
    <div class="grid gap-6 lg:grid-cols-2">
      <!-- 1. Default Modals -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Default Modals</h2>
        </div>
        <div class="p-5">
          <UButton color="primary" size="sm" @click="openVariant('default')">
            Standard Modal
          </UButton>
        </div>
      </div>

      <!-- 2. Optional sizes -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Optional sizes</h2>
        </div>
        <div class="flex flex-wrap gap-2 p-5">
          <UButton color="primary" size="sm" @click="openFullscreenBelow('always')">
            Fullscreen Modal
          </UButton>
          <UButton color="info" size="sm" @click="openVariant('xl')"> Extra Large Modal </UButton>
          <UButton color="success" size="sm" @click="openVariant('lg')"> Large Modal </UButton>
          <UButton color="error" size="sm" @click="openVariant('sm')"> Small Modal </UButton>
        </div>
      </div>

      <!-- 3. Toggle Between Modals -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Toggle Between Modals</h2>
        </div>
        <div class="p-5">
          <UButton color="primary" size="sm" @click="firstChainModalOpen = true">
            Open First modal
          </UButton>
        </div>
      </div>

      <!-- 4. Vertically Centered Modal -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Vertically Centered Modal</h2>
        </div>
        <div class="p-5">
          <UButton color="primary" size="sm" @click="openVariant('centered')">
            Center Modal
          </UButton>
        </div>
      </div>

      <!-- 5. Tooltips and Popovers -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Tooltips and Popovers</h2>
        </div>
        <div class="p-5">
          <UButton color="primary" size="sm" @click="openVariant('overlay')">
            Launch Demo Modal
          </UButton>
        </div>
      </div>

      <!-- 6. Grids in Modals -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Grids in Modals</h2>
        </div>
        <div class="p-5">
          <UButton color="primary" size="sm" @click="openVariant('grid')">
            Launch Demo Modal
          </UButton>
        </div>
      </div>

      <!-- 7. Fullscreen Modal -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Fullscreen Modal</h2>
        </div>
        <div class="flex flex-wrap gap-2 p-5">
          <UButton color="primary" size="sm" @click="openFullscreenBelow('always')">
            Full Screen
          </UButton>
          <UButton color="secondary" size="sm" @click="openFullscreenBelow('sm')">
            Full Screen Below sm
          </UButton>
          <UButton color="success" size="sm" @click="openFullscreenBelow('md')">
            Full Screen Below md
          </UButton>
          <UButton color="error" size="sm" @click="openFullscreenBelow('lg')">
            Full Screen Below lg
          </UButton>
          <UButton color="warning" size="sm" @click="openFullscreenBelow('xl')">
            Full Screen Below xl
          </UButton>
          <UButton color="info" size="sm" @click="openFullscreenBelow('2xl')">
            Full Screen Below xxl
          </UButton>
        </div>
      </div>

      <!-- 8. Static Backdrop Modal -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Static Backdrop Modal</h2>
        </div>
        <div class="p-5">
          <UButton color="primary" size="sm" @click="openVariant('static')">
            Static Backdrop
          </UButton>
        </div>
      </div>

      <!-- 9. Scrolling Modal -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Scrolling Modal</h2>
        </div>
        <div class="p-5">
          <UButton color="primary" size="sm" @click="openVariant('scrollable')">
            Scrollable modal
          </UButton>
        </div>
      </div>
    </div>

    <!-- Main Interactive Demo Modal Dialog -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="demoModalOpen"
          class="fixed inset-0 z-50 flex"
          :class="[
            isFullViewport ? 'p-0' : 'p-4',
            activeVariant === 'centered' && !isFullViewport
              ? 'items-center justify-center'
              : !isFullViewport
                ? 'items-start justify-center pt-12'
                : '',
          ]"
          @click.self="activeVariant !== 'static' && (demoModalOpen = false)"
        >
          <!-- Soft Backdrop Matching AppModal -->
          <div
            class="fixed inset-0 bg-slate-900/20 backdrop-blur-[1px]"
            @click="activeVariant !== 'static' && (demoModalOpen = false)"
          />

          <!-- Pop-in/out Dialog Panel -->
          <Transition
            appear
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0 scale-95 translate-y-1"
            enter-to-class="opacity-100 scale-100 translate-y-0"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100 scale-100 translate-y-0"
            leave-to-class="opacity-0 scale-95 translate-y-1"
          >
            <div
              class="relative z-10 flex flex-col overflow-hidden border border-(--border-default) bg-(--bg-surface) shadow-2xl"
              :class="[modalPanelClass, activeVariant === 'scrollable' ? 'max-h-[80vh]' : '']"
            >
              <!-- Header -->
              <div
                class="flex items-center justify-between border-b border-(--border-default) px-5 py-3.5"
              >
                <h3 class="text-sm font-semibold text-(--fg-primary)">{{ modalTitle }}</h3>
                <button
                  type="button"
                  class="rounded-md p-1 text-(--fg-muted) transition hover:bg-(--bg-elevated) hover:text-(--fg-primary)"
                  @click="demoModalOpen = false"
                >
                  <UIcon name="i-lucide-x" class="size-4" />
                </button>
              </div>

              <!-- Body -->
              <div
                class="space-y-3 p-5 text-xs text-(--fg-secondary)"
                :class="[
                  activeVariant === 'scrollable' ? 'overflow-y-auto' : '',
                  isFullViewport ? 'flex-1' : '',
                ]"
              >
                <!-- Tooltips and Popovers inside Modal -->
                <template v-if="activeVariant === 'overlay'">
                  <p>
                    This
                    <span class="relative inline-block">
                      <button
                        type="button"
                        class="font-medium text-primary underline"
                        @mouseenter="tooltipDemoOpen = true"
                        @mouseleave="tooltipDemoOpen = false"
                        @click="tooltipDemoOpen = !tooltipDemoOpen"
                      >
                        tooltip link
                      </button>
                      <span
                        v-if="tooltipDemoOpen"
                        class="absolute bottom-full left-1/2 z-20 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-[11px] text-white shadow"
                      >
                        Tooltip inside modal
                      </span>
                    </span>
                    and
                    <span class="relative inline-block">
                      <UButton
                        size="xs"
                        variant="outline"
                        color="neutral"
                        @click="popoverDemoOpen = !popoverDemoOpen"
                      >
                        Toggle Popover
                      </UButton>
                      <span
                        v-if="popoverDemoOpen"
                        class="absolute left-0 top-full z-20 mt-1.5 w-56 rounded-lg border border-(--border-default) bg-(--bg-surface) p-3 text-xs text-(--fg-primary) shadow-lg"
                      >
                        Popover title and contextual content anchored inside the modal.
                      </span>
                    </span>
                    demonstrate floating overlays inside a dialog.
                  </p>
                </template>

                <!-- Grids inside Modal -->
                <template v-else-if="activeVariant === 'grid'">
                  <div class="grid grid-cols-3 gap-3">
                    <div class="rounded-lg border border-(--border-default) bg-(--bg-elevated) p-3">
                      Col 1
                    </div>
                    <div class="rounded-lg border border-(--border-default) bg-(--bg-elevated) p-3">
                      Col 2
                    </div>
                    <div class="rounded-lg border border-(--border-default) bg-(--bg-elevated) p-3">
                      Col 3
                    </div>
                  </div>
                  <div class="grid grid-cols-2 gap-3">
                    <div class="rounded-lg border border-(--border-default) bg-(--bg-elevated) p-3">
                      Half Width A
                    </div>
                    <div class="rounded-lg border border-(--border-default) bg-(--bg-elevated) p-3">
                      Half Width B
                    </div>
                  </div>
                </template>

                <!-- Static Backdrop Notice -->
                <template v-else-if="activeVariant === 'static'">
                  <p>
                    I will not close if you click outside of me. Click the close button or action
                    button to dismiss.
                  </p>
                </template>

                <!-- Scrollable Content -->
                <template v-else-if="activeVariant === 'scrollable'">
                  <p v-for="n in 14" :key="`scroll-p-${n}`">
                    Scrollable modal paragraph {{ n }}: Long-form content, terms, or multi-step logs
                    stay contained within the modal body while keeping the header and footer
                    accessible.
                  </p>
                </template>

                <!-- Default / Centered / Fullscreen / Sized Content -->
                <template v-else>
                  <p>
                    Woohoo, you are reading this text in a <strong>{{ modalTitle }}</strong>!
                  </p>
                </template>
              </div>

              <!-- Footer -->
              <div
                class="flex items-center justify-end gap-2 border-t border-(--border-default) px-5 py-3"
              >
                <UButton size="xs" variant="outline" color="neutral" @click="demoModalOpen = false">
                  Close
                </UButton>
                <UButton size="xs" color="primary" @click="demoModalOpen = false">
                  Save changes
                </UButton>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <!-- Chained Modal 1 -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="firstChainModalOpen"
          class="fixed inset-0 z-50 flex items-center justify-center p-4"
          @click.self="firstChainModalOpen = false"
        >
          <div
            class="fixed inset-0 bg-slate-900/20 backdrop-blur-[1px]"
            @click="firstChainModalOpen = false"
          />
          <Transition
            appear
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0 scale-95 translate-y-1"
            enter-to-class="opacity-100 scale-100 translate-y-0"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100 scale-100 translate-y-0"
            leave-to-class="opacity-0 scale-95 translate-y-1"
          >
            <div
              class="relative z-10 w-full max-w-md overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-2xl"
            >
              <div
                class="flex items-center justify-between border-b border-(--border-default) px-5 py-3.5"
              >
                <h3 class="text-sm font-semibold text-(--fg-primary)">Modal 1</h3>
                <button
                  type="button"
                  class="rounded-md p-1 text-(--fg-muted) hover:bg-(--bg-elevated)"
                  @click="firstChainModalOpen = false"
                >
                  <UIcon name="i-lucide-x" class="size-4" />
                </button>
              </div>
              <div class="p-5 text-xs text-(--fg-secondary)">
                Show a second modal and hide this one with the button below.
              </div>
              <div class="flex justify-end gap-2 border-t border-(--border-default) px-5 py-3">
                <UButton size="xs" color="primary" @click="openNextChainedModal">
                  Open second modal
                </UButton>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <!-- Chained Modal 2 -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="secondChainModalOpen"
          class="fixed inset-0 z-50 flex items-center justify-center p-4"
          @click.self="secondChainModalOpen = false"
        >
          <div
            class="fixed inset-0 bg-slate-900/20 backdrop-blur-[1px]"
            @click="secondChainModalOpen = false"
          />
          <Transition
            appear
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0 scale-95 translate-y-1"
            enter-to-class="opacity-100 scale-100 translate-y-0"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100 scale-100 translate-y-0"
            leave-to-class="opacity-0 scale-95 translate-y-1"
          >
            <div
              class="relative z-10 w-full max-w-md overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-2xl"
            >
              <div
                class="flex items-center justify-between border-b border-(--border-default) px-5 py-3.5"
              >
                <h3 class="text-sm font-semibold text-(--fg-primary)">Modal 2</h3>
                <button
                  type="button"
                  class="rounded-md p-1 text-(--fg-muted) hover:bg-(--bg-elevated)"
                  @click="secondChainModalOpen = false"
                >
                  <UIcon name="i-lucide-x" class="size-4" />
                </button>
              </div>
              <div class="p-5 text-xs text-(--fg-secondary)">
                Hide this modal and reopen the first with the button below.
              </div>
              <div class="flex justify-end gap-2 border-t border-(--border-default) px-5 py-3">
                <UButton size="xs" color="primary" @click="openPrevChainedModal">
                  Back to first
                </UButton>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
