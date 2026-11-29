import { describe, expect, it, vi } from 'vitest'

import { redactMetadata } from '../../server/services/audit'
import { sanitizeFilename, validateImageDataUrl } from '../../server/utils/upload'

vi.mock('h3', () => ({
  getRequestIP: () => '127.0.0.1',
}))

describe('security utilities', () => {
  it('redacts sensitive keys recursively in audit metadata', () => {
    const redacted = redactMetadata({
      email: 'user@example.com',
      password: 'secret',
      nested: {
        accessToken: 'tok_123',
        action: 'update',
      },
    })

    expect(redacted).toEqual({
      email: 'user@example.com',
      password: '[REDACTED]',
      nested: {
        accessToken: '[REDACTED]',
        action: 'update',
      },
    })
  })

  it('sanitizes filenames against path traversal', () => {
    expect(sanitizeFilename('../../etc/passwd')).not.toContain('/')
    expect(sanitizeFilename('avatar final (1).png')).toBe('avatar_final__1_.png')
  })

  it('validates PNG magic bytes in image data URLs', () => {
    const validPngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).toString(
      'base64',
    )
    expect(() => validateImageDataUrl(`data:image/png;base64,${validPngHeader}`)).not.toThrow()
    expect(() => validateImageDataUrl('data:image/png;base64,AAAA')).toThrow()
  })
})
