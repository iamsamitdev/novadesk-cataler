import Link from 'next/link'
import { notFound } from 'next/navigation'
import { StatusBadge } from '@/components/status-badge'
import type { components } from '@/lib/api-types'
import { categoryLabels, priorityLabels } from '@/lib/labels'
import { mockEvents, mockRequests } from '@/lib/mock-data'

type RequestEvent = components['schemas']['RequestEvent']

// Cache Components ต้องมีอย่างน้อยหนึ่ง param ตอน build คำขอที่ไม่อยู่ในรายการจะ render ตอนเรียกและได้ notFound()
export function generateStaticParams() {
  return mockRequests.map((request) => ({ id: String(request.id) }))
}

// แสดงเวลาตามเขตเวลาไทยเสมอ เพื่อให้ server และ client ได้ผลเหมือนกัน
const dateTimeFormat = new Intl.DateTimeFormat('th-TH', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Bangkok',
})

function describeEvent(event: RequestEvent): string {
  switch (event.type) {
    case 'created':
      return 'สร้างคำขอ'
    case 'assigned':
      return event.assignee ? `มอบหมายให้ ${event.assignee.name}` : 'มอบหมายงาน'
    case 'status_changed':
      return 'เปลี่ยนสถานะ'
  }
}

export default async function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const request = mockRequests.find((item) => String(item.id) === id)
  if (!request) notFound()

  const events = mockEvents
    .filter((event) => event.requestId === request.id)
    .toSorted((a, b) => a.createdAt.localeCompare(b.createdAt))

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/requests" className="text-sm font-medium text-blue-700 hover:text-blue-800">
        ← กลับไปรายการคำขอ
      </Link>

      <article className="mt-4 rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-semibold text-slate-900">{request.title}</h1>
          <StatusBadge status={request.status} />
        </div>
        <p className="mt-2 text-sm text-slate-600">
          <span className="font-mono">#{request.id}</span> · {categoryLabels[request.category]} · ความสำคัญ:{' '}
          {priorityLabels[request.priority]} · ผู้แจ้ง: {request.requesterName}
        </p>
        {request.assignee ? <p className="mt-1 text-sm text-slate-600">ผู้รับงาน: {request.assignee.name}</p> : null}

        <h2 className="mt-6 text-lg font-semibold text-slate-900">รายละเอียด</h2>
        <p className="mt-2 whitespace-pre-line text-base text-slate-900">{request.description}</p>
      </article>

      <section aria-labelledby="timeline-heading" className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
        <h2 id="timeline-heading" className="text-lg font-semibold text-slate-900">
          ประวัติสถานะ
        </h2>
        <ol data-testid="timeline" className="mt-4 space-y-6 border-l border-slate-200 pl-6">
          {events.map((event) => (
            <li key={event.id}>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium text-slate-900">{describeEvent(event)}</span>
                {event.fromStatus ? (
                  <>
                    <StatusBadge status={event.fromStatus} />
                    <span aria-hidden="true" className="text-slate-600">
                      →
                    </span>
                    <span className="sr-only">เป็น</span>
                  </>
                ) : null}
                <StatusBadge status={event.toStatus} />
              </div>
              <p className="mt-1 text-sm text-slate-600">
                โดย {event.actor.name} ·{' '}
                <time dateTime={event.createdAt}>{dateTimeFormat.format(new Date(event.createdAt))}</time>
              </p>
              {event.note ? (
                <p className="mt-2 rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-900">หมายเหตุ: {event.note}</p>
              ) : null}
            </li>
          ))}
        </ol>
      </section>
    </main>
  )
}
