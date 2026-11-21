import type { components } from '@/lib/api-types'

type ServiceRequest = components['schemas']['ServiceRequest']
type Staff = components['schemas']['Staff']
type UserSummary = components['schemas']['UserSummary']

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
