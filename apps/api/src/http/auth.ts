import { eq } from 'drizzle-orm'
import type { Request, RequestHandler } from 'express'
import * as z from 'zod'
import type { Executor } from '../db/client.js'
import { staff, staffRole, type Staff } from '../db/schema.js'
import { forbidden, unauthorized } from './problem.js'

export type Role = (typeof staffRole.enumValues)[number]

export interface AuthUser {
  email: string
  role: Role
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser
    }
  }
}

const authHeaders = z.object({
  'x-user-email': z.email(),
  'x-user-role': z.enum(staffRole.enumValues),
})

/** Mock Auth ระยะแรก: อ่าน Header อย่างเดียว ไม่แตะฐานข้อมูล */
export const mockAuth: RequestHandler = (req, _res, next) => {
  const result = authHeaders.safeParse(req.headers)
  if (!result.success) {
    throw unauthorized('ต้องส่ง Header x-user-email (อีเมล) และ x-user-role (requester หรือ agent) ให้ถูกต้อง')
  }
  req.user = { email: result.data['x-user-email'].toLowerCase(), role: result.data['x-user-role'] }
  next()
}

export function requireRole(role: Role): RequestHandler {
  return (req, _res, next) => {
    const user = getUser(req)
    if (user.role !== role) throw forbidden()
    next()
  }
}

export function getUser(req: Request): AuthUser {
  if (!req.user) throw unauthorized()
  return req.user
}

/** หา staff ที่ตรงกับผู้ใช้จาก Header (เรียกหลังตรวจ Input แล้วเท่านั้น) */
export async function resolveActor(ex: Executor, user: AuthUser): Promise<Staff> {
  const [actor] = await ex.select().from(staff).where(eq(staff.email, user.email))
  if (!actor || actor.role !== user.role) throw unauthorized('ไม่พบผู้ใช้ทดสอบนี้ในระบบ หรือบทบาทไม่ตรงกับข้อมูล')
  return actor
}
