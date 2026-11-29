export interface ViperNavItem {
  label: string
  to: string
  icon: string
  permission?: string
}

export interface ViperConfig {
  app: {
    name: string
    description: string
    logoIcon: string
  }
  modules: {
    analytics: boolean
    userManagement: boolean
    rbac: boolean
    notifications: boolean
    auditLogs: boolean
    twoFactorAuth: boolean
  }
  auth: {
    allowRegistration: boolean
    requireEmailVerification: boolean
    providers: {
      credentials: boolean
      google: boolean
      github: boolean
    }
  }
  theme: {
    defaultPalette: string
    defaultColorMode: 'light' | 'dark' | 'system'
    defaultFont: 'Inter' | 'Geist' | 'Plus Jakarta Sans'
    defaultRadius: 'none' | 'sm' | 'md' | 'lg' | 'full'
    defaultDensity: 'compact' | 'comfortable' | 'spacious'
    defaultSidebarStyle: 'default' | 'tinted' | 'bordered' | 'icons-only'
  }
  navigation: {
    main: ViperNavItem[]
    admin: ViperNavItem[]
    settings: ViperNavItem[]
  }
  features: {
    commandPalette: boolean
    maintenanceMode: boolean
    enforceZeroEmoji: boolean
  }
}

export const viperConfig: ViperConfig = {
  app: {
    name: 'Viper',
    description: 'Production-ready Nuxt 4 Authentication & Dashboard Boilerplate.',
    logoIcon: 'i-lucide-shield-check',
  },
  modules: {
    analytics: true,
    userManagement: true,
    rbac: true,
    notifications: true,
    auditLogs: true,
    twoFactorAuth: true,
  },
  auth: {
    allowRegistration: true,
    requireEmailVerification: true,
    providers: {
      credentials: true,
      google: true,
      github: true,
    },
  },
  theme: {
    defaultPalette: 'Monochrome',
    defaultColorMode: 'system',
    defaultFont: 'Inter',
    defaultRadius: 'md',
    defaultDensity: 'comfortable',
    defaultSidebarStyle: 'default',
  },
  navigation: {
    main: [
      { label: 'Dashboard', to: '/dashboard', icon: 'i-lucide-layout-dashboard' },
      { label: 'Analytics', to: '/dashboard/analytics', icon: 'i-lucide-bar-chart-3' },
      { label: 'Notifications', to: '/notifications', icon: 'i-lucide-bell' },
    ],
    admin: [
      { label: 'Users', to: '/users', icon: 'i-lucide-users', permission: 'users:read' },
      { label: 'Roles', to: '/roles', icon: 'i-lucide-shield', permission: 'roles:read' },
      {
        label: 'Permissions',
        to: '/permissions',
        icon: 'i-lucide-key-round',
        permission: 'permissions:read',
      },
      {
        label: 'Audit Logs',
        to: '/audit-logs',
        icon: 'i-lucide-file-text',
        permission: 'audit:read',
      },
      { label: 'Login History', to: '/login-history', icon: 'i-lucide-history' },
    ],
    settings: [
      { label: 'Profile', to: '/settings/profile', icon: 'i-lucide-user' },
      { label: 'Security', to: '/settings/security', icon: 'i-lucide-lock' },
      { label: 'Appearance', to: '/settings/appearance', icon: 'i-lucide-palette' },
      { label: 'Notifications', to: '/settings/notifications', icon: 'i-lucide-bell-ring' },
      {
        label: 'Application',
        to: '/settings/application',
        icon: 'i-lucide-settings',
        permission: 'settings:manage',
      },
    ],
  },
  features: {
    commandPalette: true,
    maintenanceMode: false,
    enforceZeroEmoji: true,
  },
}

export default viperConfig
