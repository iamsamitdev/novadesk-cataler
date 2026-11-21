import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'

const app = createApp()

describe('GET /api/v1/staff', () => {
  it('returns 3 staff members in list envelope', async () => {
    const res = await request(app).get('/api/v1/staff')

    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toMatch(/application\/json/)
    expect(res.body.data).toHaveLength(3)
    expect(res.body.meta).toEqual({ total: 3 })
  })

  it('returns staff with expected fields and unique ids', async () => {
    const res = await request(app).get('/api/v1/staff')

    for (const member of res.body.data) {
      expect(member).toEqual({
        id: expect.any(String),
        name: expect.any(String),
        email: expect.any(String),
        role: expect.any(String),
      })
    }
    const ids = res.body.data.map((m: { id: string }) => m.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('unknown route', () => {
  it('returns 404 as problem details', async () => {
    const res = await request(app).get('/api/v1/unknown')

    expect(res.status).toBe(404)
    expect(res.headers['content-type']).toMatch(/application\/problem\+json/)
    expect(res.body).toMatchObject({ type: 'about:blank', status: 404 })
  })
})
