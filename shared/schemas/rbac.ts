import { z } from 'zod'

export const createRoleSchema = z.object({
  name: z.string().trim().min(2, 'Role name is required').max(64),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens')
    .optional(),
  description: z.string().trim().max(500).optional(),
  permissionIds: z.array(z.string().uuid()).optional().default([]),
})

export const updateRoleSchema = z.object({
  name: z.string().trim().min(2).max(64).optional(),
  description: z.string().trim().max(500).nullable().optional(),
  permissionIds: z.array(z.string().uuid()).optional(),
})

export const syncRolePermissionsSchema = z.object({
  permissionIds: z.array(z.string().uuid()),
})

export const createPermissionSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9:_-]+$/, 'Invalid permission slug format'),
  module: z.string().trim().min(2).max(64),
  description: z.string().trim().max(500).optional(),
})

export type CreateRoleInput = z.infer<typeof createRoleSchema>
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>
export type CreatePermissionInput = z.infer<typeof createPermissionSchema>
