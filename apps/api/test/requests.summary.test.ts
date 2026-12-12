import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import type { Executor } from '../src/db/client.js'

// db จำลอง: ทุก query (select...from...where...groupBy) คืนผลตามคิวที่กำหนดทีละชุด
// และบันทึกอาร์กิวเมนต์ของ where ไว้ตรวจการจำกัดสิทธิ์
function fakeDb(results: unknown[][]) {
  const queue = [...results]
  const whereArgs: unknown[] = []
  const builder = {
    from: () => builder,
    where: (arg: unknown) => {
      whereArgs.push(arg)
      return builder
    },
    groupBy: () => builder,
    then: (resolve: (rows: unknown[]) => unknown, reject: (error: unknown) => unknown) => {
      const next = queue.shift()
      return next ? Promise.resolve(next).then(resolve) : Promise.reject(new Error('unexpected query')).catch(reject)
    },
  }
  const db = { select: () => builder } as unknown as Executor
  return { db, whereArgs }
}

const requesterUser = { 'x-user-email': 'somchai@novadesk.example', 'x-user-role': 'requester' }
const agentUser = { 'x-user-email': 'wipawadee.agent@novadesk.example', 'x-user-role': 'agent' }

const requesterRow = {
  id: '3f2a9c1e-8d4b-4a6f-9e2c-0b1a7d5e4c01',
  name: 'สมชาย ใจดี',
  email: requesterUser['x-user-email'],
  role: 'requester',
}
const agentRow = {
  id: '7b1c2d3e-4f5a-4b6c-8d7e-9f0a1b2c3d4e',
  name: 'วิภาวดี เจ้าหน้าที่',
  email: agentUser['x-user-email'],
  role: 'agent',
}

describe('GET /api/v1/requests/summary', () => {
  it('returns 200 with every status, filling missing ones with 0', async () => {
    const { db, whereArgs } = fakeDb([
      [agentRow],
      [
        { status: 'new', total: 3 },
        { status: 'resolved', total: 1 },
      ],
    ])
    const res = await request(createApp({ checkDb: async () => true, db }))
      .get('/api/v1/requests/summary')
      .set(agentUser)

    expect(res.status).toBe(200)
    expect(res.body).toEqual({
      data: { new: 3, assigned: 0, in_progress: 0, resolved: 1, closed: 0 },
    })
    // agent เห็นทุกคำขอ: query สรุปไม่มีเงื่อนไข
    expect(whereArgs[1]).toBeUndefined()
  })

  it('counts only the requester own requests', async () => {
    const { db, whereArgs } = fakeDb([[requesterRow], [{ status: 'new', total: 2 }]])
    const res = await request(createApp({ checkDb: async () => true, db }))
      .get('/api/v1/requests/summary')
      .set(requesterUser)

    expect(res.status).toBe(200)
    expect(res.body.data).toEqual({ new: 2, assigned: 0, in_progress: 0, resolved: 0, closed: 0 })
    expect(whereArgs[1]).toBeDefined()
  })

  it('returns 401 problem details without auth headers', async () => {
    const { db } = fakeDb([])
    const res = await request(createApp({ checkDb: async () => true, db })).get('/api/v1/requests/summary')

    expect(res.status).toBe(401)
    expect(res.headers['content-type']).toMatch(/^application\/problem\+json/)
    expect(res.body).toMatchObject({ status: 401 })
  })

  it('returns 401 when the user is not in the system', async () => {
    const { db } = fakeDb([[]])
    const res = await request(createApp({ checkDb: async () => true, db }))
      .get('/api/v1/requests/summary')
      .set(agentUser)

    expect(res.status).toBe(401)
    expect(res.headers['content-type']).toMatch(/^application\/problem\+json/)
  })
})
