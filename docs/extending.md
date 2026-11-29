# Extending Viper

## Adding a Sidebar Navigation Item

Edit `viper.config.ts` and add an entry to `navigation.main`, `navigation.admin`, or `navigation.settings`:

```ts
{ label: 'Billing', to: '/billing', icon: 'i-lucide-credit-card', permission: 'billing:read' }
```

## Creating a Protected Page

Create `app/pages/billing/index.vue`:

```vue
<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'permission',
  permission: 'billing:read',
})
</script>
```

## Creating a Validated API Endpoint

Create `server/api/billing/index.get.ts` using `defineSafeEventHandler`, `requirePermission`, and `sendSuccess`.
