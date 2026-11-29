<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

interface TodoItem {
  id: string
  title: string
  priority: 'low' | 'medium' | 'high'
  completed: boolean
  due: string
}

const toast = useAppToast()
const newTitle = ref('')
const newPriority = ref<'low' | 'medium' | 'high'>('medium')
const filterStatus = ref<'all' | 'active' | 'completed'>('all')
const filterPriority = ref<'all' | 'low' | 'medium' | 'high'>('all')

const todos = ref<TodoItem[]>([
  {
    id: 't-1',
    title: 'Review Orange theme contrast in dark mode',
    priority: 'high',
    completed: true,
    due: 'Today',
  },
  {
    id: 't-2',
    title: 'Export analytics charts to PNG and SVG',
    priority: 'medium',
    completed: false,
    due: 'Tomorrow',
  },
  {
    id: 't-3',
    title: 'Invite team members to RBAC roles',
    priority: 'low',
    completed: false,
    due: 'Next week',
  },
])

const priorityOptions = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
]

const filteredTodos = computed(() =>
  todos.value.filter((t) => {
    if (filterStatus.value === 'active' && t.completed) return false
    if (filterStatus.value === 'completed' && !t.completed) return false
    if (filterPriority.value !== 'all' && t.priority !== filterPriority.value) return false
    return true
  }),
)

function addTodo() {
  if (!newTitle.value.trim()) return
  todos.value.unshift({
    id: `t-${Date.now()}`,
    title: newTitle.value.trim(),
    priority: newPriority.value,
    completed: false,
    due: 'Today',
  })
  newTitle.value = ''
  toast.success({ title: 'Task added' })
}

function removeTodo(id: string) {
  todos.value = todos.value.filter((t) => t.id !== id)
  toast.info({ title: 'Task removed' })
}
</script>

<template>
  <div class="w-full space-y-5">
    <AppPageHeader
      title="Todo List"
      subtitle="Manage personal tasks, priorities, and completion status."
    />

    <form
      class="flex flex-col gap-3 rounded-xl border border-(--border-default) bg-(--bg-surface) p-4 sm:flex-row sm:items-center"
      @submit.prevent="addTodo"
    >
      <UInput
        v-model="newTitle"
        placeholder="Add a new task..."
        icon="i-lucide-check-square"
        class="flex-1"
      />
      <AppSelectMenu v-model="newPriority" :items="priorityOptions" class="w-full sm:w-36" />
      <UButton type="submit" color="primary" icon="i-lucide-plus">Add Task</UButton>
    </form>

    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-1">
        <UButton
          v-for="s in ['all', 'active', 'completed'] as const"
          :key="s"
          size="xs"
          :variant="filterStatus === s ? 'solid' : 'ghost'"
          :color="filterStatus === s ? 'primary' : 'neutral'"
          class="capitalize"
          @click="filterStatus = s"
        >
          {{ s }}
        </UButton>
      </div>

      <div class="flex items-center gap-1 rounded-lg border border-(--border-default) p-1">
        <UButton
          v-for="p in ['all', 'high', 'medium', 'low'] as const"
          :key="p"
          size="xs"
          :variant="filterPriority === p ? 'soft' : 'ghost'"
          :color="filterPriority === p ? 'primary' : 'neutral'"
          class="capitalize"
          @click="filterPriority = p"
        >
          {{ p }}
        </UButton>
      </div>
    </div>

    <div class="space-y-2">
      <div
        v-for="todo in filteredTodos"
        :key="todo.id"
        class="flex items-center justify-between gap-3 rounded-xl border border-(--border-default) bg-(--bg-surface) px-4 py-3"
      >
        <div class="flex min-w-0 items-center gap-3">
          <UCheckbox v-model="todo.completed" />
          <div class="min-w-0">
            <p
              class="truncate text-sm font-medium"
              :class="todo.completed ? 'text-(--fg-muted) line-through' : 'text-(--fg-primary)'"
            >
              {{ todo.title }}
            </p>
            <p class="text-[11px] text-(--fg-muted)">Due: {{ todo.due }}</p>
          </div>
        </div>

        <div class="flex shrink-0 items-center gap-2">
          <UBadge
            size="xs"
            variant="subtle"
            :color="
              todo.priority === 'high'
                ? 'error'
                : todo.priority === 'medium'
                  ? 'warning'
                  : 'neutral'
            "
            class="capitalize"
          >
            {{ todo.priority }}
          </UBadge>
          <UButton
            size="xs"
            variant="ghost"
            color="error"
            icon="i-lucide-trash-2"
            aria-label="Delete task"
            @click="removeTodo(todo.id)"
          />
        </div>
      </div>

      <AppEmptyState
        v-if="!filteredTodos.length"
        icon="i-lucide-check-circle-2"
        title="No matching tasks"
        description="Add a new task or adjust your filters."
      />
    </div>
  </div>
</template>
