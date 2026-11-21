import pg from 'pg'

let pool: pg.Pool | undefined

function getPool(): pg.Pool | undefined {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) return undefined
  pool ??= new pg.Pool({
    connectionString,
    connectionTimeoutMillis: 2000,
  })
  return pool
}

/** ตรวจว่าเชื่อมต่อ PostgreSQL ได้ — คืน true/false และไม่ throw */
export async function checkDb(): Promise<boolean> {
  const p = getPool()
  if (!p) {
    console.error('DATABASE_URL is not set')
    return false
  }
  try {
    await p.query('SELECT 1')
    return true
  } catch (err) {
    console.error('Database health check failed:', err)
    return false
  }
}
