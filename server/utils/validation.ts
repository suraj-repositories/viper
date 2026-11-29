import type { H3Event } from 'h3'
import { getQuery, getRouterParams, readBody } from 'h3'
import type { z, ZodType } from 'zod'
import { AppError } from './error-handler'

function formatZodIssues(error: z.ZodError) {
  return error.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }))
}

/**
 * Parses and validates the JSON request body against a Zod schema.
 */
export async function readValidatedBodyWithZod<T extends ZodType>(
  event: H3Event,
  schema: T,
): Promise<z.infer<T>> {
  const body = await readBody(event)
  const result = schema.safeParse(body ?? {})

  if (!result.success) {
    throw new AppError({
      statusCode: 400,
      code: 'VALIDATION_ERROR',
      message: 'Request body validation failed',
      details: formatZodIssues(result.error),
    })
  }

  return result.data
}

/**
 * Parses and validates URL query parameters against a Zod schema.
 */
export function getValidatedQueryWithZod<T extends ZodType>(event: H3Event, schema: T): z.infer<T> {
  const query = getQuery(event)
  const result = schema.safeParse(query)

  if (!result.success) {
    throw new AppError({
      statusCode: 400,
      code: 'VALIDATION_ERROR',
      message: 'Query parameter validation failed',
      details: formatZodIssues(result.error),
    })
  }

  return result.data
}

/**
 * Parses and validates route parameters against a Zod schema.
 */
export function getValidatedParamsWithZod<T extends ZodType>(
  event: H3Event,
  schema: T,
): z.infer<T> {
  const params = getRouterParams(event)
  const result = schema.safeParse(params)

  if (!result.success) {
    throw new AppError({
      statusCode: 400,
      code: 'VALIDATION_ERROR',
      message: 'Route parameter validation failed',
      details: formatZodIssues(result.error),
    })
  }

  return result.data
}
