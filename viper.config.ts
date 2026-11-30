export interface ViperNavItem {
  label: string
  to?: string
  icon?: string
  permission?: string
  action?: 'logout'
  children?: ViperNavItem[]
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
    pages: ViperNavItem[]
    apps: ViperNavItem[]
    general: ViperNavItem[]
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
    defaultPalette: 'Orange',
    defaultColorMode: 'system',
    defaultFont: 'Inter',
    defaultRadius: 'md',
    defaultDensity: 'comfortable',
    defaultSidebarStyle: 'default',
  },
  navigation: {
    main: [
      {
        label: 'Dashboard',
        icon: 'i-lucide-home',
        children: [
          { label: 'Overview', to: '/dashboard', icon: 'i-lucide-layout-dashboard' },
          { label: 'Analytics', to: '/dashboard/analytics', icon: 'i-lucide-bar-chart-3' },
        ],
      },
      { label: 'Notifications', to: '/notifications', icon: 'i-lucide-bell' },
    ],
    pages: [
      {
        label: 'Authentication',
        icon: 'i-lucide-users-round',
        children: [
          { label: 'Log In', to: '/auth/login' },
          { label: 'Register', to: '/auth/register' },
          { label: 'Recover Password', to: '/auth/forgot-password' },
          { label: 'Lock Screen', to: '/auth/lock-screen' },
          { label: 'Confirm Mail', to: '/auth/confirm-mail' },
          { label: 'Email Verification', to: '/auth/verify-email' },
          { label: 'Logout', action: 'logout' },
        ],
      },
      {
        label: 'Error Pages',
        icon: 'i-lucide-alert-octagon',
        children: [
          { label: '403 Forbidden', to: '/403' },
          { label: '404 Not Found', to: '/404' },
          { label: '500 Server Error', to: '/500' },
          { label: 'Maintenance', to: '/maintenance' },
        ],
      },
      {
        label: 'Utility',
        icon: 'i-lucide-file-text',
        children: [
          { label: 'Starter Page', to: '/utility/starter' },
          { label: 'Pricing', to: '/utility/pricing' },
          { label: 'FAQ', to: '/utility/faq' },
          { label: 'Timeline', to: '/utility/timeline' },
          { label: 'Profile', to: '/profile' },
        ],
      },
    ],
    apps: [
      { label: 'Todo List', to: '/apps/todo', icon: 'i-lucide-columns-2' },
      { label: 'Contacts', to: '/apps/contacts', icon: 'i-lucide-map-pin' },
      { label: 'Calendar', to: '/apps/calendar', icon: 'i-lucide-calendar' },
      {
        label: 'Events',
        icon: 'i-lucide-calendar-days',
        children: [
          { label: 'Create an Event', to: '/apps/events/create' },
          { label: 'Event Detail', to: '/apps/events/q3-planning-workshop' },
          { label: 'Event List', to: '/apps/events' },
        ],
      },
    ],
    general: [
      {
        label: 'Components',
        icon: 'i-lucide-box',
        children: [
          { label: 'Overview', to: '/general/components' },
          { label: 'Accordions', to: '/general/components/accordions' },
          { label: 'Alerts', to: '/general/components/alerts' },
          { label: 'Badges', to: '/general/components/badges' },
          { label: 'Breadcrumb', to: '/general/components/breadcrumb' },
          { label: 'Buttons', to: '/general/components/buttons' },
          { label: 'Cards', to: '/general/components/cards' },
          { label: 'Collapse', to: '/general/components/collapse' },
          { label: 'Dropdowns', to: '/general/components/dropdowns' },
          { label: 'Embed Video', to: '/general/components/embed-video' },
          { label: 'Grid', to: '/general/components/grid' },
          { label: 'Images', to: '/general/components/images' },
          { label: 'List Group', to: '/general/components/list-group' },
          { label: 'Modals', to: '/general/components/modals' },
          { label: 'Placeholders', to: '/general/components/placeholders' },
          { label: 'Pagination', to: '/general/components/pagination' },
          { label: 'Popovers', to: '/general/components/popovers' },
          { label: 'Progress', to: '/general/components/progress' },
          { label: 'Scrollspy', to: '/general/components/scrollspy' },
          { label: 'Spinners', to: '/general/components/spinners' },
          { label: 'Tabs', to: '/general/components/tabs' },
          { label: 'Tooltips', to: '/general/components/tooltips' },
        ],
      },
      { label: 'Widgets', to: '/general/widgets', icon: 'i-lucide-aperture' },
      {
        label: 'Extended UI',
        icon: 'i-lucide-cpu',
        children: [{ label: 'Interactive UI', to: '/general/extended-ui' }],
      },
      {
        label: 'Icons',
        icon: 'i-lucide-award',
        children: [{ label: 'Lucide Icons', to: '/general/icons' }],
      },
      {
        label: 'Forms',
        icon: 'i-lucide-briefcase',
        children: [{ label: 'Form Elements', to: '/general/forms' }],
      },
      {
        label: 'Tables',
        icon: 'i-lucide-table',
        children: [{ label: 'Data Tables', to: '/general/tables' }],
      },
      {
        label: 'Charts',
        icon: 'i-lucide-pie-chart',
        children: [
          { label: 'Charts Gallery', to: '/general/charts' },
          { label: 'Line Chart', to: '/general/charts/line' },
          { label: 'Area Chart', to: '/general/charts/area' },
          { label: 'Column Chart', to: '/general/charts/column' },
          { label: 'Bar Chart', to: '/general/charts/bar' },
          { label: 'Mixed Chart', to: '/general/charts/mixed' },
          { label: 'Timeline Chart', to: '/general/charts/timeline' },
          { label: 'Range Area Chart', to: '/general/charts/range-area' },
          { label: 'Funnel Chart', to: '/general/charts/funnel' },
          { label: 'Candlestick Chart', to: '/general/charts/candlestick' },
          { label: 'Boxplot Chart', to: '/general/charts/boxplot' },
          { label: 'Bubble Chart', to: '/general/charts/bubble' },
          { label: 'Scatter Chart', to: '/general/charts/scatter' },
          { label: 'Heatmap Chart', to: '/general/charts/heatmap' },
          { label: 'Treemap Chart', to: '/general/charts/treemap' },
          { label: 'Pie Chart', to: '/general/charts/pie' },
          { label: 'Radialbar Chart', to: '/general/charts/radialbar' },
          { label: 'Radar Chart', to: '/general/charts/radar' },
          { label: 'Polar Chart', to: '/general/charts/polar' },
        ],
      },
      {
        label: 'Maps',
        icon: 'i-lucide-map',
        children: [{ label: 'Vector Maps', to: '/general/maps' }],
      },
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
