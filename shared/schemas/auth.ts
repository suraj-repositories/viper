import { z } from 'zod'
import { emailSchema } from './common'

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must not exceed 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'Username must be at least 3 characters')
    .max(32, 'Username must not exceed 32 characters')
    .regex(/^[a-z0-9_]+$/, 'Username can only contain lowercase letters, numbers, and underscores'),
  email: emailSchema,
  password: passwordSchema,
  acceptTerms: z.literal(true, { message: 'You must accept the terms of service' }),
})

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Email or username is required'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false),
})

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(1, 'Verification token is required'),
})

export const resendVerificationSchema = z.object({
  email: emailSchema,
})

export const forgotPasswordSchema = z.object({
  email: emailSchema,
})

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, 'Reset token is required'),
  password: passwordSchema,
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordSchema,
})

export const twoFactorVerifySchema = z.object({
  code: z.string().trim().min(6, 'Verification code is required').max(32),
  rememberMe: z.boolean().optional().default(false),
})

export const twoFactorEnableSchema = z.object({
  code: z.string().trim().length(6, 'Enter a 6-digit authenticator code'),
})

export const twoFactorDisableSchema = z.object({
  password: z.string().min(1, 'Password is required to disable 2FA'),
})

export const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Password is required'),
  hardDelete: z.boolean().optional().default(false),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
export type TwoFactorVerifyInput = z.infer<typeof twoFactorVerifySchema>
