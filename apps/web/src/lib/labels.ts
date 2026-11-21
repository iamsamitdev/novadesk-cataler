import type { components } from '@/lib/api-types'

export type RequestStatus = components['schemas']['RequestStatus']
export type Priority = components['schemas']['Priority']
export type Category = components['schemas']['Category']

export const statusLabels = {
  new: 'ใหม่',
  assigned: 'มอบหมายแล้ว',
  in_progress: 'กำลังดำเนินการ',
  resolved: 'แก้ไขแล้ว',
  closed: 'ปิดแล้ว',
} as const satisfies Record<RequestStatus, string>

export const priorityLabels = {
  low: 'ต่ำ',
  medium: 'ปานกลาง',
  high: 'สูง',
  urgent: 'เร่งด่วน',
} as const satisfies Record<Priority, string>

export const categoryLabels = {
  it: 'ไอที',
  facility: 'อาคารสถานที่',
  hr: 'งานบุคคล',
  other: 'อื่น ๆ',
} as const satisfies Record<Category, string>
