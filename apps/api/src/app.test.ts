import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from './app.js'
import type { Executor } from './db/client.js'

// /health ไม่ควรแตะ db ถ้าแตะจะ throw
const db = new Proxy(
  {},
  {
    get(_target, prop) {
      throw new Error(`db.${String(prop)} should not be accessed`)
    },
  },
) as Executor

describe('GET /health', () => {
  it('returns 200 ok', async () => {
    const app = createApp({ db, checkDb: async () => true })
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok' })
  })
})

describe('GET /health/db', () => {
  it('returns 200 when the database is reachable', async () => {
    const app = createApp({ db, checkDb: async () => true })
    const res = await request(app).get('/health/db')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok', db: 'up' })
  })

  it('returns 503 when the database check fails', async () => {
    const app = createApp({ db, checkDb: async () => false })
    const res = await request(app).get('/health/db')
    expect(res.status).toBe(503)
    expect(res.body).toEqual({ status: 'error', db: 'down' })
  })

  it('returns 503 without leaking details when the check throws', async () => {
    const app = createApp({
      db,
      checkDb: async () => {
        throw new Error('postgres://user:secret@host/db refused')
      },
    })
    const res = await request(app).get('/health/db')
    expect(res.status).toBe(503)
    expect(res.body).toEqual({ status: 'error', db: 'down' })
    expect(JSON.stringify(res.body)).not.toContain('secret')
  })
})
