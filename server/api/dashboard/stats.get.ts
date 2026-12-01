import { getQuery } from 'h3'
import { and, desc, eq, gt, gte, isNull } from 'drizzle-orm'
import { getDb } from '../../db'
import { auditLogs, loginHistory, sessions, userProfiles, users } from '../../db/schema'
import { countRows } from '../../repositories/base'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { sendSuccess } from '../../utils/response'
import { requireAuth } from '../../utils/session'

export default defineSafeEventHandler(async (event) => {
  await requireAuth(event)

  const query = getQuery(event)
  const range = query.range === '7d' || query.range === '90d' ? query.range : '30d'
  const useDemo = query.demo !== 'false'

  if (useDemo) {
    return sendSuccess(event, {
      isDemo: true,
      range,
      kpis: {
        totalUsers: 2480,
        activeSessions: 412,
        newSignups: 184,
        securityEvents: 27,
      },
      userGrowth: {
        labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'],
        current: [1820, 1950, 2080, 2210, 2340, 2480],
        previous: [1410, 1500, 1620, 1710, 1790, 1890],
      },
      activityTraffic: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        logins: [320, 410, 380, 450, 490, 210, 185],
        auditEvents: [95, 120, 110, 142, 165, 60, 48],
      },
      statusBreakdown: {
        labels: ['Active', 'Pending', 'Suspended'],
        data: [2190, 215, 75],
      },
      geo: {
        choropleth: [
          { country: 'United States of America', value: 940 },
          { country: 'United Kingdom', value: 380 },
          { country: 'Germany', value: 310 },
          { country: 'India', value: 420 },
          { country: 'Canada', value: 210 },
          { country: 'Australia', value: 160 },
        ],
        markers: [
          { id: 'us', label: 'New York, US', lat: 40.71, lng: -74.0, value: 520 },
          { id: 'uk', label: 'London, UK', lat: 51.5, lng: -0.12, value: 380 },
          { id: 'in', label: 'Bengaluru, IN', lat: 12.97, lng: 77.59, value: 420 },
          { id: 'de', label: 'Frankfurt, DE', lat: 50.11, lng: 8.68, value: 310 },
        ],
      },
      recentUsers: [
        {
          id: 'demo-1',
          email: 'alice@viper.dev',
          username: 'alice',
          status: 'active',
          fullName: 'Alice Johnson',
          avatarUrl: 'avatars/bear.png',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'demo-2',
          email: 'bob@viper.dev',
          username: 'bob',
          status: 'pending',
          fullName: 'Bob Smith',
          avatarUrl: null,
          createdAt: new Date(Date.now() - 3600_000).toISOString(),
        },
        {
          id: 'demo-3',
          email: 'charlie@viper.dev',
          username: 'charlie',
          status: 'active',
          fullName: 'Charlie Brown',
          avatarUrl: 'avatars/fox.png',
          createdAt: new Date(Date.now() - 2 * 3600_000).toISOString(),
        },
        {
          id: 'demo-4',
          email: 'diana@viper.dev',
          username: 'diana',
          status: 'inactive',
          fullName: 'Diana Prince',
          avatarUrl: 'avatars/tiger.png',
          createdAt: new Date(Date.now() - 5 * 3600_000).toISOString(),
        },
        {
          id: 'demo-5',
          email: 'evan@viper.dev',
          username: 'evan',
          status: 'active',
          fullName: 'Evan Wright',
          avatarUrl: null,
          createdAt: new Date(Date.now() - 12 * 3600_000).toISOString(),
        },
        {
          id: 'demo-6',
          email: 'fiona@viper.dev',
          username: 'fiona',
          status: 'pending',
          fullName: 'Fiona Gallagher',
          avatarUrl: null,
          createdAt: new Date(Date.now() - 24 * 3600_000).toISOString(),
        },
        {
          id: 'demo-7',
          email: 'george@viper.dev',
          username: 'george',
          status: 'active',
          fullName: 'George Miller',
          avatarUrl: 'avatars/dog.png',
          createdAt: new Date(Date.now() - 48 * 3600_000).toISOString(),
        },
      ],
      recentActivity: [
        {
          id: 'act-1',
          action: 'user.login',
          resource: 'session',
          resourceId: 'sess-102',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'act-2',
          action: 'role.updated',
          resource: 'role',
          resourceId: 'admin',
          createdAt: new Date(Date.now() - 7200_000).toISOString(),
        },
      ],
    })
  }

  const db = getDb()
  const days = range === '7d' ? 7 : range === '90d' ? 90 : 30
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
  const now = new Date()

  const [totalUsersRow] = await db
    .select({ count: countRows })
    .from(users)
    .where(isNull(users.deletedAt))

  const [activeSessionsRow] = await db
    .select({ count: countRows })
    .from(sessions)
    .where(gt(sessions.expiresAt, now))

  const [newSignupsRow] = await db
    .select({ count: countRows })
    .from(users)
    .where(and(isNull(users.deletedAt), gte(users.createdAt, since)))

  const [securityEventsRow] = await db
    .select({ count: countRows })
    .from(loginHistory)
    .where(gte(loginHistory.createdAt, since))

  const [activeCount] = await db
    .select({ count: countRows })
    .from(users)
    .where(and(isNull(users.deletedAt), eq(users.status, 'active')))

  const [pendingCount] = await db
    .select({ count: countRows })
    .from(users)
    .where(and(isNull(users.deletedAt), eq(users.status, 'pending')))

  const [suspendedCount] = await db
    .select({ count: countRows })
    .from(users)
    .where(and(isNull(users.deletedAt), eq(users.status, 'suspended')))

  const recentUsers = await db
    .select({
      id: users.id,
      email: users.email,
      username: users.username,
      status: users.status,
      createdAt: users.createdAt,
      fullName: userProfiles.fullName,
      avatarUrl: userProfiles.avatarUrl,
    })
    .from(users)
    .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
    .where(isNull(users.deletedAt))
    .orderBy(desc(users.createdAt))
    .limit(5)

  const recentActivity = await db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      resource: auditLogs.resource,
      resourceId: auditLogs.resourceId,
      createdAt: auditLogs.createdAt,
    })
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(6)

  const totalUsers = totalUsersRow?.count ?? 0

  return sendSuccess(event, {
    isDemo: false,
    range,
    kpis: {
      totalUsers,
      activeSessions: activeSessionsRow?.count ?? 0,
      newSignups: newSignupsRow?.count ?? 0,
      securityEvents: securityEventsRow?.count ?? 0,
    },
    userGrowth: {
      labels: ['Start', 'Mid', 'Current'],
      current: [Math.max(0, totalUsers - (newSignupsRow?.count ?? 0)), totalUsers, totalUsers],
      previous: [0, Math.max(0, totalUsers - (newSignupsRow?.count ?? 0)), totalUsers],
    },
    activityTraffic: {
      labels: ['Logins', 'Audits', 'Sessions'],
      logins: [securityEventsRow?.count ?? 0, 0, activeSessionsRow?.count ?? 0],
      auditEvents: [0, recentActivity.length, 0],
    },
    statusBreakdown: {
      labels: ['Active', 'Pending', 'Suspended'],
      data: [activeCount?.count ?? 0, pendingCount?.count ?? 0, suspendedCount?.count ?? 0],
    },
    geo: {
      choropleth: [],
      markers: [],
    },
    recentUsers,
    recentActivity,
  })
})
