import { statusLabels, type RequestStatus } from '@/lib/labels'

// map เดียวของสีสถานะ ตาม DESIGN.md (เขียนคลาสเต็มเพื่อให้ Tailwind ตรวจพบ)
const statusStyles: Record<RequestStatus, { badge: string; dot: string }> = {
  new: { badge: 'bg-sky-100 text-sky-800', dot: 'bg-sky-600' },
  assigned: { badge: 'bg-violet-100 text-violet-800', dot: 'bg-violet-600' },
  in_progress: { badge: 'bg-amber-100 text-amber-800', dot: 'bg-amber-600' },
  resolved: { badge: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-600' },
  closed: { badge: 'bg-slate-100 text-slate-700', dot: 'bg-slate-500' },
}

export function StatusBadge({ status }: { status: RequestStatus }) {
  const style = statusStyles[status]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${style.badge}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${style.dot}`} />
      {statusLabels[status]}
    </span>
  )
}
