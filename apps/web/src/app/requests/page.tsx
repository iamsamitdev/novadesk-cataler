import Link from 'next/link'
import { Suspense } from 'react'
import { EmptyState } from '@/components/empty-state'
import { StatusBadge } from '@/components/status-badge'
import { apiFetch } from '@/lib/api'
import type { components } from '@/lib/api-types'
import { priorityLabels, statusLabels, type RequestStatus } from '@/lib/labels'

type ServiceRequestList = components['schemas']['ServiceRequestList']

const statuses = Object.keys(statusLabels) as RequestStatus[]

function parseStatus(value: string | string[] | undefined): RequestStatus | undefined {
  const raw = Array.isArray(value) ? value[0] : value
  return statuses.find((status) => status === raw)
}

const filterBase =
  'inline-flex h-9 items-center rounded-md px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'
const filterActive = `${filterBase} bg-blue-700 text-white`
const filterInactive = `${filterBase} border border-slate-300 bg-white text-slate-700 hover:bg-slate-100`

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

// ส่วนหัวเป็น static shell ส่วนที่อ่าน searchParams อยู่ใน <Suspense> ตามข้อกำหนดของ Cache Components
export default function RequestsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-slate-900">รายการคำขอ</h1>
        <Link
          href="/requests/new"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          + แจ้งคำขอ
        </Link>
      </div>

      <Suspense fallback={<p className="mt-6 text-sm text-slate-600">กำลังโหลดรายการ…</p>}>
        <RequestList searchParams={searchParams} />
      </Suspense>
    </main>
  )
}

async function RequestList({ searchParams }: { searchParams: SearchParams }) {
  const status = parseStatus((await searchParams).status)
  const query = new URLSearchParams({ pageSize: '100' })
  if (status) query.set('status', status)
  const { data: requests, meta } = await apiFetch<ServiceRequestList>(`/api/v1/requests?${query}`)

  const filters: { label: string; href: string; active: boolean }[] = [
    { label: 'ทั้งหมด', href: '/requests', active: !status },
    ...statuses.map((value) => ({
      label: statusLabels[value],
      href: `/requests?status=${value}`,
      active: status === value,
    })),
  ]

  return (
    <>
      <nav aria-label="กรองตามสถานะ" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <li key={filter.href}>
              <Link
                href={filter.href}
                aria-current={filter.active ? 'page' : undefined}
                className={filter.active ? filterActive : filterInactive}
              >
                {filter.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <p className="mt-6 text-sm text-slate-600" aria-live="polite">
        พบ {meta.total} รายการ
      </p>

      <div className="mt-3">
        {requests.length === 0 ? (
          <EmptyState
            title={status ? `ไม่มีคำขอสถานะ "${statusLabels[status]}"` : 'ยังไม่มีคำขอ'}
            description={status ? 'ลองเลือกสถานะอื่น หรือดูคำขอทั้งหมด' : 'เมื่อมีการแจ้งคำขอ รายการจะแสดงที่นี่'}
            action={
              status ? { label: 'ดูคำขอทั้งหมด', href: '/requests' } : { label: '+ แจ้งคำขอ', href: '/requests/new' }
            }
          />
        ) : (
          <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {requests.map((request) => (
              <li key={request.id}>
                <Link
                  href={`/requests/${request.id}`}
                  className="flex flex-col gap-2 px-6 py-4 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-base font-medium text-slate-900">{request.title}</p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      <span className="font-mono">#{request.id.slice(0, 8)}</span> · ความสำคัญ:{' '}
                      {priorityLabels[request.priority]}
                    </p>
                  </div>
                  <StatusBadge status={request.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
