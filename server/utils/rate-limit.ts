import type { H3Event } from 'h3'
import { getRequestIP } from 'h3'
import { AppError } from './error-handler'

interface RateLimitBucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, RateLimitBucket>()

export interface RateLimitOptions {
  keyPrefix: string
  identifier?: string
  maxAttempts: number
  windowMs: number
}

/**
 * In-memory sliding/fixed-window rate limiter keyed by IP + optional identifier.
 * Periodically prunes expired buckets to keep memory bounded.
 */
export function enforceRateLimit(event: H3Event, options: RateLimitOptions): void {
  const now = Date.now()
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const key = options.identifier
    ? `${options.keyPrefix}:${ip}:${options.identifier.toLowerCase()}`
    : `${options.keyPrefix}:${ip}`

  if (buckets.size > 10_000) {
    for (const [k, b] of buckets.entries()) {
      if (b.resetAt <= now) {
        buckets.delete(k)
      }
    }
  }

  const existing = buckets.get(key)
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + options.windowMs })
    return
  }

  if (existing.count >= options.maxAttempts) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
    throw new AppError({
      statusCode: 429,
      code: 'RATE_LIMITED',
      message: `Too many requests. Please try again in ${retryAfterSec} seconds.`,
      details: { retryAfter: retryAfterSec },
    })
  }

  existing.count += 1
}

export function clearRateLimit(event: H3Event, keyPrefix: string, identifier?: string): void {
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const key = identifier ? `${keyPrefix}:${ip}:${identifier.toLowerCase()}` : `${keyPrefix}:${ip}`
  buckets.delete(key)
}
