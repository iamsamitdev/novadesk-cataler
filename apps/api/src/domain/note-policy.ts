import type { RequestStatus } from './status.js'

/** บังคับกรอกหมายเหตุเมื่อปิดเรื่องแจ้งซ้ำ (new → closed) และเปิดเรื่องใหม่ (resolved → in_progress) */
export function requiresNote(from: RequestStatus, to: RequestStatus) {
  return (from === 'new' && to === 'closed') || (from === 'resolved' && to === 'in_progress')
}
