import { timestamp, uuid } from 'drizzle-orm/pg-core'

export const uuidPrimaryKey = () => uuid('id').defaultRandom().primaryKey()

export const utcTimestamp = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' })

export const timestamps = {
  createdAt: utcTimestamp('created_at').defaultNow().notNull(),
  updatedAt: utcTimestamp('updated_at')
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
}
