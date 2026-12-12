'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { isRole, ROLE_COOKIE } from '@/lib/session'

export async function switchRole(formData: FormData) {
  const role = formData.get('role')
  if (!isRole(role)) return

  ;(await cookies()).set(ROLE_COOKIE, role, { httpOnly: true, sameSite: 'lax', path: '/' })
  // requester เห็นเฉพาะคำขอของตนเอง หน้าเดิมอาจไม่มีสิทธิ์ดู จึงกลับไปหน้ารายการ
  redirect('/requests')
}
