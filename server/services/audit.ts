import type { H3Event } from 'h3'
import { getRequestIP } from 'h3'
import { getDb, type DbExecutor } from '../db'
import { auditLogs } from '../db/schema'

const SENSITIVE_KEY_PATTERN =
  /password|token|secret|hash|authorization|cookie|credit|ssn|pin|recovery|key/i

export function redactMetadata(
  input: Record<string, unknown> | null | undefined,
): Record<string, unknown> | null {
  if (!input) return null

  const clean: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(input)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      clean[key] = '[REDACTED]'
      continue
    }

    if (value && typeof value === 'object' && !Array.isArray(value)) {
      clean[key] = redactMetadata(value as Record<string, unknown>)
    } else {
      clean[key] = value
    }
  }
  return clean
}

export interface AuditLogInput {
  actorId?: string | null
  action: string
  resource: string
  resourceId?: string | null
  metadata?: Record<string, unknown> | null
  ipAddress?: string | null
  tx?: DbExecutor
}

export const AuditService = {
  async log(input: AuditLogInput): Promise<void> {
    const db = input.tx ?? getDb()
    await db.insert(auditLogs).values({
      actorId: input.actorId ?? null,
      action: input.action,
      resource: input.resource,
      resourceId: input.resourceId ?? null,
      metadata: redactMetadata(input.metadata),
      ipAddress: input.ipAddress ?? null,
    })
  },

  async logFromEvent(event: H3Event, input: Omit<AuditLogInput, 'ipAddress'>): Promise<void> {
    const ipAddress = getRequestIP(event, { xForwardedFor: true }) || null
    return AuditService.log({
      ...input,
      ipAddress,
    })
  },
}
