import { randomUUID } from 'node:crypto'
import { count, eq } from 'drizzle-orm'
import request from 'supertest'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import { db, pool } from '../src/db/client.js'
import { requestEvents, serviceRequests, staff } from '../src/db/schema.js'
import { agent, requester, resetDb, validRequest } from './helpers.js'

// Integration test กับ PostgreSQL ฐานทดสอบจริง (ไม่ Mock db และ domain/status.ts)
const app = createApp({ checkDb: async () => true, db })

let staffId: string

beforeEach(async () => {
  ;({ staffId } = await resetDb())
})

afterAll(async () => {
  await pool.end()
})

async function createRequest(body: Record<string, unknown> = validRequest) {
  const res = await request(app).post('/api/v1/requests').set(requester).send(body)
  expect(res.status).toBe(201)
  return res.body.id as string
}

async function assign(id: string, assigneeId = staffId) {
  return request(app).patch(`/api/v1/requests/${id}/assign`).set(agent).send({ assigneeId })
}

async function changeStatus(id: string, status: string, note?: string) {
  return request(app)
    .patch(`/api/v1/requests/${id}/status`)
    .set(agent)
    .send(note ? { status, note } : { status })
}

async function dbRow(id: string) {
  const [row] = await db.select().from(serviceRequests).where(eq(serviceRequests.id, id))
  return row
}

async function eventCount(id: string) {
  const [{ total }] = await db.select({ total: count() }).from(requestEvents).where(eq(requestEvents.requestId, id))
  return total
}

describe('POST /api/v1/requests', () => {
  it('returns 201 with Location header, status new and default priority medium', async () => {
    const { priority: _omit, ...withoutPriority } = validRequest
    const res = await request(app).post('/api/v1/requests').set(requester).send(withoutPriority)

    expect(res.status).toBe(201)
    expect(res.headers.location).toBe(`/api/v1/requests/${res.body.id}`)
    expect(res.body).toMatchObject({
      title: validRequest.title,
      category: 'it',
      priority: 'medium',
      status: 'new',
      requesterName: validRequest.requesterName,
      assignee: null,
    })

    const row = await dbRow(res.body.id)
    expect(row).toMatchObject({ status: 'new', priority: 'medium' })
    expect(await eventCount(res.body.id)).toBe(1)

    // Location ชี้ไปยังคำขอที่เรียกดูได้จริง
    const follow = await request(app).get(res.headers.location).set(requester)
    expect(follow.status).toBe(200)
    expect(follow.body.id).toBe(res.body.id)
  })
})

describe('request lifecycle', () => {
  it('moves new -> assigned -> in_progress -> resolved and records a 4-entry timeline', async () => {
    const id = await createRequest()

    const assigned = await assign(id)
    expect(assigned.status).toBe(200)
    expect(assigned.body.status).toBe('assigned')
    expect(assigned.body.assignee).toMatchObject({ id: staffId, email: agent['x-user-email'] })

    const inProgress = await changeStatus(id, 'in_progress')
    expect(inProgress.status).toBe(200)
    expect(inProgress.body.status).toBe('in_progress')

    const resolved = await changeStatus(id, 'resolved', 'เปลี่ยนตลับหมึกแล้ว')
    expect(resolved.status).toBe(200)
    expect(resolved.body.status).toBe('resolved')

    expect((await dbRow(id)).status).toBe('resolved')

    const timeline = await request(app).get(`/api/v1/requests/${id}/events`).set(requester)
    expect(timeline.status).toBe(200)
    expect(timeline.body.meta).toEqual({ total: 4 })
    expect(timeline.body.data).toHaveLength(4)
    expect(
      timeline.body.data.map((e: { type: string; fromStatus: string | null; toStatus: string }) => [
        e.type,
        e.fromStatus,
        e.toStatus,
      ]),
    ).toEqual([
      ['created', null, 'new'],
      ['assigned', 'new', 'assigned'],
      ['status_changed', 'assigned', 'in_progress'],
      ['status_changed', 'in_progress', 'resolved'],
    ])

    const [created, assignedEvent, , resolvedEvent] = timeline.body.data
    expect(created.actor.email).toBe(requester['x-user-email'])
    expect(assignedEvent.actor.email).toBe(agent['x-user-email'])
    expect(assignedEvent.assignee).toMatchObject({ id: staffId })
    expect(resolvedEvent.note).toBe('เปลี่ยนตลับหมึกแล้ว')

    // เรียงตามเวลา (เก่าไปใหม่)
    const times = timeline.body.data.map((e: { createdAt: string }) => Date.parse(e.createdAt))
    expect([...times].sort((a, b) => a - b)).toEqual(times)
  })

  it('returns 409 when skipping a step (new -> resolved) and leaves the status unchanged', async () => {
    const id = await createRequest()

    const res = await changeStatus(id, 'resolved')

    expect(res.status).toBe(409)
    expect(res.headers['content-type']).toMatch(/application\/problem\+json/)
    expect(res.body).toMatchObject({ status: 409, currentStatus: 'new' })

    const row = await dbRow(id)
    expect(row.status).toBe('new')
    expect(row.assigneeId).toBeNull()
    expect(await eventCount(id)).toBe(1)
  })

  it('returns 409 when assigning a request that is in_progress and leaves data unchanged', async () => {
    const id = await createRequest()
    expect((await assign(id)).status).toBe(200)
    expect((await changeStatus(id, 'in_progress')).status).toBe(200)

    const [otherAgent] = await db
      .insert(staff)
      .values({ name: 'วิภา ใจงาม', email: 'wipa@novadesk.local', role: 'agent' })
      .returning()
    const before = await dbRow(id)

    const res = await assign(id, otherAgent.id)

    expect(res.status).toBe(409)
    expect(res.headers['content-type']).toMatch(/application\/problem\+json/)
    expect(res.body).toMatchObject({ status: 409, currentStatus: 'in_progress' })

    const after = await dbRow(id)
    expect(after.status).toBe('in_progress')
    expect(after.assigneeId).toBe(staffId)
    expect(after.updatedAt).toEqual(before.updatedAt)
    expect(await eventCount(id)).toBe(3)
  })

  it('returns 400 when assigning to a staff member that does not exist', async () => {
    const id = await createRequest()

    const res = await assign(id, randomUUID())

    expect(res.status).toBe(400)
    expect(res.headers['content-type']).toMatch(/application\/problem\+json/)
    expect(res.body.errors).toEqual(expect.arrayContaining([expect.objectContaining({ field: 'assigneeId' })]))

    const row = await dbRow(id)
    expect(row.status).toBe('new')
    expect(row.assigneeId).toBeNull()
    expect(await eventCount(id)).toBe(1)
  })
})

describe('404 Not Found', () => {
  it('returns 404 for GET, events, assign and status on an unknown id', async () => {
    const missing = randomUUID()

    const responses = await Promise.all([
      request(app).get(`/api/v1/requests/${missing}`).set(agent),
      request(app).get(`/api/v1/requests/${missing}/events`).set(agent),
      assign(missing),
      changeStatus(missing, 'in_progress'),
    ])

    for (const res of responses) {
      expect(res.status).toBe(404)
      expect(res.headers['content-type']).toMatch(/application\/problem\+json/)
      expect(res.body.status).toBe(404)
    }
  })
})

describe('GET /api/v1/requests filtering and pagination', () => {
  it('filters by status and paginates newest first with correct meta', async () => {
    const ids: string[] = []
    for (let i = 1; i <= 4; i++) {
      ids.push(await createRequest({ ...validRequest, title: `คำขอทดสอบลำดับที่ ${i}` }))
    }
    // ทำให้ 1 รายการเป็น assigned ที่เหลือ 3 รายการเป็น new
    expect((await assign(ids[1])).status).toBe(200)
    const newIds = [ids[3], ids[2], ids[0]] // ใหม่สุดก่อน

    const page1 = await request(app).get('/api/v1/requests').query({ status: 'new', page: 1, pageSize: 2 }).set(agent)
    expect(page1.status).toBe(200)
    expect(page1.body.meta).toEqual({ page: 1, pageSize: 2, total: 3 })
    expect(page1.body.data.map((r: { id: string }) => r.id)).toEqual(newIds.slice(0, 2))
    expect(page1.body.data.every((r: { status: string }) => r.status === 'new')).toBe(true)

    const page2 = await request(app).get('/api/v1/requests').query({ status: 'new', page: 2, pageSize: 2 }).set(agent)
    expect(page2.status).toBe(200)
    expect(page2.body.meta).toEqual({ page: 2, pageSize: 2, total: 3 })
    expect(page2.body.data.map((r: { id: string }) => r.id)).toEqual(newIds.slice(2))

    const assigned = await request(app).get('/api/v1/requests').query({ status: 'assigned' }).set(agent)
    expect(assigned.status).toBe(200)
    expect(assigned.body.meta).toEqual({ page: 1, pageSize: 20, total: 1 })
    expect(assigned.body.data.map((r: { id: string }) => r.id)).toEqual([ids[1]])

    const empty = await request(app).get('/api/v1/requests').query({ status: 'closed' }).set(agent)
    expect(empty.body).toEqual({ data: [], meta: { page: 1, pageSize: 20, total: 0 } })
  })

  it('returns 400 for an invalid status filter', async () => {
    const res = await request(app).get('/api/v1/requests').query({ status: 'done' }).set(agent)
    expect(res.status).toBe(400)
    expect(res.headers['content-type']).toMatch(/application\/problem\+json/)
  })
})
