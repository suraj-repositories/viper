import { defineEventHandler, getRequestURL, sendRedirect } from 'h3'
import { eq } from 'drizzle-orm'
import { getDb } from '../db'
import { appSettings } from '../db/schema'
import { sendError } from '../utils/response'

const BYPASS_PREFIXES = [
  '/maintenance',
  '/auth/login',
  '/api/auth/',
  '/api/health',
  '/api/settings',
]

export default defineEventHandler(async (event) => {
  const pathname = getRequestURL(event).pathname
  if (
    BYPASS_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    pathname.startsWith('/_nuxt/')
  ) {
    return
  }

  try {
    const [row] = await getDb()
      .select({ valueJson: appSettings.valueJson })
      .from(appSettings)
      .where(eq(appSettings.key, 'app.maintenanceMode'))

    if (row?.valueJson !== true) {
      return
    }

    if (pathname.startsWith('/api/')) {
      return sendError(event, {
        statusCode: 503,
        code: 'MAINTENANCE_MODE',
        message: 'Application is currently undergoing scheduled maintenance.',
      })
    }

    return sendRedirect(event, '/maintenance', 302)
  } catch {
    // Do not block requests if DB is not yet migrated/available during bootstrap
  }
})
