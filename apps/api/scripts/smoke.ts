// ยิง API จริงตามลำดับ Flow หลัก แล้วพิมพ์ Status Code ทีละบรรทัด
// ต้องรัน `npm run dev:api` และ `npm run db:seed -w @novadesk/api` ก่อน
const BASE = process.env.API_BASE_URL ?? 'http://localhost:4000'

const requester = { 'x-user-email': 'somchai@novadesk.example', 'x-user-role': 'requester' }
const agent = { 'x-user-email': 'wipawadee.agent@novadesk.example', 'x-user-role': 'agent' }

let step = 0
let failures = 0

async function call(
  name: string,
  expected: number,
  method: string,
  path: string,
  headers: Record<string, string>,
  body?: unknown,
): Promise<any> {
  const res = await fetch(`${BASE}/api/v1${path}`, {
    method,
    headers: body === undefined ? headers : { ...headers, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const json = await res.json().catch(() => null)
  step += 1
  const ok = res.status === expected
  if (!ok) failures += 1
  console.log(`${step}. ${name}: ${res.status} ${ok ? 'OK' : `FAIL (expected ${expected})`}`)
  return json
}

const created = await call('create', 201, 'POST', '/requests', requester, {
  title: 'Smoke test: เครื่องพิมพ์เสีย',
  description: 'สร้างจาก scripts/smoke.ts เพื่อทดสอบ Flow หลัก',
  category: 'it',
  requesterName: 'สมชาย ใจดี',
})
const id: string | undefined = created?.id
if (!id) {
  console.error('Cannot continue: create did not return an id (is the API running and staff seeded?)')
  process.exit(1)
}

await call('invalid body', 400, 'POST', '/requests', requester, { title: 'abcd' })

const staffList = await call('list staff', 200, 'GET', '/staff', agent)
const assigneeId: string | undefined =
  staffList?.data?.find((person: { email: string }) => person.email === agent['x-user-email'])?.id ??
  staffList?.data?.[0]?.id

await call('assign by requester', 403, 'PATCH', `/requests/${id}/assign`, requester, { assigneeId })
await call('skip to resolved', 409, 'PATCH', `/requests/${id}/status`, agent, { status: 'resolved' })
await call('assign by agent', 200, 'PATCH', `/requests/${id}/assign`, agent, { assigneeId })
await call('in_progress', 200, 'PATCH', `/requests/${id}/status`, agent, { status: 'in_progress' })
await call('resolved', 200, 'PATCH', `/requests/${id}/status`, agent, {
  status: 'resolved',
  note: 'แก้ไขเรียบร้อย (smoke)',
})
const timeline = await call('timeline', 200, 'GET', `/requests/${id}/events`, requester)

const events: { type: string; fromStatus: string | null; toStatus: string }[] = timeline?.data ?? []
console.log(`   events: ${events.map((event) => `${event.fromStatus ?? '∅'}→${event.toStatus}`).join(', ')}`)
console.log(failures === 0 ? 'Smoke passed' : `Smoke failed: ${failures} step(s)`)
process.exitCode = failures === 0 ? 0 : 1
