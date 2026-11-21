import type { components } from '@/lib/api-types'

type ServiceRequest = components['schemas']['ServiceRequest']
type Staff = components['schemas']['Staff']
type UserSummary = components['schemas']['UserSummary']
type RequestEvent = components['schemas']['RequestEvent']

// ข้อมูลจำลองทั้งหมด ไม่ใช่บุคคลจริง
export const mockStaff: Staff[] = [
  { id: 101, name: 'วิภาวดี รักษ์งาน', email: 'wipawadee.agent@novadesk.example', role: 'agent' },
  { id: 102, name: 'ธนพล ช่วยเหลือ', email: 'thanaphon.agent@novadesk.example', role: 'agent' },
]

const requesterSomchai: UserSummary = {
  id: 1,
  name: 'สมชาย ใจดี',
  email: 'somchai@novadesk.example',
}

const requesterMalee: UserSummary = {
  id: 2,
  name: 'มาลี สุขสันต์',
  email: 'malee@novadesk.example',
}

function toUserSummary({ id, name, email }: Staff): UserSummary {
  return { id, name, email }
}

export const mockRequests: ServiceRequest[] = [
  {
    id: 1,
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
    id: 2,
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
    id: 3,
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
    id: 1,
    requestId: 1,
    type: 'created',
    fromStatus: null,
    toStatus: 'new',
    note: null,
    actor: requesterSomchai,
    assignee: null,
    createdAt: '2026-11-20T02:15:00.000Z',
  },
  {
    id: 2,
    requestId: 2,
    type: 'created',
    fromStatus: null,
    toStatus: 'new',
    note: null,
    actor: requesterMalee,
    assignee: null,
    createdAt: '2026-11-19T07:30:00.000Z',
  },
  {
    id: 3,
    requestId: 2,
    type: 'assigned',
    fromStatus: 'new',
    toStatus: 'assigned',
    note: null,
    actor: agentWipawadee,
    assignee: agentWipawadee,
    createdAt: '2026-11-19T08:10:00.000Z',
  },
  {
    id: 4,
    requestId: 2,
    type: 'status_changed',
    fromStatus: 'assigned',
    toStatus: 'in_progress',
    note: 'ติดต่อช่างแอร์แล้ว จะเข้าตรวจเช้าวันพรุ่งนี้',
    actor: agentWipawadee,
    assignee: null,
    createdAt: '2026-11-20T04:05:00.000Z',
  },
  {
    id: 5,
    requestId: 3,
    type: 'created',
    fromStatus: null,
    toStatus: 'new',
    note: null,
    actor: requesterSomchai,
    assignee: null,
    createdAt: '2026-11-17T03:00:00.000Z',
  },
  {
    id: 6,
    requestId: 3,
    type: 'assigned',
    fromStatus: 'new',
    toStatus: 'assigned',
    note: null,
    actor: agentWipawadee,
    assignee: agentThanaphon,
    createdAt: '2026-11-17T04:20:00.000Z',
  },
  {
    id: 7,
    requestId: 3,
    type: 'status_changed',
    fromStatus: 'assigned',
    toStatus: 'in_progress',
    note: null,
    actor: agentThanaphon,
    assignee: null,
    createdAt: '2026-11-18T02:00:00.000Z',
  },
  {
    id: 8,
    requestId: 3,
    type: 'status_changed',
    fromStatus: 'in_progress',
    toStatus: 'resolved',
    note: 'ออกหนังสือรับรองแล้ว รับได้ที่ฝ่ายบุคคลชั้น 2',
    actor: agentThanaphon,
    assignee: null,
    createdAt: '2026-11-18T09:45:00.000Z',
  },
]
