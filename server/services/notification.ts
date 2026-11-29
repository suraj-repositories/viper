import { EventEmitter } from 'node:events'
import { eq } from 'drizzle-orm'
import { getDb } from '../db'
import { notifications, users, type Notification } from '../db/schema'
import { sendMail } from '../utils/mailer'

export interface DispatchNotificationInput {
  userId: string
  title: string
  message: string
  type?: 'info' | 'success' | 'warning' | 'error' | 'security'
  link?: string
  sendEmail?: boolean
}

const notificationBus = new EventEmitter()
notificationBus.setMaxListeners(100)

export const NotificationService = {
  /**
   * Persists an in-app notification, emits an SSE event, and optionally dispatches an email.
   */
  async dispatch(input: DispatchNotificationInput): Promise<Notification> {
    const db = getDb()

    const [created] = await db
      .insert(notifications)
      .values({
        userId: input.userId,
        title: input.title,
        message: input.message,
        type: input.type ?? 'info',
        link: input.link ?? null,
      })
      .returning()

    if (created) {
      notificationBus.emit(`user:${input.userId}`, created)
    }

    if (input.sendEmail) {
      const [user] = await db
        .select({ email: users.email })
        .from(users)
        .where(eq(users.id, input.userId))

      if (user?.email) {
        await sendMail({
          to: user.email,
          subject: `[Viper] ${input.title}`,
          html: `<p>${input.message}</p>`,
          text: input.message,
        }).catch((err) => {
          console.error('[NotificationService] Failed to send email:', err)
        })
      }
    }

    return created!
  },

  subscribe(userId: string, listener: (notification: Notification) => void): () => void {
    const channel = `user:${userId}`
    notificationBus.on(channel, listener)
    return () => {
      notificationBus.off(channel, listener)
    }
  },
}
