<script setup lang="ts">
type TooltipSide = 'top' | 'right' | 'bottom' | 'left'

const customTooltipText = ref('Custom styled tooltip with dynamic context')

const tooltipOptions = {
  delayDuration: 100,
  portal: true,
  arrow: true,
}

const hoverTooltips: {
  label: string
  text: string
  side: TooltipSide
}[] = [
  {
    label: 'Hover Top',
    text: 'Tooltip on top',
    side: 'top',
  },
  {
    label: 'Hover Bottom',
    text: 'Tooltip on bottom',
    side: 'bottom',
  },
  {
    label: 'Hover Right',
    text: 'Tooltip on right',
    side: 'right',
  },
]

const directions: TooltipSide[] = ['top', 'right', 'bottom', 'left']

function tooltipContent(side: TooltipSide = 'top') {
  return {
    side,
    align: 'center' as const,
    sideOffset: 8,
    collisionPadding: 12,
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Hover & Focus Tooltips -->
    <div
      class="space-y-4 rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 shadow-xs"
    >
      <h2 class="text-sm font-semibold text-(--fg-primary)">Hover &amp; Focus Tooltips</h2>

      <div class="flex flex-wrap gap-3">
        <UTooltip
          v-for="item in hoverTooltips"
          :key="item.side"
          v-bind="tooltipOptions"
          :text="item.text"
          :content="tooltipContent(item.side)"
        >
          <UButton
            size="sm"
            :variant="item.side === 'right' ? 'solid' : 'outline'"
            :color="item.side === 'right' ? 'primary' : 'neutral'"
          >
            {{ item.label }}
          </UButton>
        </UTooltip>
      </div>
    </div>

    <!-- Showcase Grid -->
    <div class="grid gap-6 lg:grid-cols-2">
      <!-- Inline Tooltips -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Examples</h2>
        </div>

        <div class="p-5 text-xs leading-relaxed text-(--fg-muted)">
          Placeholder text to demonstrate some

          <UTooltip v-bind="tooltipOptions" text="Inline link tooltip" :content="tooltipContent()">
            <a href="#" class="font-medium text-primary hover:underline" @click.prevent>
              inline links
            </a>
          </UTooltip>

          with tooltips. Content placed here mimics the presence of

          <UTooltip v-bind="tooltipOptions" text="Real content tooltip" :content="tooltipContent()">
            <a href="#" class="font-medium text-primary hover:underline" @click.prevent>
              real text
            </a> </UTooltip
          >. This demonstrates how

          <UTooltip
            v-bind="tooltipOptions"
            text="Practical tooltip example"
            :content="tooltipContent()"
          >
            <a href="#" class="font-medium text-primary hover:underline" @click.prevent>
              these tooltips on links
            </a>
          </UTooltip>

          can work in practice on

          <UTooltip v-bind="tooltipOptions" text="Project link tooltip" :content="tooltipContent()">
            <a href="#" class="font-medium text-primary hover:underline" @click.prevent>
              your own site or project
            </a> </UTooltip
          >.
        </div>
      </div>

      <!-- Custom Tooltip -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Custom Tooltip</h2>
        </div>

        <div class="p-5">
          <UTooltip
            v-bind="tooltipOptions"
            :text="customTooltipText"
            :content="tooltipContent()"
            :ui="{
              content: 'h-auto max-w-64 bg-primary text-white ring-primary/40 shadow-md',
              text: 'whitespace-normal',
              arrow: 'fill-primary stroke-primary',
            }"
          >
            <UButton color="primary" size="sm"> Custom tooltip </UButton>
          </UTooltip>
        </div>
      </div>

      <!-- Four Directions -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Four Directions</h2>
        </div>

        <div class="flex flex-wrap gap-2.5 p-5">
          <UTooltip
            v-for="side in directions"
            :key="side"
            v-bind="tooltipOptions"
            :text="`Tooltip on ${side}`"
            :content="tooltipContent(side)"
          >
            <UButton color="primary" size="sm"> Tooltip on {{ side }} </UButton>
          </UTooltip>

          <UTooltip v-bind="tooltipOptions" :content="tooltipContent()">
            <template #content>
              <span>
                <em>Tooltip</em>
                <u> with </u>
                <strong>HTML</strong>
              </span>
            </template>

            <UButton color="primary" size="sm"> Tooltip with HTML </UButton>
          </UTooltip>
        </div>
      </div>

      <!-- HTML Content -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">HTML Tags</h2>
        </div>

        <div class="p-5">
          <UTooltip
            v-bind="tooltipOptions"
            :content="tooltipContent()"
            :ui="{
              content: 'h-auto max-w-64 px-3 py-2 whitespace-normal',
            }"
          >
            <template #content>
              <div class="space-y-1 text-left">
                <p class="font-semibold">Rich Tooltip Content</p>

                <p class="text-[11px] leading-relaxed opacity-85">
                  Supports
                  <strong>bold</strong>, <em>italic</em>, and custom markup.
                </p>
              </div>
            </template>

            <UButton color="primary" size="sm"> Tooltip with HTML </UButton>
          </UTooltip>
        </div>
      </div>

      <!-- Disabled Button Tooltip -->
      <div
        class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface) shadow-xs"
      >
        <div class="border-b border-(--border-default) px-5 py-3.5">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Disabled Button Tooltip</h2>
        </div>

        <div class="p-5">
          <UTooltip
            v-bind="tooltipOptions"
            text="This button is disabled"
            :content="tooltipContent()"
          >
            <span class="inline-flex cursor-not-allowed" tabindex="0">
              <UButton color="primary" size="sm" disabled class="pointer-events-none">
                Disabled button
              </UButton>
            </span>
          </UTooltip>
        </div>
      </div>
    </div>
  </div>
</template>
