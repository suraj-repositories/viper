import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

type DrizzleDb = ReturnType<typeof drizzle<typeof schema>>

let client: postgres.Sql | null = null
let dbInstance: DrizzleDb | null = null

function getConnectionString(): string {
  const url = process.env.DATABASE_URL
  if (!url) {
    throw new Error('DATABASE_URL environment variable is not set')
  }
  return url
}

/**
 * Returns the singleton Drizzle ORM database instance backed by a PostgreSQL connection pool.
 */
export function getDb(): DrizzleDb {
  if (dbInstance) {
    return dbInstance
  }

  client = postgres(getConnectionString(), {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  })

  dbInstance = drizzle(client, { schema })
  return dbInstance
}

/**
 * Gracefully closes the underlying PostgreSQL connection pool.
 */
export async function closeDb(): Promise<void> {
  if (client) {
    await client.end()
    client = null
    dbInstance = null
  }
}

export type Database = DrizzleDb
