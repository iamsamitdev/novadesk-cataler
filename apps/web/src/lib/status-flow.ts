import type { RequestStatus } from '@/lib/labels'

// สำเนากฎจาก apps/api/src/domain/status.ts และ note-policy.ts ใช้เพื่อแสดงปุ่มเท่านั้น
// API เป็นผู้ตัดสินจริง ถ้าแก้กฎฝั่ง API ต้องแก้ไฟล์นี้คู่กัน
const transitions: Record<RequestStatus, readonly RequestStatus[]> = {
  new: ['closed'],
  assigned: ['in_progress', 'closed'],
  in_progress: ['resolved'],
  resolved: ['closed', 'in_progress'],
  closed: [],
}

/** สถานะที่เปลี่ยนผ่าน PATCH /status ได้ (การเข้าสู่ assigned ต้องผ่านการมอบหมาย) */
export function nextStatuses(status: RequestStatus): readonly RequestStatus[] {
  return transitions[status]
}

export function canAssign(status: RequestStatus) {
  return status === 'new' || status === 'assigned'
}

/** บังคับหมายเหตุเมื่อปิดเรื่องแจ้งซ้ำ (new → closed) และเปิดเรื่องใหม่ (resolved → in_progress) */
export function requiresNote(from: RequestStatus, to: RequestStatus) {
  return (from === 'new' && to === 'closed') || (from === 'resolved' && to === 'in_progress')
}
