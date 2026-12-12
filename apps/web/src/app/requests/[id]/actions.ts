'use server'

import { refresh } from 'next/cache'
import { ApiError, apiFetch } from '@/lib/api'
import type { components } from '@/lib/api-types'

type Schemas = components['schemas']

export interface AgentActionState {
  /** ข้อความผิดพลาดรวม ว่างเมื่อสำเร็จ */
  message: string
  /** ข้อความผิดพลาดรายฟิลด์ เช่น note, assigneeId */
  errors: { field: string; message: string }[]
}

function text(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === 'string' ? value.trim() : ''
}

async function run(call: () => Promise<unknown>): Promise<AgentActionState> {
  try {
    await call()
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    return { message: error.problem.detail ?? error.problem.title, errors: error.problem.errors ?? [] }
  }
  // โหลดหน้าใหม่ให้เห็นสถานะและ Timeline ล่าสุด
  refresh()
  return { message: '', errors: [] }
}

export async function assignRequest(_prev: AgentActionState, formData: FormData): Promise<AgentActionState> {
  const id = text(formData, 'requestId')
  const note = text(formData, 'note')
  const body: Schemas['AssignInput'] = { assigneeId: text(formData, 'assigneeId'), ...(note ? { note } : {}) }
  return run(() =>
    apiFetch<Schemas['ServiceRequest']>(`/api/v1/requests/${encodeURIComponent(id)}/assign`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  )
}

export async function changeStatus(_prev: AgentActionState, formData: FormData): Promise<AgentActionState> {
  const id = text(formData, 'requestId')
  const note = text(formData, 'note')
  const body = { status: text(formData, 'status'), ...(note ? { note } : {}) }
  return run(() =>
    apiFetch<Schemas['ServiceRequest']>(`/api/v1/requests/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  )
}
