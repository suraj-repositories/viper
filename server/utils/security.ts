import { verifyPassword } from './password'

// Precomputed Argon2id dummy hash for constant-time login failure when user does not exist.
const DUMMY_ARGON2_HASH =
  '$argon2id$v=19$m=19456,t=2,p=1$YWFhYWFhYWFhYWFhYWFhYQ$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'

/**
 * Performs a dummy password verification so non-existent accounts take the same time
 * as invalid-password attempts, preventing timing-based account enumeration.
 */
export async function simulatePasswordCheck(plainPassword: string): Promise<void> {
  await verifyPassword(DUMMY_ARGON2_HASH, plainPassword)
}

export const GENERIC_AUTH_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid email, username, or password.',
  FORGOT_PASSWORD_ACCEPTED:
    'If an account with that email exists, a password reset link has been sent.',
  VERIFICATION_SENT:
    'If an unverified account with that email exists, a verification link has been sent.',
} as const
