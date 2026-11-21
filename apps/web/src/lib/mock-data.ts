import type { components } from '@/lib/api-types'

type ServiceRequest = components['schemas']['ServiceRequest']
type Staff = components['schemas']['Staff']
type UserSummary = components['schemas']['UserSummary']
type RequestEvent = components['schemas']['RequestEvent']

// ข้อมูลจำลองทั้งหมด ไม่ใช่บุคคลจริง
export const mockStaff: Staff[] = [
  {
    id: '5f0c8e2a-3b1d-4c7e-9a21-6d4b8f1e0a01',
    name: 'วิภาวดี รักษ์งาน',
    email: 'wipawadee.agent@novadesk.example',
    role: 'agent',
  },
  {
    id: '9d27b4c1-6e8a-4f3b-8c05-2a7e1f9d0b02',
    name: 'ธนพล ช่วยเหลือ',
    email: 'thanaphon.agent@novadesk.example',
    role: 'agent',
  },
]

const requesterSomchai: UserSummary = {
  id: '7c3e1b9d-2a4f-4e8b-b5c6-1d9e0f2a3b01',
  name: 'สมชาย ใจดี',
  email: 'somchai@novadesk.example',
}

const requesterMalee: UserSummary = {
  id: 'c4a8f0e2-5b9d-4c1a-a7e3-8f2d6b0c1e02',
  name: 'มาลี สุขสันต์',
  email: 'malee@novadesk.example',
}

function toUserSummary({ id, name, email }: Staff): UserSummary {
  return { id, name, email }
}

export const mockRequests: ServiceRequest[] = [
  {
    id: '3f2a9c1e-8d4b-4a6f-9e2c-0b1a7d5e4c01',
    title: 'เครื่องพิมพ์ชั้น 3 ใช้งานไม่ได้',
    description: 'เครื่องพิมพ์ขึ้นไฟสีแดงและไม่พิมพ์งานตั้งแต่เช้า ลองปิดเปิดเครื่องแล้วยังไม่หาย',
    category: 'it',
    priority: 'medium',
    status: 'new',
    requesterName: 'สมชาย ใจดี',
    requester: requesterSomchai,
    assignee: null,
    createdAt: '2026-11-20T02:15:00.000Z',
    updatedAt: '2026-11-20T02:15:00.000Z',
  },
  {
    id: 'b84d27f0-1c6e-4b9a-8f3d-5e2a0c7b9d02',
    title: 'แอร์ห้องประชุมใหญ่ไม่เย็น',
    description: 'แอร์ห้องประชุมใหญ่ชั้น 5 เปิดแล้วมีแต่ลม ไม่เย็น มีประชุมผู้บริหารบ่ายนี้',
    category: 'facility',
    priority: 'high',
    status: 'in_progress',
    requesterName: 'มาลี สุขสันต์',
    requester: requesterMalee,
    assignee: toUserSummary(mockStaff[0]),
    createdAt: '2026-11-19T07:30:00.000Z',
    updatedAt: '2026-11-20T04:05:00.000Z',
  },
  {
    id: 'e19c5a63-7f2b-4d8e-a1c4-9b6d3e0f5a03',
    title: 'ขอหนังสือรับรองการทำงาน',
    description: 'ขอหนังสือรับรองการทำงานฉบับภาษาไทย 1 ฉบับ เพื่อใช้ยื่นขอสินเชื่อกับธนาคาร',
    category: 'hr',
    priority: 'low',
    status: 'resolved',
    requesterName: 'สมชาย ใจดี',
    requester: requesterSomchai,
    assignee: toUserSummary(mockStaff[1]),
    createdAt: '2026-11-17T03:00:00.000Z',
    updatedAt: '2026-11-18T09:45:00.000Z',
  },
]

const agentWipawadee = toUserSummary(mockStaff[0])
const agentThanaphon = toUserSummary(mockStaff[1])

// Timeline ของแต่ละคำขอ สอดคล้องกับสถานะปัจจุบันใน mockRequests และ State Machine
export const mockEvents: RequestEvent[] = [
  {
    id: 'ad0e0001-4f1b-4c2d-9e3a-7b5c8d1f2e01',
    requestId: '3f2a9c1e-8d4b-4a6f-9e2c-0b1a7d5e4c01',
    type: 'created',
    fromStatus: null,
    toStatus: 'new',
    note: null,
    actor: requesterSomchai,
    assignee: null,
    createdAt: '2026-11-20T02:15:00.000Z',
  },
  {
    id: 'ad0e0002-4f1b-4c2d-9e3a-7b5c8d1f2e02',
    requestId: 'b84d27f0-1c6e-4b9a-8f3d-5e2a0c7b9d02',
    type: 'created',
    fromStatus: null,
    toStatus: 'new',
    note: null,
    actor: requesterMalee,
    assignee: null,
    createdAt: '2026-11-19T07:30:00.000Z',
  },
  {
    id: 'ad0e0003-4f1b-4c2d-9e3a-7b5c8d1f2e03',
    requestId: 'b84d27f0-1c6e-4b9a-8f3d-5e2a0c7b9d02',
    type: 'assigned',
    fromStatus: 'new',
    toStatus: 'assigned',
    note: null,
    actor: agentWipawadee,
    assignee: agentWipawadee,
    createdAt: '2026-11-19T08:10:00.000Z',
  },
  {
    id: 'ad0e0004-4f1b-4c2d-9e3a-7b5c8d1f2e04',
    requestId: 'b84d27f0-1c6e-4b9a-8f3d-5e2a0c7b9d02',
    type: 'status_changed',
    fromStatus: 'assigned',
    toStatus: 'in_progress',
    note: 'ติดต่อช่างแอร์แล้ว จะเข้าตรวจเช้าวันพรุ่งนี้',
    actor: agentWipawadee,
    assignee: null,
    createdAt: '2026-11-20T04:05:00.000Z',
  },
  {
    id: 'ad0e0005-4f1b-4c2d-9e3a-7b5c8d1f2e05',
    requestId: 'e19c5a63-7f2b-4d8e-a1c4-9b6d3e0f5a03',
    type: 'created',
    fromStatus: null,
    toStatus: 'new',
    note: null,
    actor: requesterSomchai,
    assignee: null,
    createdAt: '2026-11-17T03:00:00.000Z',
  },
  {
    id: 'ad0e0006-4f1b-4c2d-9e3a-7b5c8d1f2e06',
    requestId: 'e19c5a63-7f2b-4d8e-a1c4-9b6d3e0f5a03',
    type: 'assigned',
    fromStatus: 'new',
    toStatus: 'assigned',
    note: null,
    actor: agentWipawadee,
    assignee: agentThanaphon,
    createdAt: '2026-11-17T04:20:00.000Z',
  },
  {
    id: 'ad0e0007-4f1b-4c2d-9e3a-7b5c8d1f2e07',
    requestId: 'e19c5a63-7f2b-4d8e-a1c4-9b6d3e0f5a03',
    type: 'status_changed',
    fromStatus: 'assigned',
    toStatus: 'in_progress',
    note: null,
    actor: agentThanaphon,
    assignee: null,
    createdAt: '2026-11-18T02:00:00.000Z',
  },
  {
    id: 'ad0e0008-4f1b-4c2d-9e3a-7b5c8d1f2e08',
    requestId: 'e19c5a63-7f2b-4d8e-a1c4-9b6d3e0f5a03',
    type: 'status_changed',
    fromStatus: 'in_progress',
    toStatus: 'resolved',
    note: 'ออกหนังสือรับรองแล้ว รับได้ที่ฝ่ายบุคคลชั้น 2',
    actor: agentThanaphon,
    assignee: null,
    createdAt: '2026-11-18T09:45:00.000Z',
  },
]
