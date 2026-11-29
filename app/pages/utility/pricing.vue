<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const annual = ref(true)
const toast = useAppToast()

const plans = computed(() => [
  {
    name: 'Starter',
    description: 'For individuals and small internal tools.',
    price: annual.value ? '$15' : '$19',
    featured: false,
    features: [
      'Up to 5 team members',
      'Core RBAC & Auth',
      'Email notifications',
      'Audit logs (7d)',
    ],
  },
  {
    name: 'Pro',
    description: 'For growing SaaS teams needing full control.',
    price: annual.value ? '$39' : '$49',
    featured: true,
    features: [
      'Unlimited team members',
      'Custom roles & matrix',
      '2FA + OAuth providers',
      'Audit logs (90d) & CSV export',
    ],
  },
  {
    name: 'Enterprise',
    description: 'Dedicated security, SLA, and custom integrations.',
    price: annual.value ? '$99' : '$129',
    featured: false,
    features: [
      'SAML SSO & SCIM',
      'Unlimited audit retention',
      'Priority 24/7 support',
      'Dedicated deployment',
    ],
  },
])
</script>

<template>
  <div class="w-full space-y-6">
    <AppPageHeader title="Pricing" subtitle="Transparent plans built for teams of every size.">
      <template #primary>
        <div class="flex items-center gap-2 text-xs">
          <span :class="!annual ? 'font-semibold' : 'text-(--fg-muted)'">Monthly</span>
          <USwitch v-model="annual" />
          <span :class="annual ? 'font-semibold' : 'text-(--fg-muted)'">Annual (Save 20%)</span>
        </div>
      </template>
    </AppPageHeader>

    <div class="grid gap-5 lg:grid-cols-3">
      <div
        v-for="plan in plans"
        :key="plan.name"
        class="flex flex-col justify-between rounded-xl border bg-(--bg-surface) p-6"
        :class="
          plan.featured ? 'border-primary ring-primary/20 ring-1' : 'border-(--border-default)'
        "
      >
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold">{{ plan.name }}</h3>
            <UBadge v-if="plan.featured" color="primary" variant="subtle" size="xs">Popular</UBadge>
          </div>
          <p class="text-xs text-(--fg-muted)">{{ plan.description }}</p>
          <div class="flex items-baseline gap-1">
            <span class="text-3xl font-bold">{{ plan.price }}</span>
            <span class="text-xs text-(--fg-muted)">/ month</span>
          </div>
          <ul class="space-y-2 border-t border-(--border-default) pt-4 text-xs">
            <li v-for="feat in plan.features" :key="feat" class="flex items-center gap-2">
              <UIcon name="i-lucide-check" class="text-primary size-4 shrink-0" />
              <span>{{ feat }}</span>
            </li>
          </ul>
        </div>

        <UButton
          class="mt-6"
          :color="plan.featured ? 'primary' : 'neutral'"
          :variant="plan.featured ? 'solid' : 'outline'"
          block
          @click="toast.success({ title: `Selected ${plan.name} plan` })"
        >
          Choose {{ plan.name }}
        </UButton>
      </div>
    </div>
  </div>
</template>
