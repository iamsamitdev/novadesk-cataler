import { getSession } from '@/lib/session'
import { switchRole } from './actions'

const roleLabels = { requester: 'ผู้แจ้ง', agent: 'เจ้าหน้าที่' } as const

// อ่าน Cookie จึงต้องอยู่ภายใน <Suspense> (Cache Components)
export async function RoleSwitcher() {
  const session = await getSession()
  const other = session.role === 'agent' ? 'requester' : 'agent'

  return (
    <div className="flex items-center gap-3">
      <p className="text-sm text-slate-600">
        <span data-testid="current-user" className="font-medium text-slate-900">
          {session.name}
        </span>{' '}
        ({roleLabels[session.role]})
      </p>
      <form action={switchRole}>
        <input type="hidden" name="role" value={other} />
        <button
          type="submit"
          className="inline-flex h-9 items-center justify-center rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          สลับเป็น{roleLabels[other]}
        </button>
      </form>
    </div>
  )
}
