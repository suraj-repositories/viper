<script setup lang="ts">
export interface BreadcrumbItem {
  label: string
  to?: string
  icon?: string
}

const props = withDefaults(
  defineProps<{
    items?: BreadcrumbItem[]
    homeIcon?: string
    showHome?: boolean
  }>(),
  {
    items: undefined,
    homeIcon: 'i-lucide-home',
    showHome: true,
  },
)

const route = useRoute()

const resolvedItems = computed<BreadcrumbItem[]>(() => {
  if (props.items && props.items.length > 0) {
    return props.items
  }

  const segments = route.path.split('/').filter(Boolean)
  const generated: BreadcrumbItem[] = []

  if (props.showHome) {
    generated.push({
      label: 'Home',
      to: '/dashboard',
      icon: props.homeIcon,
    })
  }

  let currentPath = ''
  segments.forEach((segment, index) => {
    currentPath += `/${segment}`
    const isLast = index === segments.length - 1
    const formatted = segment.replace(/[-_]/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())

    generated.push({
      label: formatted,
      to: isLast ? undefined : currentPath,
    })
  })

  return generated
})
</script>

<template>
  <UBreadcrumb :items="resolvedItems" aria-label="Breadcrumb navigation" />
</template>
