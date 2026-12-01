<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

type Priority = 'low' | 'medium' | 'high'
type DueOption = 'Today' | 'Tomorrow' | 'Next week' | 'No due date'
type SortOption = 'default' | 'priority' | 'due'

interface TodoItem {
  id: string
  title: string
  priority: Priority
  completed: boolean
  due: DueOption
  createdAt: string
}

const toast = useAppToast()

const newTitle = ref('')
const newPriority = ref<Priority>('medium')
const newDue = ref<DueOption>('Today')

const searchQuery = ref('')
const filterStatus = ref<'all' | 'active' | 'completed'>('all')
const filterPriority = ref<'all' | Priority>('all')
const sortBy = ref<SortOption>('default')

const editingId = ref<string | null>(null)
const editingTitle = ref('')

const todos = ref<TodoItem[]>([
  {
    id: 't-1',
    title: 'Review Orange theme contrast in dark mode',
    priority: 'high',
    completed: true,
    due: 'Today',
    createdAt: 'Today',
  },
  {
    id: 't-2',
    title: 'Export analytics charts to PNG and SVG',
    priority: 'medium',
    completed: false,
    due: 'Tomorrow',
    createdAt: 'Today',
  },
  {
    id: 't-3',
    title: 'Invite team members to RBAC roles',
    priority: 'low',
    completed: false,
    due: 'Next week',
    createdAt: 'Yesterday',
  },
])

const priorityOptions: { label: string; value: Priority }[] = [
  { label: 'Low priority', value: 'low' },
  { label: 'Medium priority', value: 'medium' },
  { label: 'High priority', value: 'high' },
]

const dueOptions: { label: string; value: DueOption }[] = [
  { label: 'Today', value: 'Today' },
  { label: 'Tomorrow', value: 'Tomorrow' },
  { label: 'Next week', value: 'Next week' },
  { label: 'No due date', value: 'No due date' },
]

const sortOptions: { label: string; value: SortOption }[] = [
  { label: 'Order added', value: 'default' },
  { label: 'Priority (High → Low)', value: 'priority' },
  { label: 'Due date', value: 'due' },
]

const priorityWeight: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
}

const dueWeight: Record<DueOption, number> = {
  Today: 1,
  Tomorrow: 2,
  'Next week': 3,
  'No due date': 4,
}

const stats = computed(() => {
  const total = todos.value.length
  const completed = todos.value.filter((t) => t.completed).length
  const active = total - completed
  const highOpen = todos.value.filter((t) => t.priority === 'high' && !t.completed).length
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0
  return { total, active, completed, highOpen, pct }
})

const statusCounts = computed(() => ({
  all: todos.value.length,
  active: stats.value.active,
  completed: stats.value.completed,
}))

const hasActiveFilters = computed(
  () =>
    Boolean(searchQuery.value.trim()) ||
    filterStatus.value !== 'all' ||
    filterPriority.value !== 'all' ||
    sortBy.value !== 'default',
)

const filteredTodos = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()

  const list = todos.value.filter((t) => {
    if (filterStatus.value === 'active' && t.completed) return false
    if (filterStatus.value === 'completed' && !t.completed) return false
    if (filterPriority.value !== 'all' && t.priority !== filterPriority.value) return false
    if (q && !t.title.toLowerCase().includes(q) && !t.due.toLowerCase().includes(q)) {
      return false
    }
    return true
  })

  if (sortBy.value === 'priority') {
    return [...list].sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority])
  }
  if (sortBy.value === 'due') {
    return [...list].sort((a, b) => dueWeight[a.due] - dueWeight[b.due])
  }
  return list
})

function addTodo() {
  const trimmed = newTitle.value.trim()
  if (!trimmed) return

  todos.value.unshift({
    id: `t-${Date.now()}`,
    title: trimmed,
    priority: newPriority.value,
    completed: false,
    due: newDue.value,
    createdAt: 'Just now',
  })

  newTitle.value = ''
  toast.success({ title: 'Task added', description: trimmed })
}

function cyclePriority(todo: TodoItem) {
  const order: Priority[] = ['low', 'medium', 'high']
  const currentIndex = order.indexOf(todo.priority)
  const next = order[(currentIndex + 1) % order.length] ?? 'low'
  todo.priority = next
}

function startEdit(todo: TodoItem) {
  editingId.value = todo.id
  editingTitle.value = todo.title
}

function saveEdit(todo: TodoItem) {
  if (editingId.value !== todo.id) return
  const trimmed = editingTitle.value.trim()
  if (trimmed && trimmed !== todo.title) {
    todo.title = trimmed
    toast.success({ title: 'Task updated' })
  }
  editingId.value = null
  editingTitle.value = ''
}

function cancelEdit() {
  editingId.value = null
  editingTitle.value = ''
}

function removeTodo(id: string) {
  todos.value = todos.value.filter((t) => t.id !== id)
  if (editingId.value === id) cancelEdit()
  toast.info({ title: 'Task removed' })
}

function clearCompleted() {
  const count = stats.value.completed
  if (!count) return
  todos.value = todos.value.filter((t) => !t.completed)
  if (filterStatus.value === 'completed') filterStatus.value = 'all'
  toast.info({ title: `Removed ${count} completed ${count === 1 ? 'task' : 'tasks'}` })
}

function resetFilters() {
  searchQuery.value = ''
  filterStatus.value = 'all'
  filterPriority.value = 'all'
  sortBy.value = 'default'
}

function priorityColor(priority: Priority) {
  if (priority === 'high') return 'error'
  if (priority === 'medium') return 'warning'
  return 'neutral'
}

function priorityDotClass(priority: Priority) {
  if (priority === 'high') return 'bg-red-500'
  if (priority === 'medium') return 'bg-amber-500'
  return 'bg-zinc-400'
}
</script>

<template>
  <div class="w-full space-y-5">
    <!-- Header + Progress Bar -->
    <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <AppPageHeader
        title="Todo List"
        subtitle="Stay on top of priorities, deadlines, and daily execution."
      />

      <div
        class="flex shrink-0 items-center gap-3 rounded-xl border border-(--border-default) bg-(--bg-surface) px-4 py-2.5"
      >
        <div>
          <p class="text-[11px] font-medium text-(--fg-muted)">Daily Progress</p>
          <p class="text-xs font-semibold tabular-nums text-(--fg-primary)">
            {{ stats.completed }} of {{ stats.total }} done ({{ stats.pct }}%)
          </p>
        </div>
        <div class="h-2 w-28 overflow-hidden rounded-full bg-(--border-default)/70">
          <div
            class="h-full rounded-full bg-primary-500 transition-all duration-300"
            :style="{ width: `${stats.pct}%` }"
          />
        </div>
      </div>
    </div>

    <!-- Metric Strip -->
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div
        class="flex items-center justify-between rounded-xl border border-(--border-default) bg-(--bg-surface) px-4 py-3"
      >
        <div>
          <p class="text-xs text-(--fg-muted)">Active tasks</p>
          <p class="mt-0.5 text-xl font-semibold tabular-nums text-(--fg-primary)">
            {{ stats.active }}
          </p>
        </div>
        <span
          class="flex size-9 items-center justify-center rounded-lg bg-primary-500/10 text-primary-500"
        >
          <UIcon name="i-lucide-circle-dot" class="size-4" />
        </span>
      </div>

      <div
        class="flex items-center justify-between rounded-xl border border-(--border-default) bg-(--bg-surface) px-4 py-3"
      >
        <div>
          <p class="text-xs text-(--fg-muted)">High priority open</p>
          <p class="mt-0.5 text-xl font-semibold tabular-nums text-(--fg-primary)">
            {{ stats.highOpen }}
          </p>
        </div>
        <span class="flex size-9 items-center justify-center rounded-lg bg-red-500/10 text-red-500">
          <UIcon name="i-lucide-flame" class="size-4" />
        </span>
      </div>

      <div
        class="flex items-center justify-between rounded-xl border border-(--border-default) bg-(--bg-surface) px-4 py-3"
      >
        <div>
          <p class="text-xs text-(--fg-muted)">Completed</p>
          <p class="mt-0.5 text-xl font-semibold tabular-nums text-(--fg-primary)">
            {{ stats.completed }}
          </p>
        </div>
        <span
          class="flex size-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500"
        >
          <UIcon name="i-lucide-check-circle-2" class="size-4" />
        </span>
      </div>
    </div>

    <!-- Task Creation Bar -->
    <!-- Task Creation Bar -->
    <form
      class="flex flex-col gap-2.5 rounded-xl border border-(--border-default) bg-(--bg-surface) p-2.5 transition-all focus-within:border-primary-500/60 focus-within:ring-2 focus-within:ring-primary-500/15 sm:flex-row sm:items-center sm:gap-3 sm:p-2.5"
      @submit.prevent="addTodo"
    >
      <div class="flex min-w-0 flex-1 items-center gap-2.5 px-1.5">
        <UIcon
          name="i-lucide-plus"
          class="size-4 shrink-0 transition-colors"
          :class="newTitle.trim() ? 'text-primary-500' : 'text-(--fg-muted)'"
        />
        <input
          v-model="newTitle"
          type="text"
          placeholder="Add a new task and press Enter..."
          class="w-full min-w-0 bg-transparent py-1.5 text-sm text-(--fg-primary) placeholder:text-(--fg-muted) focus:outline-none"
        />
        <button
          v-if="newTitle"
          type="button"
          aria-label="Clear input"
          class="rounded-md p-1 text-(--fg-muted) transition-colors hover:bg-(--border-default)/50 hover:text-(--fg-primary)"
          @click="newTitle = ''"
        >
          <UIcon name="i-lucide-x" class="size-3.5" />
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2 sm:flex-nowrap">
        <div
          class="flex items-center gap-1.5 rounded-lg border border-(--border-default) bg-(--bg-surface) px-2 py-1"
        >
          <span class="size-2 shrink-0 rounded-full" :class="priorityDotClass(newPriority)" />
          <AppSelectMenu
            v-model="newPriority"
            :items="priorityOptions"
            size="xs"
            variant="none"
            class="w-28"
          />
        </div>

        <div
          class="flex items-center gap-1.5 rounded-lg border border-(--border-default) bg-(--bg-surface) px-2 py-1"
        >
          <UIcon name="i-lucide-calendar" class="size-3.5 shrink-0 text-(--fg-muted)" />
          <AppSelectMenu
            v-model="newDue"
            :items="dueOptions"
            size="xs"
            variant="none"
            class="w-28"
          />
        </div>

        <UButton
          type="submit"
          size="sm"
          color="primary"
          variant="solid"
          icon="i-lucide-plus"
          class="w-full shrink-0 justify-center px-3.5 font-medium sm:w-auto"
        >
          Add Task
        </UButton>
      </div>
    </form>

    <!-- Clean Two-Row Filter & Search Controls -->
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap items-center gap-2">
        <div
          class="inline-flex items-center rounded-lg border border-(--border-default) bg-(--bg-surface) p-1"
        >
          <button
            v-for="s in ['all', 'active', 'completed'] as const"
            :key="s"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors"
            :class="
              filterStatus === s
                ? 'bg-primary-500 text-white'
                : 'text-(--fg-muted) hover:text-(--fg-primary)'
            "
            @click="filterStatus = s"
          >
            <span>{{ s }}</span>
            <span
              class="rounded-full px-1.5 py-0.2 text-[10px] tabular-nums"
              :class="
                filterStatus === s
                  ? 'bg-white/20 text-white'
                  : 'bg-(--border-default)/50 text-(--fg-muted)'
              "
            >
              {{ statusCounts[s] }}
            </span>
          </button>
        </div>

        <div
          class="inline-flex items-center rounded-lg border border-(--border-default) bg-(--bg-surface) p-1"
        >
          <button
            v-for="p in ['all', 'high', 'medium', 'low'] as const"
            :key="p"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors"
            :class="
              filterPriority === p
                ? 'bg-(--border-default)/70 text-(--fg-primary)'
                : 'text-(--fg-muted) hover:text-(--fg-primary)'
            "
            @click="filterPriority = p"
          >
            <span v-if="p !== 'all'" class="size-1.5 rounded-full" :class="priorityDotClass(p)" />
            <span>{{ p }}</span>
          </button>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UInput
          v-model="searchQuery"
          size="xs"
          icon="i-lucide-search"
          placeholder="Search tasks..."
          class="w-full sm:w-52"
        />

        <AppSelectMenu v-model="sortBy" :items="sortOptions" size="xs" class="w-44" />

        <UButton
          v-if="hasActiveFilters"
          size="xs"
          variant="ghost"
          color="neutral"
          icon="i-lucide-rotate-ccw"
          @click="resetFilters"
        >
          Reset
        </UButton>

        <UButton
          v-if="stats.completed > 0"
          size="xs"
          variant="soft"
          color="neutral"
          icon="i-lucide-trash-2"
          @click="clearCompleted"
        >
          Clear done ({{ stats.completed }})
        </UButton>
      </div>
    </div>

    <!-- Task List -->
    <div class="overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-surface)">
      <div v-if="filteredTodos.length" class="divide-y divide-(--border-default)">
        <div
          v-for="todo in filteredTodos"
          :key="todo.id"
          class="group flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-(--border-default)/20"
          :class="todo.completed ? 'bg-(--border-default)/10' : ''"
        >
          <div class="flex min-w-0 flex-1 items-center gap-3">
            <UCheckbox v-model="todo.completed" />

            <div class="min-w-0 flex-1">
              <template v-if="editingId === todo.id">
                <UInput
                  v-model="editingTitle"
                  size="xs"
                  autofocus
                  @keydown.enter.prevent="saveEdit(todo)"
                  @keydown.esc.prevent="cancelEdit"
                  @blur="saveEdit(todo)"
                />
              </template>

              <template v-else>
                <div class="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                  <button
                    type="button"
                    class="truncate text-left text-sm font-medium transition-colors"
                    :class="
                      todo.completed
                        ? 'text-(--fg-muted) line-through'
                        : 'text-(--fg-primary) hover:text-primary-500'
                    "
                    @click="todo.completed = !todo.completed"
                  >
                    {{ todo.title }}
                  </button>

                  <div class="flex shrink-0 items-center gap-2 text-[11px] text-(--fg-muted)">
                    <span
                      class="inline-flex items-center gap-1 rounded-md bg-(--border-default)/40 px-1.5 py-0.5"
                    >
                      <UIcon name="i-lucide-calendar" class="size-3" />
                      {{ todo.due }}
                    </span>
                    <span class="hidden text-(--fg-muted)/70 sm:inline"
                      >• {{ todo.createdAt }}</span
                    >
                  </div>
                </div>
              </template>
            </div>
          </div>

          <div class="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              title="Click to cycle priority"
              class="rounded-md focus:outline-none"
              @click="cyclePriority(todo)"
            >
              <UBadge
                size="xs"
                variant="subtle"
                :color="priorityColor(todo.priority)"
                class="cursor-pointer capitalize transition-transform active:scale-95"
              >
                <span
                  class="mr-1 inline-block size-1.5 rounded-full"
                  :class="priorityDotClass(todo.priority)"
                />
                {{ todo.priority }}
              </UBadge>
            </button>

            <UButton
              size="xs"
              variant="ghost"
              color="neutral"
              icon="i-lucide-pencil"
              aria-label="Edit task"
              class="opacity-70 group-hover:opacity-100"
              @click="startEdit(todo)"
            />

            <UButton
              size="xs"
              variant="ghost"
              color="error"
              icon="i-lucide-trash-2"
              aria-label="Delete task"
              class="opacity-70 group-hover:opacity-100"
              @click="removeTodo(todo.id)"
            />
          </div>
        </div>
      </div>

      <AppEmptyState
        v-else
        icon="i-lucide-inbox"
        title="No tasks found"
        description="Try adjusting your filters or add a new task above."
      />
    </div>
  </div>
</template>
