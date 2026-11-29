# Role & Permission Management (RBAC)

## Server-Side Enforcement

Use `requireRole` or `requirePermission` from `server/utils/rbac.ts` inside `defineSafeEventHandler`:

```ts
export default defineSafeEventHandler(async (event) => {
  const { session } = await requirePermission(event, 'users:read')
  return sendSuccess(event, { userId: session.userId })
})
```

`super-admin` automatically bypasses permission checks.

## Client-Side Checks

- **Route Middleware:**
  ```ts
  definePageMeta({
    layout: 'dashboard',
    middleware: 'permission',
    permission: 'users:read',
  })
  ```
- **Component Guard:** `<AppPermissionGuard permission="users:create">...</AppPermissionGuard>`
- **Composable:** `const { hasRole, hasPermission, hasAnyPermission } = usePermissions()`
