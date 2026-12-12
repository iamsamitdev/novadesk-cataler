'use server'

import { redirect } from 'next/navigation'
import { ApiError, apiFetch } from '@/lib/api'
import type { components } from '@/lib/api-types'

type CreateServiceRequestInput = components['schemas']['CreateServiceRequestInput']
type ServiceRequest = components['schemas']['ServiceRequest']
type FieldName = keyof CreateServiceRequestInput

export interface CreateRequestState {
  /** ข้อความรวม (detail หรือ title ของ Problem Details) */
  message: string
  /** Error รายช่อง key คือชื่อฟิลด์ */
  errors: Partial<Record<FieldName, string[]>>
  /** ค่าที่ผู้ใช้กรอก ใช้เติมฟอร์มกลับเมื่อมี error */
  values?: Partial<Record<FieldName, string>>
}

const fieldNames: readonly FieldName[] = ['title', 'description', 'category', 'priority', 'requesterName']

function isFieldName(value: string): value is FieldName {
  return (fieldNames as readonly string[]).includes(value)
}

function text(formData: FormData, name: FieldName): string {
  const value = formData.get(name)
  return typeof value === 'string' ? value.trim() : ''
}

// ส่งให้ API ตรวจข้อมูล (Source of Truth) แล้วแปลง Problem Details เป็น error รายช่อง
export async function createRequest(_prevState: CreateRequestState, formData: FormData): Promise<CreateRequestState> {
  const values = {
    title: text(formData, 'title'),
    description: text(formData, 'description'),
    category: text(formData, 'category'),
    priority: text(formData, 'priority') || 'medium',
    requesterName: text(formData, 'requesterName'),
  } satisfies Record<FieldName, string>

  let created: ServiceRequest
  try {
    created = await apiFetch<ServiceRequest>('/api/v1/requests', {
      method: 'POST',
      body: JSON.stringify(values),
    })
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    const errors: CreateRequestState['errors'] = {}
    for (const { field, message } of error.problem.errors ?? []) {
      if (isFieldName(field)) errors[field] = [...(errors[field] ?? []), message]
    }
    const unmatched = (error.problem.errors ?? []).filter(({ field }) => !isFieldName(field))
    const message = [error.problem.detail ?? error.problem.title, ...unmatched.map((e) => e.message)].join(' ')
    return { message, errors, values }
  }

  // redirect โยน exception ของ framework จึงต้องอยู่นอก try/catch
  redirect(`/requests/${created.id}`)
}
