import type { EventHandlerRequest, H3Event } from 'h3'
import { defineEventHandler, isError } from 'h3'
import { ZodError } from 'zod'
import { sendError } from './response'

export interface AppErrorOptions {
  statusCode?: number
  code: string
  message: string
  details?: unknown
}

/**
 * Structured application error that maps cleanly to standardized API error responses.
 */
export class AppError extends Error {
  readonly statusCode: number
  readonly code: string
  readonly details?: unknown

  constructor(options: AppErrorOptions) {
    super(options.message)
    this.name = 'AppError'
    this.statusCode = options.statusCode ?? 400
    this.code = options.code
    this.details = options.details
  }
}

/**
 * Wraps a Nitro event handler with centralized error handling and standardized error responses.
 */
export function defineSafeEventHandler<T, Req extends EventHandlerRequest = EventHandlerRequest>(
  handler: (event: H3Event<Req>) => Promise<T> | T,
) {
  return defineEventHandler<Req>(async (event) => {
    try {
      return await handler(event)
    } catch (error) {
      if (error instanceof AppError) {
        return sendError(event, {
          statusCode: error.statusCode,
          code: error.code,
          message: error.message,
          details: error.details,
        })
      }

      if (error instanceof ZodError) {
        return sendError(event, {
          statusCode: 400,
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: error.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        })
      }

      if (isError(error)) {
        return sendError(event, {
          statusCode: error.statusCode || 500,
          code: 'HTTP_ERROR',
          message: error.statusMessage || error.message || 'Request failed',
        })
      }

      console.error('[API Error]', error)

      return sendError(event, {
        statusCode: 500,
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
      })
    }
  })
}
