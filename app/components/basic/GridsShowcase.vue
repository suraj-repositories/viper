<script setup lang="ts"></script>

<template>
  <div class="rounded-xl border border-(--border-default) bg-(--bg-surface) p-5 space-y-4">
    <h2 class="text-sm font-semibold text-(--fg-primary)">12-Column Responsive Grid</h2>
    <div class="grid grid-cols-12 gap-3 text-center text-xs font-medium">
      <div class="col-span-12 rounded-lg bg-primary/15 p-3 text-primary">col-span-12</div>
      <div class="col-span-6 rounded-lg bg-(--bg-subtle) p-3 text-(--fg-primary)">col-span-6</div>
      <div class="col-span-6 rounded-lg bg-(--bg-subtle) p-3 text-(--fg-primary)">col-span-6</div>
      <div class="col-span-4 rounded-lg bg-(--bg-subtle) p-3 text-(--fg-primary)">col-span-4</div>
      <div class="col-span-4 rounded-lg bg-(--bg-subtle) p-3 text-(--fg-primary)">col-span-4</div>
      <div class="col-span-4 rounded-lg bg-(--bg-subtle) p-3 text-(--fg-primary)">col-span-4</div>
      <div class="col-span-12 rounded-lg bg-(--bg-subtle) p-3 text-(--fg-primary) md:col-span-8">
        md:col-span-8
      </div>
      <div class="col-span-12 rounded-lg bg-(--bg-subtle) p-3 text-(--fg-primary) md:col-span-4">
        md:col-span-4
      </div>
    </div>
  </div>
</template>
