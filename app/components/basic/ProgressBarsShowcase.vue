<script setup lang="ts">
// Progress state
const progressValue = ref(68)
</script>

<template>
  <div class="space-y-6">
    <!-- Main 2-Column Progress Grid -->
    <div class="grid gap-6 lg:grid-cols-2">
      <!-- Default Progress -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Default Progress</h2>
        <div class="space-y-3">
          <div
            v-for="val in [0, 25, 50, 75, 100]"
            :key="val"
            class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)"
          >
            <div
              class="h-full rounded-full bg-primary transition-all duration-300"
              :style="{ width: `${val}%` }"
            />
          </div>
        </div>
      </section>

      <!-- Backgrounds Progress -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Backgrounds Progress</h2>
        <div class="space-y-3">
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[25%] rounded-full bg-primary transition-all duration-300" />
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[50%] rounded-full bg-purple-500 transition-all duration-300" />
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[75%] rounded-full bg-emerald-500 transition-all duration-300" />
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[100%] rounded-full bg-rose-400 transition-all duration-300" />
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[85%] rounded-full bg-amber-500 transition-all duration-300" />
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[65%] rounded-full bg-sky-500 transition-all duration-300" />
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[35%] rounded-full bg-slate-700 transition-all duration-300" />
          </div>
        </div>
      </section>

      <!-- Striped -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Striped</h2>
        <div class="space-y-3">
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div
              class="h-full w-[12%] rounded-full bg-primary bg-size-[1rem_1rem] bg-linear-to-br from-white/30 from-25% via-transparent via-25% to-transparent"
            />
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div
              class="h-full w-[28%] rounded-full bg-emerald-500 bg-size-[1rem_1rem] bg-linear-to-br from-white/30 from-25% via-transparent via-25% to-transparent"
            />
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div
              class="h-full w-[52%] rounded-full bg-sky-500 bg-size-[1rem_1rem] bg-linear-to-br from-white/30 from-25% via-transparent via-25% to-transparent"
            />
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div
              class="h-full w-[78%] rounded-full bg-amber-500 bg-size-[1rem_1rem] bg-linear-to-br from-white/30 from-25% via-transparent via-25% to-transparent"
            />
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div
              class="h-full w-[100%] rounded-full bg-rose-400 bg-size-[1rem_1rem] bg-linear-to-br from-white/30 from-25% via-transparent via-25% to-transparent"
            />
          </div>
        </div>
      </section>

      <!-- Height -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Height</h2>
        <div class="space-y-3">
          <div class="h-0.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[24%] rounded-full bg-rose-400" />
          </div>
          <div class="h-1 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[24%] rounded-full bg-primary" />
          </div>
          <div class="h-1.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[24%] rounded-full bg-emerald-500" />
          </div>
          <div class="h-2 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[50%] rounded-full bg-sky-500" />
          </div>
          <div class="h-3 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[75%] rounded-full bg-amber-500" />
          </div>
          <div class="h-3.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
            <div class="h-full w-[38%] rounded-full bg-emerald-500" />
          </div>
        </div>
      </section>

      <!-- Multiple Progress Bars -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Multiple Progress Bars</h2>
        <div class="flex h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
          <div class="h-full w-[15%] bg-primary transition-all duration-300" />
          <div class="h-full w-[30%] bg-emerald-500 transition-all duration-300" />
          <div class="h-full w-[20%] bg-sky-500 transition-all duration-300" />
        </div>
      </section>

      <!-- Width (Interactive with progressValue) -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-semibold text-(--fg-primary)">Width</h2>
          <span class="text-xs font-medium text-(--fg-muted)">{{ progressValue }}%</span>
        </div>
        <div class="h-2.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
          <div
            class="h-full rounded-full bg-primary transition-all duration-300"
            :style="{ width: `${progressValue}%` }"
          />
        </div>
      </section>

      <!-- Progress With Labels -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Progress With Labels</h2>
        <div class="h-4 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
          <div
            class="flex h-full items-center justify-center rounded-full bg-primary px-2 text-[10px] font-semibold leading-none text-white transition-all duration-300"
            :style="{ width: `${Math.max(progressValue, 8)}%` }"
          >
            {{ progressValue }}%
          </div>
        </div>
      </section>

      <!-- Animated Stripes -->
      <section class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
        <h2 class="text-sm font-semibold text-(--fg-primary)">Animated Stripes</h2>
        <div class="h-3 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
          <div
            class="h-full animate-pulse rounded-full bg-primary bg-size-[1rem_1rem] bg-linear-to-br from-white/30 from-25% via-transparent via-25% to-transparent transition-all duration-300"
            :style="{ width: `${progressValue}%` }"
          />
        </div>
      </section>
    </div>
  </div>
</template>
