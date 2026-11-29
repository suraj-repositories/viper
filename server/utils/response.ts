import type { H3Event } from 'h3'
import { setResponseStatus } from 'h3'
import type { ApiErrorResponse, ApiSuccessResponse, PaginationMeta } from '#shared/types/api'

export interface SendSuccessOptions {
  message?: string
  statusCode?: number
  meta?: PaginationMeta
}

export interface SendErrorOptions {
  statusCode?: number
  code: string
  message: string
  details?: unknown
}

/**
 * Sends a standardized JSON success response and sets the HTTP status code.
 */
export function sendSuccess<T>(
  event: H3Event,
  data: T,
  options: SendSuccessOptions = {},
): ApiSuccessResponse<T> {
  const { message, statusCode = 200, meta } = options
  setResponseStatus(event, statusCode)

  const response: ApiSuccessResponse<T> = {
    success: true,
    data,
  }

  if (message !== undefined) {
    response.message = message
  }

  if (meta !== undefined) {
    response.meta = meta
  }

  return response
}

/**
 * Sends a standardized JSON error response and sets the HTTP status code.
 */
export function sendError(event: H3Event, options: SendErrorOptions): ApiErrorResponse {
  const { statusCode = 500, code, message, details } = options
  setResponseStatus(event, statusCode)

  const response: ApiErrorResponse = {
    success: false,
    error: {
      code,
      message,
    },
  }

  if (details !== undefined) {
    response.error.details = details
  }

  return response
}

/**
 * Builds pagination metadata for list endpoints.
 */
export function buildPaginationMeta(page: number, limit: number, total: number): PaginationMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  }
}
