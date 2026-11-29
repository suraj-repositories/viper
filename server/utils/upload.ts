import { AppError } from './error-handler'

const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp'])

/**
 * Validates a base64 image data URL (MIME type, magic bytes, and max byte size).
 */
export function validateImageDataUrl(dataUrl: string, maxBytes = 2 * 1024 * 1024): void {
  if (dataUrl.startsWith('https://')) {
    return
  }

  const match = /^data:(image\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/i.exec(dataUrl)
  if (!match) {
    throw new AppError({
      statusCode: 400,
      code: 'INVALID_IMAGE_FORMAT',
      message: 'Avatar must be a valid base64 image data URL or HTTPS URL.',
    })
  }

  const mime = match[1]!.toLowerCase()
  const base64Body = match[2]!

  if (!ALLOWED_IMAGE_MIMES.has(mime)) {
    throw new AppError({
      statusCode: 400,
      code: 'UNSUPPORTED_IMAGE_TYPE',
      message: 'Only PNG, JPEG, and WebP images are allowed.',
    })
  }

  const buf = Buffer.from(base64Body, 'base64')
  if (buf.byteLength > maxBytes) {
    throw new AppError({
      statusCode: 400,
      code: 'IMAGE_TOO_LARGE',
      message: `Image must not exceed ${Math.round(maxBytes / (1024 * 1024))} MB.`,
    })
  }

  // Magic bytes verification
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
  const isWebp =
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'

  if (
    (mime === 'image/png' && !isPng) ||
    (mime === 'image/jpeg' && !isJpeg) ||
    (mime === 'image/webp' && !isWebp)
  ) {
    throw new AppError({
      statusCode: 400,
      code: 'IMAGE_MAGIC_MISMATCH',
      message: 'Image file signature does not match declared MIME type.',
    })
  }
}

/**
 * Sanitizes a user-supplied filename to prevent path traversal.
 */
export function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.{2,}/g, '.')
}
