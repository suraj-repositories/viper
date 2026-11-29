<script setup lang="ts">
import { geoNaturalEarth1, geoPath, type GeoPermissibleObjects } from 'd3-geo'
import { feature } from 'topojson-client'
import worldAtlas from 'world-atlas/countries-110m.json'

interface GeoFeatureItem {
  id?: string | number
  properties?: { name?: string }
  geometry: GeoPermissibleObjects
}

interface GeoFeatureCollection {
  features: GeoFeatureItem[]
}

export interface MapMarker {
  id: string
  label: string
  lat: number
  lng: number
  value: number
}

export interface ChoroplethEntry {
  country: string
  value: number
}

const props = withDefaults(
  defineProps<{
    markers?: MapMarker[]
    choropleth?: ChoroplethEntry[]
    loading?: boolean
    height?: number
    exportable?: boolean
    exportFilename?: string
  }>(),
  {
    markers: () => [],
    choropleth: () => [],
    loading: false,
    height: 320,
    exportable: true,
    exportFilename: 'viper-map',
  },
)

const svgRef = ref<SVGSVGElement | null>(null)

const width = 800
const heightViewBox = 400

const projection = geoNaturalEarth1()
  .scale(148)
  .translate([width / 2, heightViewBox / 2 + 15])

const pathGenerator = geoPath(projection)

const countries = computed(() => {
  const topology = worldAtlas as unknown as Parameters<typeof feature>[0] & {
    objects: { countries: Parameters<typeof feature>[1] }
  }
  const geo = feature(topology, topology.objects.countries) as unknown as GeoFeatureCollection
  return geo.features.map((f) => ({
    id: String(f.id ?? ''),
    name: f.properties?.name ?? 'Unknown',
    d: pathGenerator(f as unknown as GeoPermissibleObjects) ?? '',
  }))
})

const choroplethMap = computed(() => {
  const map = new Map<string, number>()
  for (const entry of props.choropleth) {
    map.set(entry.country.toLowerCase(), entry.value)
  }
  return map
})

const maxChoropleth = computed(() => Math.max(1, ...props.choropleth.map((entry) => entry.value)))

const projectedMarkers = computed(() =>
  props.markers
    .map((m) => {
      const coords = projection([m.lng, m.lat])
      if (!coords) return null
      return {
        ...m,
        x: coords[0],
        y: coords[1],
      }
    })
    .filter((m): m is MapMarker & { x: number; y: number } => m !== null),
)

const hovered = ref<{ label: string; value?: number; x: number; y: number } | null>(null)

function getCountryOpacity(name: string): number | undefined {
  const val = choroplethMap.value.get(name.toLowerCase())
  if (val === undefined) return undefined
  return 0.25 + (val / maxChoropleth.value) * 0.7
}

function downloadSvg() {
  if (import.meta.server || !svgRef.value) return
  const serializer = new XMLSerializer()
  const svgString = serializer.serializeToString(svgRef.value)
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${props.exportFilename}.svg`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
</script>

<template>
  <AppLoadingSkeleton v-if="loading" preset="chart" />
  <ClientOnly v-else>
    <div
      class="relative w-full overflow-hidden rounded-xl border border-(--border-default) bg-(--bg-elevated)"
      :style="{ height: `${height}px` }"
      @mouseleave="hovered = null"
    >
      <div v-if="exportable" class="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
        <UButton
          size="xs"
          variant="soft"
          color="neutral"
          icon="i-lucide-file-code"
          aria-label="Download map as SVG"
          @click="downloadSvg"
        >
          SVG
        </UButton>
      </div>
      <svg
        ref="svgRef"
        :viewBox="`0 0 ${width} ${heightViewBox}`"
        class="h-full w-full select-none"
        role="img"
        aria-label="World distribution map"
      >
        <g>
          <path
            v-for="country in countries"
            :key="country.id"
            :d="country.d"
            class="stroke-(--border-default) transition-colors duration-150"
            :class="
              choroplethMap.has(country.name.toLowerCase())
                ? 'fill-primary hover:opacity-90'
                : 'fill-(--bg-subtle) hover:fill-(--border-strong)'
            "
            :style="
              getCountryOpacity(country.name) !== undefined
                ? { fillOpacity: getCountryOpacity(country.name) }
                : undefined
            "
            stroke-width="0.6"
            @mouseenter="
              hovered = {
                label: country.name,
                value: choroplethMap.get(country.name.toLowerCase()),
                x: 16,
                y: 16,
              }
            "
          />
        </g>

        <g>
          <circle
            v-for="marker in projectedMarkers"
            :key="marker.id"
            :cx="marker.x"
            :cy="marker.y"
            r="5"
            class="fill-primary stroke-(--bg-surface) cursor-pointer transition-transform hover:scale-125"
            stroke-width="1.5"
            @mouseenter="hovered = { label: marker.label, value: marker.value, x: 16, y: 16 }"
          />
        </g>
      </svg>

      <div
        v-if="hovered"
        class="pointer-events-none absolute top-3 left-3 rounded-lg border border-(--border-default) bg-(--bg-surface) px-3 py-1.5 text-xs shadow-sm"
      >
        <span class="font-medium text-(--fg-primary)">{{ hovered.label }}</span>
        <span v-if="hovered.value !== undefined" class="ml-2 font-mono text-(--fg-muted)">
          {{ hovered.value.toLocaleString() }}
        </span>
      </div>
    </div>
    <template #fallback>
      <AppLoadingSkeleton preset="chart" />
    </template>
  </ClientOnly>
</template>
