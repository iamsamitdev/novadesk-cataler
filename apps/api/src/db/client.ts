import { drizzle, type NodePgQueryResultHKT } from 'drizzle-orm/node-postgres'
import type { PgDatabase } from 'drizzle-orm/pg-core'
import pg from 'pg'
import * as schema from './schema.js'

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 2000,
})

export const db = drizzle(pool, { schema })

export type Db = typeof db

/** ใช้ได้ทั้ง db และ tx ภายใน db.transaction() */
export type Executor = PgDatabase<NodePgQueryResultHKT, typeof schema>
