import { describe, expect, it } from 'vitest'
import { constantTimeEqual, generateSecureToken, hashToken } from '../../server/utils/tokens'

describe('tokens utility', () => {
  it('generates random hex tokens of expected length', () => {
    const t1 = generateSecureToken(32)
    const t2 = generateSecureToken(32)
    expect(t1).toHaveLength(64)
    expect(t1).not.toBe(t2)
  })

  it('hashes tokens deterministically with SHA-256', () => {
    const raw = 'sample-token'
    expect(hashToken(raw)).toBe(hashToken(raw))
    expect(hashToken(raw)).not.toBe(raw)
  })

  it('compares strings in constant time', () => {
    expect(constantTimeEqual('abc', 'abc')).toBe(true)
    expect(constantTimeEqual('abc', 'abd')).toBe(false)
    expect(constantTimeEqual('abc', 'abcd')).toBe(false)
  })
})
