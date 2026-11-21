'use server'

import type { components } from '@/lib/api-types'
import { categoryLabels, priorityLabels, type Category, type Priority } from '@/lib/labels'

type CreateServiceRequestInput = components['schemas']['CreateServiceRequestInput']
type FieldName = keyof CreateServiceRequestInput

export interface CreateRequestState {
  /** ข้อความรวม (เทียบกับ `title` ของ Problem Details) */
  message: string
  /** Error รายช่อง key คือชื่อฟิลด์ */
  errors: Partial<Record<FieldName, string[]>>
  /** ค่าที่ผู้ใช้กรอก ใช้เติมฟอร์มกลับเมื่อมี error */
  values?: Partial<Record<FieldName, string>>
}

function text(formData: FormData, name: FieldName): string {
  const value = formData.get(name)
  return typeof value === 'string' ? value.trim() : ''
}

function isCategory(value: string): value is Category {
  return Object.hasOwn(categoryLabels, value)
}

function isPriority(value: string): value is Priority {
  return Object.hasOwn(priorityLabels, value)
}

function checkLength(value: string, min: number, max: number, label: string): string | undefined {
  if (value.length === 0) return `กรุณากรอก${label}`
  if (value.length < min || value.length > max) return `${label}ต้องยาว ${min}–${max} ตัวอักษร`
  return undefined
}

// รอบนี้ตรวจข้อมูลแบบง่ายตามข้อจำกัดใน docs/api/openapi.yaml ยังไม่เรียก API จริง
export async function createRequest(_prevState: CreateRequestState, formData: FormData): Promise<CreateRequestState> {
  const values = {
    title: text(formData, 'title'),
    description: text(formData, 'description'),
    category: text(formData, 'category'),
    priority: text(formData, 'priority') || 'medium',
    requesterName: text(formData, 'requesterName'),
  } satisfies Record<FieldName, string>

  const errors: CreateRequestState['errors'] = {}
  const add = (field: FieldName, message: string | undefined) => {
    if (message) errors[field] = [...(errors[field] ?? []), message]
  }

  add('title', checkLength(values.title, 5, 150, 'หัวข้อ'))
  add('description', checkLength(values.description, 10, 5000, 'รายละเอียด'))
  add('category', isCategory(values.category) ? undefined : 'กรุณาเลือกหมวดหมู่')
  add('priority', isPriority(values.priority) ? undefined : 'กรุณาเลือกความสำคัญที่ถูกต้อง')
  add('requesterName', checkLength(values.requesterName, 1, 100, 'ชื่อผู้แจ้ง'))

  if (Object.keys(errors).length > 0) {
    return { message: 'ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบช่องที่มีข้อผิดพลาด', errors, values }
  }

  // TODO(T21): เรียก POST /api/v1/requests แล้ว redirect ไปหน้ารายละเอียด
  return { message: 'ตรวจข้อมูลผ่านแล้ว (ยังไม่บันทึกจริง เพราะยังไม่ได้เชื่อม API)', errors: {} }
}
