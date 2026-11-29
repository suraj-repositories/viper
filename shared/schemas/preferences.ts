import { z } from 'zod'

export const preferencesSchema = z.object({
  theme: z.string().min(1).max(32).optional(),
  colorMode: z.enum(['light', 'dark', 'system']).optional(),
  accentColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Invalid hex color')
    .nullable()
    .optional(),
  font: z.enum(['Inter', 'Geist', 'Plus Jakarta Sans']).optional(),
  radius: z.enum(['none', 'sm', 'md', 'lg', 'full']).optional(),
  density: z.enum(['compact', 'comfortable', 'spacious']).optional(),
  sidebarStyle: z.enum(['default', 'tinted', 'bordered', 'icons-only']).optional(),
  notificationsJson: z
    .object({
      emailSecurityAlerts: z.boolean(),
      emailProductUpdates: z.boolean(),
      inAppAll: z.boolean(),
    })
    .optional(),
})

export type PreferencesInput = z.infer<typeof preferencesSchema>
