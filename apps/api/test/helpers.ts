import { sql } from 'drizzle-orm'
import { db } from '../src/db/client.js'
import { staff } from '../src/db/schema.js'

export const requester = { 'x-user-email': 'somchai@example.com', 'x-user-role': 'requester' }
export const agent = { 'x-user-email': 'kamol@novadesk.local', 'x-user-role': 'agent' }

export async function resetDb() {
  if (!process.env.DATABASE_URL?.includes('_test')) throw new Error('resetDb ใช้ได้กับฐานข้อมูลทดสอบเท่านั้น')
  await db.execute(sql`TRUNCATE request_events, service_requests, staff RESTART IDENTITY CASCADE`)
  const [s] = await db
    .insert(staff)
    .values({ name: 'กมล ศรีสุข', email: agent['x-user-email'], role: 'agent' })
    .returning()
  // ผู้ใช้ตาม Header requester ต้องมีในตาราง staff ไม่เช่นนั้น resolveActor ตอบ 401
  const [r] = await db
    .insert(staff)
    .values({ name: 'สมชาย ใจดี', email: requester['x-user-email'], role: 'requester' })
    .returning()
  return { staffId: s.id, requesterId: r.id }
}

export const validRequest = {
  title: 'เครื่องพิมพ์ชั้น 3 ใช้งานไม่ได้',
  description: 'กระดาษติดและขึ้นไฟสีแดงตลอดตั้งแต่เช้า',
  category: 'it',
  priority: 'high',
  requesterName: 'สมชาย ใจดี',
}
