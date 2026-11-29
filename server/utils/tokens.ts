import { randomBytes, createHash, timingSafeEqual } from 'node:crypto'

/**
 * Generates a cryptographically secure random token encoded as URL-safe hex.
 */
export function generateSecureToken(byteLength = 32): string {
  return randomBytes(byteLength).toString('hex')
}

/**
 * Hashes a raw token using SHA-256 for safe database storage.
 */
export function hashToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex')
}

/**
 * Constant-time string comparison to prevent timing side-channel leaks.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) {
    return false
  }
  return timingSafeEqual(bufA, bufB)
}
