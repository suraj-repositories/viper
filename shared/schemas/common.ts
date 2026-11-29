import { z } from 'zod'

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  sortBy: z.string().trim().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

export const emailSchema = z.string().trim().toLowerCase().email('Invalid email address')

export const uuidParamSchema = z.object({
  id: z.string().uuid('Invalid resource ID'),
})

export type PaginationInput = z.infer<typeof paginationSchema>
