import { and, asc, count, desc, eq, inArray, sql, type SQL } from 'drizzle-orm'
import { Router } from 'express'
import * as z from 'zod'
import type { Executor } from '../db/client.js'
import {
  requestCategory,
  requestEvents,
  requestPriority,
  requestStatus,
  serviceRequests,
  staff,
  type RequestEvent,
  type ServiceRequest,
  type Staff,
} from '../db/schema.js'
import { requiresNote } from '../domain/note-policy.js'
import { canAssign, canTransition, STATUSES } from '../domain/status.js'
import { getUser, requireRole, resolveActor } from '../http/auth.js'
import { conflict, notFound, parse, validationError } from '../http/problem.js'

// ---------- Input schemas (ข้อจำกัดตาม docs/api/openapi.yaml) ----------

const idParams = z.object({ id: z.uuid({ error: 'id ต้องเป็น uuid' }) })

const listQuery = z.object({
  page: z.coerce
    .number({ error: 'page ต้องเป็นตัวเลข' })
    .int({ error: 'page ต้องเป็นจำนวนเต็ม' })
    .min(1, { error: 'page ต้องมากกว่าหรือเท่ากับ 1' })
    .default(1),
  pageSize: z.coerce
    .number({ error: 'pageSize ต้องเป็นตัวเลข' })
    .int({ error: 'pageSize ต้องเป็นจำนวนเต็ม' })
    .min(1, { error: 'pageSize ต้องอยู่ระหว่าง 1–100' })
    .max(100, { error: 'pageSize ต้องอยู่ระหว่าง 1–100' })
    .default(20),
  status: z.enum(requestStatus.enumValues, { error: 'สถานะไม่ถูกต้อง' }).optional(),
  category: z.enum(requestCategory.enumValues, { error: 'หมวดหมู่ไม่ถูกต้อง' }).optional(),
  priority: z.enum(requestPriority.enumValues, { error: 'ความสำคัญไม่ถูกต้อง' }).optional(),
})

const unknownFields = { error: 'รูปแบบข้อมูลไม่ถูกต้อง หรือมีฟิลด์ที่ไม่รู้จัก' }

const createBody = z.strictObject(
  {
    title: z
      .string({ error: 'กรุณากรอกหัวข้อ' })
      .trim()
      .min(5, { error: 'หัวข้อต้องยาว 5–150 ตัวอักษร' })
      .max(150, { error: 'หัวข้อต้องยาว 5–150 ตัวอักษร' }),
    description: z
      .string({ error: 'กรุณากรอกรายละเอียด' })
      .trim()
      .min(10, { error: 'รายละเอียดต้องยาว 10–5000 ตัวอักษร' })
      .max(5000, { error: 'รายละเอียดต้องยาว 10–5000 ตัวอักษร' }),
    category: z.enum(requestCategory.enumValues, { error: 'หมวดหมู่ต้องเป็น it, facility, hr หรือ other' }),
    priority: z
      .enum(requestPriority.enumValues, { error: 'ความสำคัญต้องเป็น low, medium, high หรือ urgent' })
      .default('medium'),
    requesterName: z
      .string({ error: 'กรุณากรอกชื่อผู้แจ้ง' })
      .trim()
      .min(1, { error: 'กรุณากรอกชื่อผู้แจ้ง' })
      .max(100, { error: 'ชื่อผู้แจ้งต้องไม่เกิน 100 ตัวอักษร' }),
  },
  unknownFields,
)

const note = z
  .string({ error: 'หมายเหตุต้องเป็นข้อความ' })
  .trim()
  .min(1, { error: 'หมายเหตุต้องไม่ว่าง' })
  .max(1000, { error: 'หมายเหตุต้องไม่เกิน 1000 ตัวอักษร' })
  .optional()

const assignBody = z.strictObject({ assigneeId: z.uuid({ error: 'assigneeId ต้องเป็น uuid' }), note }, unknownFields)

const statusBody = z.strictObject(
  {
    status: z.enum(['in_progress', 'resolved', 'closed'], {
      error: 'สถานะปลายทางต้องเป็น in_progress, resolved หรือ closed',
    }),
    note,
  },
  unknownFields,
)

// ---------- Mapping ไปเป็นรูปแบบของ openapi ----------

interface UserSummary {
  id: string
  name: string
  email: string
}

type People = Map<string, Staff>

function summary(people: People, id: string): UserSummary {
  const person = people.get(id)
  if (!person) throw new Error(`staff ${id} not loaded`)
  return { id: person.id, name: person.name, email: person.email }
}

async function loadPeople(ex: Executor, ids: (string | null)[]): Promise<People> {
  const unique = [...new Set(ids.filter((id): id is string => id !== null))]
  if (unique.length === 0) return new Map()
  const rows = await ex.select().from(staff).where(inArray(staff.id, unique))
  return new Map(rows.map((row) => [row.id, row]))
}

function toRequestDto(request: ServiceRequest, people: People) {
  return {
    id: request.id,
    title: request.title,
    description: request.description,
    category: request.category,
    priority: request.priority,
    status: request.status,
    requesterName: request.requesterName,
    requester: summary(people, request.requesterId),
    assignee: request.assigneeId ? summary(people, request.assigneeId) : null,
    createdAt: request.createdAt.toISOString(),
    updatedAt: request.updatedAt.toISOString(),
  }
}

function toEventDto(event: RequestEvent, people: People) {
  return {
    id: event.id,
    requestId: event.requestId,
    type: event.type,
    fromStatus: event.fromStatus,
    toStatus: event.toStatus,
    note: event.note,
    actor: summary(people, event.actorId),
    assignee: event.assigneeId ? summary(people, event.assigneeId) : null,
    createdAt: event.createdAt.toISOString(),
  }
}

// ---------- Query helpers ----------

/** requester เห็นเฉพาะคำขอของตนเอง agent เห็นทุกคำขอ */
function visibleTo(actor: Staff): SQL | undefined {
  return actor.role === 'agent' ? undefined : eq(serviceRequests.requesterId, actor.id)
}

async function findVisibleRequest(ex: Executor, id: string, actor: Staff) {
  const [request] = await ex
    .select()
    .from(serviceRequests)
    .where(and(eq(serviceRequests.id, id), visibleTo(actor)))
  if (!request) throw notFound('ไม่พบคำขอ')
  return request
}

/** conditional update ได้ 0 แถว = มีผู้อื่นเปลี่ยนไปก่อน (ADR-0001) */
async function staleConflict(ex: Executor, id: string, fallback: string) {
  const [latest] = await ex
    .select({ status: serviceRequests.status })
    .from(serviceRequests)
    .where(eq(serviceRequests.id, id))
  return conflict(latest?.status ?? fallback, 'มีผู้อื่นเปลี่ยนแปลงคำขอนี้ไปก่อนแล้ว กรุณาโหลดข้อมูลใหม่')
}

// ---------- Router ----------

export function requestsRouter(db: Executor) {
  const router = Router()

  router.get('/requests', async (req, res) => {
    const query = parse(listQuery, req.query, 'query')
    const actor = await resolveActor(db, getUser(req))

    const where = and(
      visibleTo(actor),
      query.status ? eq(serviceRequests.status, query.status) : undefined,
      query.category ? eq(serviceRequests.category, query.category) : undefined,
      query.priority ? eq(serviceRequests.priority, query.priority) : undefined,
    )
    const [{ total }] = await db.select({ total: count() }).from(serviceRequests).where(where)
    const rows = await db
      .select()
      .from(serviceRequests)
      .where(where)
      .orderBy(desc(serviceRequests.createdAt), desc(serviceRequests.id))
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize)
    const people = await loadPeople(
      db,
      rows.flatMap((row) => [row.requesterId, row.assigneeId]),
    )

    res.json({
      data: rows.map((row) => toRequestDto(row, people)),
      meta: { page: query.page, pageSize: query.pageSize, total },
    })
  })

  router.post('/requests', async (req, res) => {
    const body = parse(createBody, req.body)
    const actor = await resolveActor(db, getUser(req))

    const created = await db.transaction(async (tx) => {
      const [request] = await tx
        .insert(serviceRequests)
        .values({ ...body, requesterId: actor.id })
        .returning()
      await tx.insert(requestEvents).values({
        requestId: request.id,
        actorId: actor.id,
        type: 'created',
        fromStatus: null,
        toStatus: request.status,
      })
      return request
    })

    res
      .status(201)
      .location(`/api/v1/requests/${created.id}`)
      .json(toRequestDto(created, new Map([[actor.id, actor]])))
  })

  // Path ตายตัวต้องประกาศก่อน /requests/:id
  router.get('/requests/summary', async (req, res) => {
    const actor = await resolveActor(db, getUser(req))
    const rows = await db
      .select({ status: serviceRequests.status, total: count() })
      .from(serviceRequests)
      .where(visibleTo(actor))
      .groupBy(serviceRequests.status)

    const data = Object.fromEntries(STATUSES.map((status) => [status, 0]))
    for (const row of rows) data[row.status] = Number(row.total)
    res.json({ data })
  })

  router.get('/requests/:id', async (req, res) => {
    const { id } = parse(idParams, req.params, 'params')
    const actor = await resolveActor(db, getUser(req))
    const request = await findVisibleRequest(db, id, actor)
    const people = await loadPeople(db, [request.requesterId, request.assigneeId])
    res.json(toRequestDto(request, people))
  })

  router.get('/requests/:id/events', async (req, res) => {
    const { id } = parse(idParams, req.params, 'params')
    const actor = await resolveActor(db, getUser(req))
    await findVisibleRequest(db, id, actor)

    const events = await db
      .select()
      .from(requestEvents)
      .where(eq(requestEvents.requestId, id))
      .orderBy(asc(requestEvents.createdAt))
    const people = await loadPeople(
      db,
      events.flatMap((event) => [event.actorId, event.assigneeId]),
    )

    res.json({ data: events.map((event) => toEventDto(event, people)), meta: { total: events.length } })
  })

  router.patch('/requests/:id/assign', requireRole('agent'), async (req, res) => {
    const { id } = parse(idParams, req.params, 'params')
    const body = parse(assignBody, req.body)
    const actor = await resolveActor(db, getUser(req))

    const updated = await db.transaction(async (tx) => {
      const current = await findVisibleRequest(tx, id, actor)
      if (!canAssign(current.status)) {
        throw conflict(current.status, 'คำขอในสถานะนี้มอบหมายงานไม่ได้')
      }

      const [assignee] = await tx.select().from(staff).where(eq(staff.id, body.assigneeId))
      if (!assignee || assignee.role !== 'agent') {
        throw validationError([
          { field: 'assigneeId', message: 'ผู้รับงานต้องเป็นเจ้าหน้าที่ (agent) ที่มีอยู่ในระบบ' },
        ])
      }

      // WHERE สถานะเดิมและผู้รับงานเดิม กันการมอบหมายพร้อมกัน
      const [row] = await tx
        .update(serviceRequests)
        .set({ status: 'assigned', assigneeId: assignee.id, updatedAt: sql`now()` })
        .where(
          and(
            eq(serviceRequests.id, id),
            eq(serviceRequests.status, current.status),
            sql`${serviceRequests.assigneeId} is not distinct from ${current.assigneeId}::uuid`,
          ),
        )
        .returning()
      if (!row) throw await staleConflict(tx, id, current.status)

      await tx.insert(requestEvents).values({
        requestId: id,
        actorId: actor.id,
        type: 'assigned',
        fromStatus: current.status,
        toStatus: 'assigned',
        note: body.note ?? null,
        assigneeId: assignee.id,
      })
      return row
    })

    const people = await loadPeople(db, [updated.requesterId, updated.assigneeId])
    res.json(toRequestDto(updated, people))
  })

  router.patch('/requests/:id/status', requireRole('agent'), async (req, res) => {
    const { id } = parse(idParams, req.params, 'params')
    const body = parse(statusBody, req.body)
    const actor = await resolveActor(db, getUser(req))

    const updated = await db.transaction(async (tx) => {
      const current = await findVisibleRequest(tx, id, actor)
      if (!canTransition(current.status, body.status)) {
        throw conflict(current.status, `ไม่สามารถเปลี่ยนสถานะจาก ${current.status} เป็น ${body.status} ได้`)
      }
      if (requiresNote(current.status, body.status) && !body.note) {
        throw validationError([{ field: 'note', message: 'ต้องกรอกหมายเหตุเมื่อปิดเรื่องแจ้งซ้ำหรือเปิดเรื่องใหม่' }])
      }

      // WHERE สถานะเดิม: ถ้ามีผู้อื่นเปลี่ยนไปก่อนจะได้ 0 แถว
      const [row] = await tx
        .update(serviceRequests)
        .set({ status: body.status, updatedAt: sql`now()` })
        .where(and(eq(serviceRequests.id, id), eq(serviceRequests.status, current.status)))
        .returning()
      if (!row) throw await staleConflict(tx, id, current.status)

      await tx.insert(requestEvents).values({
        requestId: id,
        actorId: actor.id,
        type: 'status_changed',
        fromStatus: current.status,
        toStatus: body.status,
        note: body.note ?? null,
      })
      return row
    })

    const people = await loadPeople(db, [updated.requesterId, updated.assigneeId])
    res.json(toRequestDto(updated, people))
  })

  return router
}
