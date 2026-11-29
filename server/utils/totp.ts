import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from 'node:crypto'
import * as OTPAuth from 'otpauth'
import QRCode from 'qrcode'
import { constantTimeEqual, hashToken } from './tokens'

const APP_ISSUER = 'Viper'

function getEncryptionKey(): Buffer {
  const raw =
    useRuntimeConfig().authTotpEncryptionKey ||
    useRuntimeConfig().authSessionSecret ||
    'viper-dev-totp-fallback-secret-key'
  return createHash('sha256').update(raw).digest()
}

export function encryptTotpSecret(plainSecret: string): string {
  const key = getEncryptionKey()
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const encrypted = Buffer.concat([cipher.update(plainSecret, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`
}

export function decryptTotpSecret(payload: string): string {
  const [ivHex, tagHex, encHex] = payload.split(':')
  if (!ivHex || !tagHex || !encHex) {
    throw new Error('Malformed encrypted TOTP secret')
  }
  const key = getEncryptionKey()
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'))
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'))
  const decrypted = Buffer.concat([decipher.update(Buffer.from(encHex, 'hex')), decipher.final()])
  return decrypted.toString('utf8')
}

export async function generateTotpSetup(email: string) {
  const secret = new OTPAuth.Secret({ size: 20 })
  const totp = new OTPAuth.TOTP({
    issuer: APP_ISSUER,
    label: email,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret,
  })

  const otpauthUri = totp.toString()
  const qrCodeDataUrl = await QRCode.toDataURL(otpauthUri, {
    width: 220,
    margin: 2,
  })

  return {
    secretBase32: secret.base32,
    otpauthUri,
    qrCodeDataUrl,
  }
}

export function verifyTotpCode(secretBase32: string, code: string): boolean {
  const totp = new OTPAuth.TOTP({
    issuer: APP_ISSUER,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secretBase32),
  })

  const delta = totp.validate({ token: code.replace(/\s+/g, ''), window: 1 })
  return delta !== null
}

export function generateRecoveryCodes(count = 8): string[] {
  return Array.from({ length: count }, () => {
    const partA = randomBytes(2).toString('hex').toUpperCase()
    const partB = randomBytes(2).toString('hex').toUpperCase()
    return `${partA}-${partB}`
  })
}

export function hashRecoveryCode(code: string): string {
  return hashToken(code.trim().toUpperCase())
}

export function signTwoFactorChallenge(userId: string): string {
  const exp = Date.now() + 5 * 60 * 1000
  const payload = `${userId}.${exp}`
  const sig = createHmac('sha256', getEncryptionKey()).update(payload).digest('hex')
  return `${payload}.${sig}`
}

export function verifyTwoFactorChallenge(token: string): string | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [userId, expStr, sig] = parts
  if (!userId || !expStr || !sig) return null

  const exp = Number(expStr)
  if (!Number.isFinite(exp) || exp < Date.now()) return null

  const expectedSig = createHmac('sha256', getEncryptionKey())
    .update(`${userId}.${expStr}`)
    .digest('hex')

  return constantTimeEqual(sig, expectedSig) ? userId : null
}
