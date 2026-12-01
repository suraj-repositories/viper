// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  app: {
    head: {
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
  modules: ['@nuxt/eslint', '@nuxt/ui', '@nuxtjs/color-mode', '@pinia/nuxt', '@nuxt/scripts'],
  components: [{ path: '~/components', pathPrefix: false }],
  css: ['~/assets/css/main.css'],
  colorMode: {
    preference: 'light',
    fallback: 'light',
    classSuffix: '',
  },
  icon: {
    collections: ['lucide'],
  },
  fonts: {
    families: [
      { name: 'Inter', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'Geist', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'Plus Jakarta Sans', provider: 'google', weights: [500, 600, 700] },
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500, 600] },
    ],
  },
  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL || '',
    authSessionSecret: process.env.AUTH_SESSION_SECRET || '',
    authTotpEncryptionKey: process.env.AUTH_TOTP_ENCRYPTION_KEY || '',
    authSessionMaxAgeDays: Number(process.env.AUTH_SESSION_MAX_AGE_DAYS || 7),
    authRememberMeDays: Number(process.env.AUTH_REMEMBER_ME_DAYS || 30),
    oauth: {
      googleClientId: process.env.NUXT_OAUTH_GOOGLE_CLIENT_ID || '',
      googleClientSecret: process.env.NUXT_OAUTH_GOOGLE_CLIENT_SECRET || '',
      githubClientId: process.env.NUXT_OAUTH_GITHUB_CLIENT_ID || '',
      githubClientSecret: process.env.NUXT_OAUTH_GITHUB_CLIENT_SECRET || '',
    },
    smtp: {
      host: process.env.SMTP_HOST || '',
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
      from: process.env.SMTP_FROM || 'Viper <noreply@example.com>',
    },
    public: {
      appName: process.env.NUXT_PUBLIC_APP_NAME || 'Viper',
      appUrl: process.env.NUXT_PUBLIC_APP_URL || 'http://localhost:3000',
    },
  },
  routeRules: {
    '/**': {
      headers: {
        'X-Frame-Options': 'DENY',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
        'Content-Security-Policy':
          "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self' https:;",
      },
    },
  },
  typescript: {
    strict: true,
    typeCheck: 'build',
  },
})
