import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from './app.js'

describe('GET /health', () => {
  it('returns 200 ok', async () => {
    const app = createApp({ checkDb: async () => true })
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok' })
  })
})

describe('GET /api/v1/staff', () => {
  it('returns 200 with the 3 mock staff members', async () => {
    const app = createApp({ checkDb: async () => true })
    const res = await request(app).get('/api/v1/staff')
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toMatch(/application\/json/)
    expect(res.body.data).toHaveLength(3)
  })

  it('returns staff with id, name, email and role', async () => {
    const app = createApp({ checkDb: async () => true })
    const res = await request(app).get('/api/v1/staff')
    for (const member of res.body.data) {
      expect(member).toEqual({
        id: expect.any(String),
        name: expect.any(String),
        email: expect.stringContaining('@'),
        role: 'agent',
      })
    }
    const ids = res.body.data.map((m: { id: string }) => m.id)
    expect(new Set(ids).size).toBe(3)
  })

  it('does not depend on the database', async () => {
    const app = createApp({
      checkDb: async () => {
        throw new Error('db down')
      },
    })
    const res = await request(app).get('/api/v1/staff')
    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(3)
  })
})

describe('GET /health/db', () => {
  it('returns 200 when the database is reachable', async () => {
    const app = createApp({ checkDb: async () => true })
    const res = await request(app).get('/health/db')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok', db: 'up' })
  })

  it('returns 503 when the database check fails', async () => {
    const app = createApp({ checkDb: async () => false })
    const res = await request(app).get('/health/db')
    expect(res.status).toBe(503)
    expect(res.body).toEqual({ status: 'error', db: 'down' })
  })

  it('returns 503 without leaking details when the check throws', async () => {
    const app = createApp({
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
