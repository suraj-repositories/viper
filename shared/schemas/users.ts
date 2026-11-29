import { z } from 'zod'
import { emailSchema, paginationSchema } from './common'
import { passwordSchema } from './auth'

export const userListQuerySchema = paginationSchema.extend({
  status: z.enum(['active', 'pending', 'suspended']).optional(),
  role: z.string().trim().optional(),
  includeDeleted: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
})

export const createUserSchema = z.object({
  email: emailSchema,
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(32)
    .regex(/^[a-z0-9_]+$/),
  fullName: z.string().trim().min(2).max(120),
  password: passwordSchema,
  status: z.enum(['active', 'pending', 'suspended']).default('active'),
  roleIds: z.array(z.string().uuid()).optional().default([]),
  phone: z.string().trim().max(32).optional(),
  bio: z.string().trim().max(500).optional(),
})

export const updateUserSchema = z.object({
  email: emailSchema.optional(),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(32)
    .regex(/^[a-z0-9_]+$/)
    .optional(),
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(32).nullable().optional(),
  bio: z.string().trim().max(500).nullable().optional(),
  timezone: z.string().trim().max(64).optional(),
  language: z.string().trim().max(16).optional(),
  status: z.enum(['active', 'pending', 'suspended']).optional(),
  roleIds: z.array(z.string().uuid()).optional(),
})

export const updateUserStatusSchema = z.object({
  status: z.enum(['active', 'pending', 'suspended']),
})

export const bulkUsersSchema = z.object({
  userIds: z.array(z.string().uuid()).min(1),
  action: z.enum(['activate', 'suspend', 'delete', 'assignRole']),
  roleId: z.string().uuid().optional(),
})

export type UserListQuery = z.infer<typeof userListQuerySchema>
export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
