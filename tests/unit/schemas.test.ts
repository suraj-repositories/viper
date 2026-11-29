import { describe, expect, it } from 'vitest'
import { loginSchema, registerSchema } from '#shared/schemas/auth'
import { preferencesSchema } from '#shared/schemas/preferences'
import { createRoleSchema } from '#shared/schemas/rbac'
import { createUserSchema } from '#shared/schemas/users'

describe('shared Zod schemas', () => {
  it('validates registration input and rejects weak passwords', () => {
    const ok = registerSchema.safeParse({
      fullName: 'Jane Doe',
      username: 'Jane_Doe',
      email: 'JANE@EXAMPLE.COM',
      password: 'StrongPassword1',
      acceptTerms: true,
    })
    expect(ok.success).toBe(true)
    if (ok.success) {
      expect(ok.data.email).toBe('jane@example.com')
      expect(ok.data.username).toBe('jane_doe')
    }

    const weak = registerSchema.safeParse({
      fullName: 'Jane',
      username: 'jane',
      email: 'jane@example.com',
      password: 'weak',
      acceptTerms: true,
    })
    expect(weak.success).toBe(false)
  })

  it('validates login, role, user, and preferences schemas', () => {
    expect(loginSchema.safeParse({ identifier: 'admin', password: 'secret' }).success).toBe(true)
    expect(createRoleSchema.safeParse({ name: 'Auditor', slug: 'auditor' }).success).toBe(true)
    expect(
      createUserSchema.safeParse({
        email: 'u@example.com',
        username: 'user_1',
        fullName: 'User One',
        password: 'Password123',
      }).success,
    ).toBe(true)
    expect(preferencesSchema.safeParse({ accentColor: '#2563EB', font: 'Inter' }).success).toBe(
      true,
    )
    expect(preferencesSchema.safeParse({ accentColor: 'not-a-hex' }).success).toBe(false)
  })
})
