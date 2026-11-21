import { Router } from 'express'

export type Staff = {
  id: string
  name: string
  email: string
  role: string
}

// In-memory mock data until the staff table exists
const staff: Staff[] = [
  {
    id: 'stf-001',
    name: 'สมชาย ใจดี',
    email: 'somchai@novadesk.example',
    role: 'agent',
  },
  {
    id: 'stf-002',
    name: 'สมหญิง รักงาน',
    email: 'somying@novadesk.example',
    role: 'agent',
  },
  {
    id: 'stf-003',
    name: 'ประเสริฐ มั่นคง',
    email: 'prasert@novadesk.example',
    role: 'supervisor',
  },
]

export const staffRouter = Router()

staffRouter.get('/', (_req, res) => {
  res.json({ data: staff, meta: { total: staff.length } })
})
