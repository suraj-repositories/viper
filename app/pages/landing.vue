<script setup lang="ts">
definePageMeta({
  layout: 'landing',
})

const demoPages = [
  {
    title: 'Dashboard',
    description: 'Real-time KPIs, charts, and global user distribution',
    image: '/landing/demo-dashboard.png',
    to: '/dashboard',
  },
  {
    title: 'Analytics',
    description: 'Deep-dive into user activity, traffic, and growth trends',
    image: '/landing/demo-analytics.png',
    to: '/dashboard/analytics',
  },
  {
    title: 'User Management',
    description: 'Full CRUD with roles, permissions, and status tracking',
    image: '/landing/demo-users.png',
    to: '/users',
  },
  {
    title: 'Components',
    description: '20+ polished UI components ready for production',
    image: '/landing/demo-components.png',
    to: '/general/components',
  },
  {
    title: 'Charts',
    description: '19 chart types with export, theming, and dark mode',
    image: '/landing/demo-charts.png',
    to: '/general/charts',
  },
  {
    title: 'Forms & Tables',
    description: 'Data tables, form elements, and validation patterns',
    image: '/landing/demo-forms.png',
    to: '/general/forms',
  },
  {
    title: 'Authentication',
    description: 'Login, register, 2FA, OAuth, and email verification',
    image: '/landing/demo-auth.png',
    to: '/auth/login',
  },
  {
    title: 'Settings',
    description: 'Profile, security, appearance, and app configuration',
    image: '/landing/demo-settings.png',
    to: '/settings',
  },
]

const features = [
  {
    icon: 'i-lucide-shield-check',
    title: 'Full Authentication',
    description:
      'Credentials, Google & GitHub OAuth, email verification, password recovery, and session management out of the box.',
  },
  {
    icon: 'i-lucide-lock',
    title: 'Two-Factor Auth',
    description:
      'TOTP-based 2FA with encrypted secrets, QR code setup, and backup codes for maximum account security.',
  },
  {
    icon: 'i-lucide-users',
    title: 'User Management',
    description:
      'Complete user CRUD with avatar uploads, status management, and filterable data tables with pagination.',
  },
  {
    icon: 'i-lucide-shield',
    title: 'Role-Based Access',
    description:
      'Granular RBAC with custom roles, permissions matrix, route guards, and component-level permission checks.',
  },
  {
    icon: 'i-lucide-bell',
    title: 'Real-time Notifications',
    description:
      'Server-Sent Events for instant push notifications with toast alerts, notification center, and read tracking.',
  },
  {
    icon: 'i-lucide-file-text',
    title: 'Audit Logging',
    description:
      'Comprehensive audit trail tracking every user action, login attempt, and system event with IP geolocation.',
  },
  {
    icon: 'i-lucide-palette',
    title: 'Theme Engine',
    description:
      'Dynamic theming with 10+ color palettes, font choices, density modes, sidebar styles, and dark mode support.',
  },
  {
    icon: 'i-lucide-pie-chart',
    title: '19 Chart Types',
    description:
      'Line, area, bar, donut, scatter, heatmap, treemap, radar, candlestick, and more with PNG/SVG export.',
  },
  {
    icon: 'i-lucide-map',
    title: 'Vector Maps',
    description:
      'Interactive choropleth world maps with D3-geo projection, country data visualization, and custom markers.',
  },
  {
    icon: 'i-lucide-terminal',
    title: 'TypeScript First',
    description:
      'Strict TypeScript with Zod validation, type-safe API routes, and full end-to-end type safety across the stack.',
  },
  {
    icon: 'i-lucide-database',
    title: 'Drizzle ORM',
    description:
      'Type-safe PostgreSQL with Drizzle ORM, migrations, seeding, and Drizzle Studio for database management.',
  },
  {
    icon: 'i-lucide-box',
    title: 'Nuxt UI v4',
    description:
      'Built on the latest Nuxt UI with 20+ custom components, Tailwind CSS 4, and a consistent design system.',
  },
]

const techStack = [
  { name: 'Nuxt 4', icon: 'i-lucide-layers' },
  { name: 'Vue 3', icon: 'i-lucide-code-2' },
  { name: 'TypeScript', icon: 'i-lucide-file-code-2' },
  { name: 'Tailwind CSS 4', icon: 'i-lucide-paintbrush' },
  { name: 'Nuxt UI v4', icon: 'i-lucide-box' },
  { name: 'PostgreSQL', icon: 'i-lucide-database' },
  { name: 'Drizzle ORM', icon: 'i-lucide-hard-drive' },
  { name: 'Pinia', icon: 'i-lucide-store' },
]

const isMobileMenuOpen = ref(false)

function scrollToSection(id: string) {
  isMobileMenuOpen.value = false
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <div>
    <!-- ============================================ -->
    <!-- NAVBAR -->
    <!-- ============================================ -->
    <header
      class="fixed top-0 z-50 w-full border-b border-white/10 bg-[#0d1117]/80 backdrop-blur-xl"
    >
      <div class="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <NuxtLink to="/landing" class="flex items-center gap-2.5">
          <img src="/favicon.svg" alt="Viper" class="size-8" />
          <span class="text-lg font-bold text-white">Viper</span>
        </NuxtLink>

        <!-- Desktop Nav -->
        <nav class="hidden items-center gap-8 md:flex">
          <button
            class="text-sm font-medium text-slate-300 transition hover:text-white"
            @click="scrollToSection('demos')"
          >
            Demos
          </button>
          <button
            class="text-sm font-medium text-slate-300 transition hover:text-white"
            @click="scrollToSection('features')"
          >
            Features
          </button>
          <button
            class="text-sm font-medium text-slate-300 transition hover:text-white"
            @click="scrollToSection('tech')"
          >
            Tech Stack
          </button>
        </nav>

        <div class="hidden items-center gap-3 md:flex">
          <NuxtLink
            to="/auth/login"
            class="rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
          >
            Sign In
          </NuxtLink>
          <NuxtLink
            to="/dashboard"
            class="rounded-lg bg-[#ea580c] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#dc4f08]"
          >
            Live Preview
          </NuxtLink>
        </div>

        <!-- Mobile menu button -->
        <button
          class="inline-flex items-center justify-center rounded-lg p-2 text-slate-300 md:hidden"
          @click="isMobileMenuOpen = !isMobileMenuOpen"
        >
          <UIcon :name="isMobileMenuOpen ? 'i-lucide-x' : 'i-lucide-menu'" class="size-5" />
        </button>
      </div>

      <!-- Mobile menu -->
      <div
        v-show="isMobileMenuOpen"
        class="border-t border-white/10 bg-[#0d1117] px-4 py-4 md:hidden"
      >
        <div class="flex flex-col gap-3">
          <button
            class="text-left text-sm font-medium text-slate-300"
            @click="scrollToSection('demos')"
          >
            Demos
          </button>
          <button
            class="text-left text-sm font-medium text-slate-300"
            @click="scrollToSection('features')"
          >
            Features
          </button>
          <button
            class="text-left text-sm font-medium text-slate-300"
            @click="scrollToSection('tech')"
          >
            Tech Stack
          </button>
          <div class="flex gap-3 pt-2">
            <NuxtLink
              to="/auth/login"
              class="flex-1 rounded-lg border border-white/20 py-2 text-center text-sm font-medium text-white"
            >
              Sign In
            </NuxtLink>
            <NuxtLink
              to="/dashboard"
              class="flex-1 rounded-lg bg-[#ea580c] py-2 text-center text-sm font-semibold text-white"
            >
              Live Preview
            </NuxtLink>
          </div>
        </div>
      </div>
    </header>

    <!-- ============================================ -->
    <!-- HERO SECTION -->
    <!-- ============================================ -->
    <section class="relative overflow-hidden bg-[#0d1117] pt-16">
      <!-- Gradient background decorations -->
      <div
        class="pointer-events-none absolute -right-40 -top-40 h-[600px] w-[600px] rounded-full bg-[#ea580c]/10 blur-[120px]"
      />
      <div
        class="pointer-events-none absolute -left-20 top-1/2 h-[400px] w-[400px] rounded-full bg-blue-500/8 blur-[100px]"
      />
      <!-- Diagonal accent line -->
      <div
        class="pointer-events-none absolute right-0 top-0 h-full w-1/3 bg-gradient-to-bl from-[#ea580c]/5 to-transparent"
      />

      <div
        class="relative mx-auto flex max-w-7xl flex-col items-center px-4 pb-20 pt-20 text-center sm:px-6 sm:pt-28 lg:px-8 lg:pt-32"
      >
        <!-- Badge -->
        <div
          class="mb-6 inline-flex items-center gap-2 rounded-full border border-[#ea580c]/30 bg-[#ea580c]/10 px-4 py-1.5"
        >
          <span class="text-xs font-semibold tracking-wider text-[#ea580c] uppercase"
            >Nuxt 4 Admin Template</span
          >
        </div>

        <h1
          class="mx-auto max-w-4xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl"
        >
          A Viper Nuxt Admin Template
          <br />
          <span class="bg-gradient-to-r from-[#ea580c] to-amber-400 bg-clip-text text-transparent"
            >Web UI Kit & Dashboard</span
          >
        </h1>

        <p class="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-400">
          Viper is a production-ready Nuxt 4 admin template with built-in authentication, RBAC,
          real-time notifications, charts, maps, and a powerful theme engine. Ship your next SaaS
          dashboard in days, not months.
        </p>

        <div class="mt-10 flex flex-wrap items-center justify-center gap-4">
          <NuxtLink
            to="/dashboard"
            class="inline-flex items-center gap-2 rounded-xl bg-[#ea580c] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#ea580c]/25 transition hover:bg-[#dc4f08] hover:shadow-[#ea580c]/40"
          >
            <UIcon name="i-lucide-rocket" class="size-4" />
            Live Preview
          </NuxtLink>
          <button
            class="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3 text-sm font-medium text-white transition hover:bg-white/5"
            @click="scrollToSection('features')"
          >
            <UIcon name="i-lucide-sparkles" class="size-4" />
            Explore Features
          </button>
        </div>

        <!-- Hero Dashboard Preview -->
        <div class="relative mx-auto mt-16 w-full max-w-5xl sm:mt-20">
          <!-- Glow behind image -->
          <div
            class="absolute -inset-4 rounded-3xl bg-gradient-to-r from-[#ea580c]/20 via-purple-500/10 to-blue-500/20 opacity-50 blur-2xl"
          />

          <div
            class="relative overflow-hidden rounded-2xl border border-white/10 bg-[#161b22] shadow-2xl"
          >
            <!-- Browser chrome bar -->
            <div class="flex items-center gap-2 border-b border-white/10 bg-[#1c2128] px-4 py-3">
              <span class="size-3 rounded-full bg-[#ff5f56]" />
              <span class="size-3 rounded-full bg-[#ffbd2e]" />
              <span class="size-3 rounded-full bg-[#27c93f]" />
              <div
                class="ml-3 flex-1 rounded-md bg-[#0d1117] px-3 py-1 text-center text-xs text-slate-500"
              >
                viper-admin.app/dashboard
              </div>
            </div>

            <!-- Dashboard screenshot placeholder - gradient preview -->
            <div
              class="relative aspect-video w-full bg-gradient-to-br from-[#0d1117] via-[#161b22] to-[#0d1117]"
            >
              <!-- Simulated dashboard UI -->
              <div class="absolute inset-0 flex">
                <!-- Sidebar mock -->
                <div class="hidden w-56 border-r border-white/5 bg-[#0d1117]/80 p-4 sm:block">
                  <div class="mb-6 flex items-center gap-2">
                    <img src="/favicon.svg" alt="" class="size-6" />
                    <span class="text-xs font-bold text-white">Viper Admin</span>
                  </div>
                  <div class="space-y-1.5">
                    <div
                      class="flex items-center gap-2 rounded-md bg-[#ea580c]/15 px-2.5 py-1.5 text-xs text-[#ea580c]"
                    >
                      <div class="size-3 rounded bg-[#ea580c]/30" />
                      Dashboard
                    </div>
                    <div
                      v-for="item in [
                        'Analytics',
                        'Users',
                        'Notifications',
                        'Settings',
                        'Components',
                        'Charts',
                      ]"
                      :key="item"
                      class="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-slate-500"
                    >
                      <div class="size-3 rounded bg-white/5" />
                      {{ item }}
                    </div>
                  </div>
                </div>

                <!-- Main content mock -->
                <div class="flex-1 p-4 sm:p-5">
                  <!-- Welcome bar -->
                  <div class="mb-4 rounded-lg border border-white/5 bg-white/3 p-3">
                    <div class="text-xs font-semibold text-white">Welcome back, Shubham</div>
                    <div class="mt-0.5 text-[10px] text-slate-500">
                      Monitor user activity and system health
                    </div>
                  </div>

                  <!-- KPI Cards -->
                  <div class="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <div
                      v-for="kpi in [
                        { label: 'Users', value: '2,480' },
                        { label: 'Sessions', value: '412' },
                        { label: 'Signups', value: '184' },
                        { label: 'Events', value: '27' },
                      ]"
                      :key="kpi.label"
                      class="rounded-lg border border-white/5 bg-white/3 p-2.5"
                    >
                      <div class="text-[9px] font-medium tracking-wider text-slate-500 uppercase">
                        {{ kpi.label }}
                      </div>
                      <div class="mt-1 text-sm font-bold text-white sm:text-lg">
                        {{ kpi.value }}
                      </div>
                    </div>
                  </div>

                  <!-- Chart area mock -->
                  <div class="grid gap-2 sm:grid-cols-2">
                    <div class="rounded-lg border border-white/5 bg-white/3 p-3">
                      <div class="mb-2 text-[10px] font-medium text-slate-400">User Growth</div>
                      <!-- SVG mini chart -->
                      <svg viewBox="0 0 200 60" class="h-12 w-full text-[#ea580c]">
                        <polyline
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                          points="0,50 30,45 60,40 90,30 120,25 150,15 200,10"
                        />
                        <polyline
                          fill="none"
                          stroke="#475569"
                          stroke-width="1.5"
                          stroke-dasharray="4,3"
                          points="0,55 30,52 60,48 90,42 120,38 150,35 200,30"
                        />
                      </svg>
                    </div>
                    <div class="rounded-lg border border-white/5 bg-white/3 p-3">
                      <div class="mb-2 text-[10px] font-medium text-slate-400">
                        Status Breakdown
                      </div>
                      <!-- SVG donut mock -->
                      <svg viewBox="0 0 60 60" class="mx-auto h-12">
                        <circle
                          cx="30"
                          cy="30"
                          r="22"
                          fill="none"
                          stroke="#ea580c"
                          stroke-width="6"
                          stroke-dasharray="88 138"
                        />
                        <circle
                          cx="30"
                          cy="30"
                          r="22"
                          fill="none"
                          stroke="#eab308"
                          stroke-width="6"
                          stroke-dasharray="30 138"
                          stroke-dashoffset="-88"
                        />
                        <circle
                          cx="30"
                          cy="30"
                          r="22"
                          fill="none"
                          stroke="#059669"
                          stroke-width="6"
                          stroke-dasharray="20 138"
                          stroke-dashoffset="-118"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================ -->
    <!-- DEMOS SECTION -->
    <!-- ============================================ -->
    <section id="demos" class="bg-[#f8f9fa] py-20 dark:bg-[#0d1117] lg:py-28">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <span class="text-xs font-semibold tracking-wider text-[#ea580c] uppercase">Demos</span>
          <h2
            class="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
          >
            Viper Theme Demos
          </h2>
          <p class="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">
            Explore the pre-built pages and layouts. Every demo is fully functional with real
            components, real data, and real interactions.
          </p>
        </div>

        <div class="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <NuxtLink
            v-for="demo in demoPages"
            :key="demo.title"
            :to="demo.to"
            class="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-white/10 dark:bg-[#161b22]"
          >
            <!-- Demo thumbnail -->
            <div
              class="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-[#1c2128] dark:to-[#0d1117]"
            >
              <!-- Placeholder UI -->
              <div
                class="absolute inset-3 rounded-lg border border-slate-200/50 bg-white/80 p-2 dark:border-white/5 dark:bg-[#0d1117]/80"
              >
                <div class="mb-2 flex gap-1">
                  <div class="h-1 w-6 rounded bg-[#ea580c]/40" />
                  <div class="h-1 w-10 rounded bg-slate-300/50 dark:bg-white/10" />
                </div>
                <div class="grid grid-cols-3 gap-1">
                  <div class="h-4 rounded bg-slate-200/80 dark:bg-white/5" />
                  <div class="h-4 rounded bg-slate-200/80 dark:bg-white/5" />
                  <div class="h-4 rounded bg-slate-200/80 dark:bg-white/5" />
                </div>
                <div class="mt-1.5 h-8 rounded bg-slate-100 dark:bg-white/3" />
                <div class="mt-1 flex gap-1">
                  <div class="h-5 flex-1 rounded bg-slate-100 dark:bg-white/3" />
                  <div class="h-5 flex-1 rounded bg-slate-100 dark:bg-white/3" />
                </div>
              </div>

              <!-- Hover overlay -->
              <div
                class="absolute inset-0 flex items-center justify-center bg-[#ea580c]/0 transition-colors group-hover:bg-[#ea580c]/10"
              >
                <span
                  class="inline-flex items-center gap-1 rounded-full bg-[#ea580c] px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100"
                >
                  <UIcon name="i-lucide-external-link" class="size-3" />
                  Preview
                </span>
              </div>
            </div>

            <div class="p-4">
              <h3
                class="text-sm font-semibold text-slate-900 group-hover:text-[#ea580c] dark:text-white"
              >
                {{ demo.title }}
              </h3>
              <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {{ demo.description }}
              </p>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- ============================================ -->
    <!-- FEATURES SECTION -->
    <!-- ============================================ -->
    <section id="features" class="bg-white py-20 dark:bg-[#0a0a0a] lg:py-28">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <span class="text-xs font-semibold tracking-wider text-[#ea580c] uppercase"
            >Features</span
          >
          <h2
            class="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
          >
            Key Features
          </h2>
          <p class="mt-4 text-base text-slate-600 dark:text-slate-400">
            Everything you need to build a production-grade admin panel. No compromises on quality,
            security, or developer experience.
          </p>
        </div>

        <div class="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <div
            v-for="feature in features"
            :key="feature.title"
            class="group rounded-xl border border-slate-200 bg-white p-6 transition-all hover:border-[#ea580c]/30 hover:shadow-lg dark:border-white/10 dark:bg-[#161b22] dark:hover:border-[#ea580c]/30"
          >
            <div
              class="mb-4 flex size-11 items-center justify-center rounded-lg bg-[#ea580c]/10 transition-colors group-hover:bg-[#ea580c]/20"
            >
              <UIcon :name="feature.icon" class="size-5 text-[#ea580c]" />
            </div>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white">
              {{ feature.title }}
            </h3>
            <p class="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {{ feature.description }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================ -->
    <!-- TECH STACK SECTION -->
    <!-- ============================================ -->
    <section id="tech" class="bg-[#f8f9fa] py-20 dark:bg-[#0d1117] lg:py-24">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <span class="text-xs font-semibold tracking-wider text-[#ea580c] uppercase"
            >Tech Stack</span
          >
          <h2
            class="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
          >
            Built With Modern Tools
          </h2>
          <p class="mt-4 text-base text-slate-600 dark:text-slate-400">
            Industry-standard technologies chosen for performance, reliability, and developer
            happiness.
          </p>
        </div>

        <div class="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
          <div
            v-for="tech in techStack"
            :key="tech.name"
            class="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-6 text-center transition-all hover:border-[#ea580c]/30 hover:shadow-md dark:border-white/10 dark:bg-[#161b22]"
          >
            <div
              class="flex size-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5"
            >
              <UIcon :name="tech.icon" class="size-6 text-slate-700 dark:text-slate-300" />
            </div>
            <span class="text-sm font-medium text-slate-700 dark:text-slate-300">{{
              tech.name
            }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================ -->
    <!-- CTA SECTION -->
    <!-- ============================================ -->
    <section class="bg-white py-20 dark:bg-[#0a0a0a] lg:py-24">
      <div class="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <h2 class="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Get Started With Viper
        </h2>
        <p class="mx-auto mt-4 max-w-xl text-base text-slate-600 dark:text-slate-400">
          Jump in with Viper, an admin template for building dashboards and admin panels. Focus on
          your product, not the boilerplate.
        </p>
        <div class="mt-8 flex flex-wrap items-center justify-center gap-4">
          <NuxtLink
            to="/dashboard"
            class="inline-flex items-center gap-2 rounded-xl bg-[#ea580c] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#ea580c]/25 transition hover:bg-[#dc4f08]"
          >
            <UIcon name="i-lucide-rocket" class="size-4" />
            Launch Demo
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- ============================================ -->
    <!-- FOOTER -->
    <!-- ============================================ -->
    <footer
      class="border-t border-slate-200 bg-[#f8f9fa] py-8 dark:border-white/10 dark:bg-[#0d1117]"
    >
      <div class="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <div class="flex items-center justify-center gap-2">
          <img src="/favicon.svg" alt="Viper" class="size-5" />
          <span class="text-sm font-semibold text-slate-700 dark:text-slate-300">Viper</span>
        </div>
        <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">
          &copy; {{ new Date().getFullYear() }} Made with
          <UIcon name="i-lucide-heart" class="inline-block size-3 text-[#ea580c]" />
          by Oranbyte
        </p>
      </div>
    </footer>
  </div>
</template>
