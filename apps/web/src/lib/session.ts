import 'server-only'
import { cookies } from 'next/headers'
import type { components } from '@/lib/api-types'

export type Role = components['schemas']['Role']

export interface Session {
  email: string
  name: string
  role: Role
}

export const ROLE_COOKIE = 'nd-role'

// Mock Session: ผู้ใช้ทดสอบตรงกับ apps/api/src/db/seed.ts
const users: Record<Role, Session> = {
  requester: { email: 'somchai@novadesk.example', name: 'สมชาย ใจดี', role: 'requester' },
  agent: { email: 'wipawadee.agent@novadesk.example', name: 'วิภาวดี รักษ์งาน', role: 'agent' },
}

export function isRole(value: unknown): value is Role {
  return value === 'requester' || value === 'agent'
}

/** อ่านบทบาทจาก Cookie nd-role ถ้าไม่มีหรือค่าผิดถือเป็น requester (ต้องเรียกภายใน Suspense) */
export async function getSession(): Promise<Session> {
  const value = (await cookies()).get(ROLE_COOKIE)?.value
  return users[isRole(value) ? value : 'requester']
}
