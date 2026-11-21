import { db, pool } from './client.js'
import { staff, type NewStaff } from './schema.js'

// ผู้ใช้ทดสอบ (ข้อมูลจำลอง) ชื่อตรงกับ apps/web/src/lib/mock-data.ts
const seedStaff: NewStaff[] = [
  { email: 'wipawadee.agent@novadesk.example', name: 'วิภาวดี รักษ์งาน', role: 'agent' },
  { email: 'thanaphon.agent@novadesk.example', name: 'ธนพล ช่วยเหลือ', role: 'agent' },
  { email: 'somchai@novadesk.example', name: 'สมชาย ใจดี', role: 'requester' },
]

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set')
  }

  // รันซ้ำได้: email ที่มีอยู่แล้วจะถูกข้าม
  const inserted = await db
    .insert(staff)
    .values(seedStaff)
    .onConflictDoNothing({ target: staff.email })
    .returning({ email: staff.email })

  console.log(`Seeded staff: ${inserted.length} inserted, ${seedStaff.length - inserted.length} already existed`)
}

try {
  await main()
} catch (err) {
  console.error('Seed failed:', err)
  process.exitCode = 1
} finally {
  await pool.end()
}
