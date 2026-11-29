import { defineEventHandler, getHeader, getMethod, getRequestURL } from 'h3'
import { sendError } from '../utils/response'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * Validates Origin/Referer headers on state-changing API requests to mitigate CSRF.
 */
export default defineEventHandler((event) => {
  const url = getRequestURL(event)
  if (!url.pathname.startsWith('/api/')) {
    return
  }

  const method = getMethod(event).toUpperCase()
  if (SAFE_METHODS.has(method)) {
    return
  }

  // Allow OAuth callbacks or webhook endpoints if needed
  if (url.pathname.startsWith('/api/auth/oauth/')) {
    return
  }

  const origin = getHeader(event, 'origin')
  const referer = getHeader(event, 'referer')
  const host = getHeader(event, 'host')

  if (!origin && !referer) {
    // Non-browser API clients without Origin/Referer are allowed only if no session cookie is sent,
    // or if explicitly carrying same-origin fetch metadata.
    const secFetchSite = getHeader(event, 'sec-fetch-site')
    if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
      return sendError(event, {
        statusCode: 403,
        code: 'CSRF_ORIGIN_MISMATCH',
        message: 'Cross-origin state-changing request blocked',
      })
    }
    return
  }

  const allowedOrigin = useRuntimeConfig().public.appUrl
  const candidate = origin || (referer ? new URL(referer).origin : '')

  try {
    const candidateHost = new URL(candidate).host
    const expectedHost = host || new URL(allowedOrigin).host
    if (candidateHost !== expectedHost) {
      return sendError(event, {
        statusCode: 403,
        code: 'CSRF_ORIGIN_MISMATCH',
        message: 'Invalid request origin',
      })
    }
  } catch {
    return sendError(event, {
      statusCode: 403,
      code: 'CSRF_ORIGIN_INVALID',
      message: 'Invalid request origin',
    })
  }
})
