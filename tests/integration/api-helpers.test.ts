import { describe, expect, it, vi } from 'vitest'

import { AppError } from '../../server/utils/error-handler'
import { buildPaginationMeta } from '../../server/utils/response'
import { getPaginationOffset } from '../../server/repositories/base'

vi.mock('h3', () => ({
  defineEventHandler: (fn: unknown) => fn,
  isError: () => false,
  setResponseStatus: () => {},
}))

describe('API and repository helpers', () => {
  it('computes pagination offset and metadata accurately', () => {
    const pager = getPaginationOffset(2, 25)
    expect(pager.offset).toBe(25)
    expect(pager.limit).toBe(25)
    expect(pager.toMeta(60)).toEqual({
      page: 2,
      limit: 25,
      total: 60,
      totalPages: 3,
    })
  })

  it('builds PaginationMeta with minimum 1 page', () => {
    expect(buildPaginationMeta(1, 20, 0).totalPages).toBe(1)
  })

  it('constructs structured AppError instances', () => {
    const err = new AppError({
      statusCode: 403,
      code: 'FORBIDDEN',
      message: 'Access denied',
    })
    expect(err.statusCode).toBe(403)
    expect(err.code).toBe('FORBIDDEN')
    expect(err.message).toBe('Access denied')
  })
})
