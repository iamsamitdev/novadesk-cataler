import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import type { Executor } from '../src/db/client.js'

// กรณี 401/400/403 ต้องตอบได้ก่อนแตะฐานข้อมูล ถ้าแตะ db จะ throw แล้วได้ 500 ทำให้ test ล้ม
const db = new Proxy(
  {},
  {
    get(_target, prop) {
      throw new Error(`db.${String(prop)} should not be accessed`)
    },
  },
) as Executor

const app = createApp({ checkDb: async () => true, db })

const requester = { 'x-user-email': 'somchai@novadesk.example', 'x-user-role': 'requester' }
const agent = { 'x-user-email': 'wipawadee.agent@novadesk.example', 'x-user-role': 'agent' }
const someId = '3f2a9c1e-8d4b-4a6f-9e2c-0b1a7d5e4c01'

const validBody = {
  title: 'เครื่องพิมพ์ชั้น 3 เสีย',
  description: 'เครื่องพิมพ์ขึ้นไฟสีแดงและไม่พิมพ์งาน',
  category: 'it',
  requesterName: 'สมชาย ใจดี',
}

function expectProblem(res: request.Response, status: number) {
  expect(res.status).toBe(status)
  expect(res.headers['content-type']).toMatch(/^application\/problem\+json/)
  expect(res.body).toMatchObject({ status, type: expect.any(String), title: expect.any(String) })
}

function fieldsOf(res: request.Response): string[] {
  return (res.body.errors as { field: string }[]).map((error) => error.field)
}

describe('401 Unauthorized (AC5)', () => {
  it('rejects a request without auth headers', async () => {
    const res = await request(app).get('/api/v1/requests')
    expectProblem(res, 401)
  })

  it('rejects an invalid email', async () => {
    const res = await request(app)
      .get('/api/v1/requests')
      .set({ ...requester, 'x-user-email': 'not-an-email' })
    expectProblem(res, 401)
  })

  it('rejects an unknown role', async () => {
    const res = await request(app)
      .get('/api/v1/requests')
      .set({ ...requester, 'x-user-role': 'admin' })
    expectProblem(res, 401)
  })

  it('rejects a missing role even on write endpoints', async () => {
    const res = await request(app)
      .post('/api/v1/requests')
      .set({ 'x-user-email': requester['x-user-email'] })
      .send(validBody)
    expectProblem(res, 401)
  })
})

describe('400 Validation', () => {
  it('rejects a 4-character title with a title field error (AC2)', async () => {
    const res = await request(app)
      .post('/api/v1/requests')
      .set(requester)
      .send({ ...validBody, title: 'abcd' })
    expectProblem(res, 400)
    expect(fieldsOf(res)).toEqual(['title'])
  })

  it('rejects a 5001-character description with a description field error (AC3)', async () => {
    const res = await request(app)
      .post('/api/v1/requests')
      .set(requester)
      .send({ ...validBody, description: 'ก'.repeat(5001) })
    expectProblem(res, 400)
    expect(fieldsOf(res)).toEqual(['description'])
  })

  it('rejects an unknown category (AC4)', async () => {
    const res = await request(app)
      .post('/api/v1/requests')
      .set(requester)
      .send({ ...validBody, category: 'finance' })
    expectProblem(res, 400)
    expect(fieldsOf(res)).toEqual(['category'])
  })

  it('reports every missing required field', async () => {
    const res = await request(app).post('/api/v1/requests').set(requester).send({})
    expectProblem(res, 400)
    expect(fieldsOf(res).sort()).toEqual(['category', 'description', 'requesterName', 'title'])
  })

  it('rejects unknown fields such as status', async () => {
    const res = await request(app)
      .post('/api/v1/requests')
      .set(requester)
      .send({ ...validBody, status: 'closed' })
    expectProblem(res, 400)
  })

  it('rejects malformed JSON', async () => {
    const res = await request(app)
      .post('/api/v1/requests')
      .set(requester)
      .set('content-type', 'application/json')
      .send('{"title": ')
    expectProblem(res, 400)
    expect(fieldsOf(res)).toEqual(['body'])
  })

  it('rejects a non-uuid id', async () => {
    const res = await request(app).get('/api/v1/requests/123').set(requester)
    expectProblem(res, 400)
    expect(fieldsOf(res)).toEqual(['params.id'])
  })

  it('rejects pageSize above 100', async () => {
    const res = await request(app).get('/api/v1/requests?pageSize=500').set(agent)
    expectProblem(res, 400)
    expect(fieldsOf(res)).toEqual(['query.pageSize'])
  })

  it('rejects an assign body without a valid assigneeId', async () => {
    const res = await request(app).patch(`/api/v1/requests/${someId}/assign`).set(agent).send({ assigneeId: 'abc' })
    expectProblem(res, 400)
    expect(fieldsOf(res)).toEqual(['assigneeId'])
  })

  it('rejects "assigned" as a status target (use PATCH /assign)', async () => {
    const res = await request(app).patch(`/api/v1/requests/${someId}/status`).set(agent).send({ status: 'assigned' })
    expectProblem(res, 400)
    expect(fieldsOf(res)).toEqual(['status'])
  })
})

describe('403 Forbidden for requester (AC9)', () => {
  it('cannot assign', async () => {
    const res = await request(app)
      .patch(`/api/v1/requests/${someId}/assign`)
      .set(requester)
      .send({ assigneeId: someId })
    expectProblem(res, 403)
  })

  it('cannot change status', async () => {
    const res = await request(app)
      .patch(`/api/v1/requests/${someId}/status`)
      .set(requester)
      .send({ status: 'in_progress' })
    expectProblem(res, 403)
  })

  it('cannot list staff', async () => {
    const res = await request(app).get('/api/v1/staff').set(requester)
    expectProblem(res, 403)
  })
})

describe('404 for unknown routes', () => {
  it('answers with problem details', async () => {
    const res = await request(app).get('/api/v1/nope').set(agent)
    expectProblem(res, 404)
  })
})
