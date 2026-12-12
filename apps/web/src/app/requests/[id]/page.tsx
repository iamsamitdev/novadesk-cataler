import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { StatusBadge } from '@/components/status-badge'
import { ApiError, apiFetch } from '@/lib/api'
import type { components } from '@/lib/api-types'
import { categoryLabels, priorityLabels } from '@/lib/labels'
import { getSession } from '@/lib/session'
import { AgentActions } from './agent-actions'

type Schemas = components['schemas']
type RequestEvent = Schemas['RequestEvent']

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

type Params = Promise<{ id: string }>

// ไม่มี generateStaticParams: id เป็นข้อมูลตอน runtime จึงอ่าน params และเรียก API ภายใน <Suspense> (Cache Components)
export default function RequestDetailPage({ params }: { params: Params }) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/requests" className="text-sm font-medium text-blue-700 hover:text-blue-800">
        ← กลับไปรายการคำขอ
      </Link>

      <Suspense fallback={<p className="mt-6 text-sm text-slate-600">กำลังโหลดคำขอ…</p>}>
        <RequestDetail params={params} />
      </Suspense>
    </main>
  )
}

async function loadRequest(id: string) {
  try {
    return await Promise.all([
      apiFetch<Schemas['ServiceRequest']>(`/api/v1/requests/${encodeURIComponent(id)}`),
      apiFetch<Schemas['RequestEventList']>(`/api/v1/requests/${encodeURIComponent(id)}/events`),
    ])
  } catch (error) {
    // 404 = ไม่มีหรือไม่ใช่คำขอของผู้ใช้นี้, 400 = id ไม่ใช่ uuid
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) notFound()
    throw error
  }
}

async function RequestDetail({ params }: { params: Params }) {
  const { id } = await params
  const [session, [request, { data: events }]] = await Promise.all([getSession(), loadRequest(id)])
  const staff =
    session.role === 'agent' ? (await apiFetch<Schemas['StaffList']>('/api/v1/staff')).data : ([] as Schemas['Staff'][])

  return (
    <>
      <article className="mt-4 rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-semibold text-slate-900">{request.title}</h1>
          <StatusBadge status={request.status} />
        </div>
        <p className="mt-2 text-sm text-slate-600">
          <span className="font-mono">#{request.id.slice(0, 8)}</span> · {categoryLabels[request.category]} · ความสำคัญ:{' '}
          {priorityLabels[request.priority]} · ผู้แจ้ง: {request.requesterName}
        </p>
        {request.assignee ? <p className="mt-1 text-sm text-slate-600">ผู้รับงาน: {request.assignee.name}</p> : null}

        <h2 className="mt-6 text-lg font-semibold text-slate-900">รายละเอียด</h2>
        <p className="mt-2 whitespace-pre-line text-base text-slate-900">{request.description}</p>
      </article>

      {session.role === 'agent' ? (
        // key ทำให้ฟอร์ม reset ค่าเริ่มต้นเมื่อสถานะหรือผู้รับงานเปลี่ยน
        <AgentActions
          key={`${request.status}:${request.assignee?.id ?? ''}`}
          requestId={request.id}
          status={request.status}
          assigneeId={request.assignee?.id ?? null}
          staff={staff}
        />
      ) : null}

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
    </>
  )
}
