import type { SQL } from 'drizzle-orm'
import { asc, desc, sql } from 'drizzle-orm'
import type { AnyPgColumn } from 'drizzle-orm/pg-core'
import { getDb, type DbExecutor } from '../db'
import { buildPaginationMeta } from '../utils/response'
import type { PaginationMeta } from '#shared/types/api'

export interface PaginatedResult<T> {
  items: T[]
  meta: PaginationMeta
}

/**
 * Returns the provided transaction executor or the singleton Drizzle DB instance.
 */
export function resolveExecutor(executor?: DbExecutor): DbExecutor {
  return executor ?? getDb()
}

/**
 * Builds a Drizzle orderBy expression from a column and sort direction.
 */
export function resolveSortOrder(column: AnyPgColumn, order: 'asc' | 'desc' = 'desc'): SQL {
  return order === 'asc' ? asc(column) : desc(column)
}

/**
 * Computes SQL limit/offset and constructs PaginationMeta from total count.
 */
export function getPaginationOffset(page: number, limit: number) {
  const safePage = Math.max(1, page)
  const safeLimit = Math.min(100, Math.max(1, limit))

  return {
    page: safePage,
    limit: safeLimit,
    offset: (safePage - 1) * safeLimit,
    toMeta: (total: number) => buildPaginationMeta(safePage, safeLimit, total),
  }
}

/**
 * Helper to cast SQL `count(*)` to a JavaScript number.
 */
export const countRows = sql<number>`cast(count(*) as integer)`
