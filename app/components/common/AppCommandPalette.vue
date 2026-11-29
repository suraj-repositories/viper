<script setup lang="ts">
import viperConfig from '~~/viper.config'

const open = defineModel<boolean>('open', { default: false })

const router = useRouter()
const { palettes, setPalette, setColorMode } = useThemeEngine()

const groups = computed(() => {
  function flattenItems(
    items: typeof viperConfig.navigation.main,
  ): typeof viperConfig.navigation.main {
    const result: typeof viperConfig.navigation.main = []
    for (const item of items) {
      if (item.to) result.push(item)
      if (item.children) result.push(...flattenItems(item.children))
    }
    return result
  }

  const navItems = [
    ...flattenItems(viperConfig.navigation.main),
    ...flattenItems(viperConfig.navigation.pages),
    ...flattenItems(viperConfig.navigation.apps),
    ...flattenItems(viperConfig.navigation.general),
    ...flattenItems(viperConfig.navigation.admin),
    ...flattenItems(viperConfig.navigation.settings),
  ]
    .filter((item) => !!item.to)
    .map((item) => ({
      id: item.to!,
      label: item.label,
      icon: item.icon,
      onSelect: () => {
        open.value = false
        router.push(item.to!)
      },
    }))

  const themeItems = [
    {
      id: 'mode-light',
      label: 'Switch to Light Mode',
      icon: 'i-lucide-sun',
      onSelect: () => {
        setColorMode('light')
        open.value = false
      },
    },
    {
      id: 'mode-dark',
      label: 'Switch to Dark Mode',
      icon: 'i-lucide-moon',
      onSelect: () => {
        setColorMode('dark')
        open.value = false
      },
    },
    {
      id: 'mode-system',
      label: 'Switch to System Mode',
      icon: 'i-lucide-monitor',
      onSelect: () => {
        setColorMode('system')
        open.value = false
      },
    },
    ...palettes.map((p) => ({
      id: `palette-${p.id}`,
      label: `Theme: ${p.name}`,
      icon: 'i-lucide-palette',
      onSelect: () => {
        setPalette(p.id)
        open.value = false
      },
    })),
  ]

  return [
    { id: 'pages', label: 'Pages', items: navItems },
    { id: 'appearance', label: 'Appearance & Theme', items: themeItems },
  ]
})

function onKeydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    open.value = !open.value
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <UModal v-model:open="open" title="Command Palette" description="Search pages and quick actions">
    <template #content>
      <UCommandPalette :groups="groups" placeholder="Search pages, themes, or actions..." />
    </template>
  </UModal>
</template>
