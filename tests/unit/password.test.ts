import { describe, expect, it } from 'vitest'
import { hashPassword, verifyPassword } from '../../server/utils/password'

describe('password utility (Argon2id)', () => {
  it('hashes and verifies a valid password', async () => {
    const hash = await hashPassword('ViperPass!2026')
    expect(hash.startsWith('$argon2id$')).toBe(true)
    expect(await verifyPassword(hash, 'ViperPass!2026')).toBe(true)
    expect(await verifyPassword(hash, 'WrongPass!2026')).toBe(false)
  })

  it('verifies legacy scrypt$ seed hashes', async () => {
    const { randomBytes, scryptSync } = await import('node:crypto')
    const salt = randomBytes(16).toString('hex')
    const derived = scryptSync('SeedPass123', salt, 64).toString('hex')
    const stored = `scrypt$${salt}$${derived}`

    expect(await verifyPassword(stored, 'SeedPass123')).toBe(true)
    expect(await verifyPassword(stored, 'WrongPass')).toBe(false)
  })
})
