import { scryptSync, timingSafeEqual } from 'node:crypto'
import { hash as argon2Hash, verify as argon2Verify, Algorithm } from '@node-rs/argon2'

const ARGON2_OPTIONS = {
  algorithm: Algorithm.Argon2id,
  memoryCost: 19_456, // 19 MiB (OWASP minimum)
  timeCost: 2,
  parallelism: 1,
}

/**
 * Hashes a plain-text password using Argon2id.
 */
export async function hashPassword(plainPassword: string): Promise<string> {
  return argon2Hash(plainPassword, ARGON2_OPTIONS)
}

/**
 * Verifies a plain-text password against a stored hash (supports Argon2id and legacy scrypt$ seed hashes).
 */
export async function verifyPassword(storedHash: string, plainPassword: string): Promise<boolean> {
  if (storedHash.startsWith('scrypt$')) {
    const [, salt, expectedHex] = storedHash.split('$')
    if (!salt || !expectedHex) return false
    const derived = scryptSync(plainPassword, salt, 64)
    const expected = Buffer.from(expectedHex, 'hex')
    if (derived.length !== expected.length) return false
    return timingSafeEqual(derived, expected)
  }

  try {
    return await argon2Verify(storedHash, plainPassword, ARGON2_OPTIONS)
  } catch {
    return false
  }
}
