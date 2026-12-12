'use client'

import { useActionState } from 'react'
import type { components } from '@/lib/api-types'
import { statusLabels, type RequestStatus } from '@/lib/labels'
import { canAssign, nextStatuses, requiresNote } from '@/lib/status-flow'
import { assignRequest, changeStatus, type AgentActionState } from './actions'

type Staff = components['schemas']['Staff']

const initialState: AgentActionState = { message: '', errors: [] }

const control =
  'mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-900 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:bg-slate-100 disabled:text-slate-400'
const buttonBase =
  'inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:bg-slate-100 disabled:text-slate-400'
const buttonPrimary = `${buttonBase} bg-blue-700 text-white hover:bg-blue-800`
const buttonSecondary = `${buttonBase} border border-slate-300 bg-white text-slate-900 hover:bg-slate-100`

function Alert({ state }: { state: AgentActionState }) {
  if (!state.message) return null
  return (
    <div role="alert" className="rounded-md border border-red-700 bg-white p-4 text-sm text-red-700">
      {state.message}
    </div>
  )
}

function FieldErrors({ id, state, field }: { id: string; state: AgentActionState; field: string }) {
  const messages = state.errors.filter((error) => error.field === field).map((error) => error.message)
  if (messages.length === 0) return null
  return (
    <ul id={id} className="mt-1.5 text-sm text-red-700">
      {messages.map((message) => (
        <li key={message}>{message}</li>
      ))}
    </ul>
  )
}

interface AgentActionsProps {
  requestId: string
  status: RequestStatus
  assigneeId: string | null
  staff: Staff[]
}

export function AgentActions({ requestId, status, assigneeId, staff }: AgentActionsProps) {
  const [assignState, assignAction, assigning] = useActionState(assignRequest, initialState)
  const [statusState, statusAction, changing] = useActionState(changeStatus, initialState)
  const targets = nextStatuses(status)
  const noteRequiredFor = targets.filter((to) => requiresNote(status, to))
  const noteHasError = statusState.errors.some((error) => error.field === 'note')

  if (!canAssign(status) && targets.length === 0) return null

  return (
    <section aria-labelledby="agent-heading" className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
      <h2 id="agent-heading" className="text-lg font-semibold text-slate-900">
        ดำเนินการ (เจ้าหน้าที่)
      </h2>

      {canAssign(status) ? (
        <form action={assignAction} className="mt-4 space-y-3">
          <Alert state={assignState} />
          <input type="hidden" name="requestId" value={requestId} />
          <div>
            <label htmlFor="assigneeId" className="block text-sm font-medium text-slate-900">
              มอบหมายให้
            </label>
            <div className="flex flex-wrap items-start gap-3">
              <select
                id="assigneeId"
                name="assigneeId"
                required
                defaultValue={assigneeId ?? ''}
                aria-describedby={assignState.errors.length ? 'assigneeId-error' : undefined}
                className={`${control} h-10 max-w-sm`}
              >
                <option value="" disabled>
                  เลือกเจ้าหน้าที่
                </option>
                {staff.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </select>
              <button type="submit" disabled={assigning} className={`${buttonPrimary} mt-1.5`}>
                {assigning ? 'กำลังบันทึก...' : 'มอบหมาย'}
              </button>
            </div>
            <FieldErrors id="assigneeId-error" state={assignState} field="assigneeId" />
          </div>
        </form>
      ) : null}

      {targets.length > 0 ? (
        <form action={statusAction} className="mt-6 space-y-3">
          <Alert state={statusState} />
          <input type="hidden" name="requestId" value={requestId} />
          <div>
            <label htmlFor="note" className="block text-sm font-medium text-slate-900">
              หมายเหตุ
            </label>
            <textarea
              id="note"
              name="note"
              rows={3}
              maxLength={1000}
              aria-invalid={noteHasError}
              aria-describedby={['note-helper', noteHasError ? 'note-error' : ''].filter(Boolean).join(' ')}
              className={`${control} h-auto min-h-28 py-2`}
            />
            <p id="note-helper" className="mt-1.5 text-sm text-slate-600">
              {noteRequiredFor.length > 0
                ? `ต้องกรอกหมายเหตุเมื่อเปลี่ยนเป็น "${noteRequiredFor.map((to) => statusLabels[to]).join('", "')}" (ไม่เกิน 1000 ตัวอักษร)`
                : 'ไม่บังคับ ไม่เกิน 1000 ตัวอักษร'}
            </p>
            <FieldErrors id="note-error" state={statusState} field="note" />
          </div>
          <div className="flex flex-wrap gap-3">
            {targets.map((to, index) => (
              <button
                key={to}
                type="submit"
                name="status"
                value={to}
                disabled={changing}
                className={index === 0 ? buttonPrimary : buttonSecondary}
              >
                เปลี่ยนเป็น {statusLabels[to]}
              </button>
            ))}
          </div>
        </form>
      ) : null}
    </section>
  )
}
