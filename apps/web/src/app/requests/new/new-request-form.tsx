'use client'

import Link from 'next/link'
import { useActionState, type ReactNode } from 'react'
import { categoryLabels, priorityLabels, type Category, type Priority } from '@/lib/labels'
import { createRequest, type CreateRequestState } from './actions'

const initialState: CreateRequestState = { message: '', errors: {} }

type FieldName = keyof CreateRequestState['errors']

const controlBase =
  'mt-1.5 block w-full rounded-md border bg-white px-3 text-base text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 disabled:bg-slate-100 disabled:text-slate-400'
const controlOk = 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/30'
const controlError = 'border-red-700 focus:border-red-700 focus:ring-red-700/30'

const categories = Object.keys(categoryLabels) as Category[]
const priorities = Object.keys(priorityLabels) as Priority[]

interface FieldProps {
  name: FieldName
  label: string
  helper?: string
  errors?: string[]
  children: (control: { id: string; name: FieldName; className: string; ariaProps: AriaProps }) => ReactNode
}

interface AriaProps {
  'aria-required': true
  'aria-invalid': boolean
  'aria-describedby'?: string
}

// form-field ตาม DESIGN.md: label ผูกด้วย htmlFor, helper และ error ผูกด้วย aria-describedby
function Field({ name, label, helper, errors, children }: FieldProps) {
  const id = `field-${name}`
  const helperId = helper ? `${id}-helper` : undefined
  const errorId = errors?.length ? `${id}-error` : undefined
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-900">
        {label}{' '}
        <span aria-hidden="true" className="text-red-700">
          *
        </span>
        <span className="sr-only">(จำเป็น)</span>
      </label>
      {children({
        id,
        name,
        className: `${controlBase} ${errorId ? controlError : controlOk}`,
        ariaProps: { 'aria-required': true, 'aria-invalid': Boolean(errorId), 'aria-describedby': describedBy },
      })}
      {helper ? (
        <p id={helperId} className="mt-1.5 text-sm text-slate-600">
          {helper}
        </p>
      ) : null}
      {errorId ? (
        <ul id={errorId} className="mt-1.5 text-sm text-red-700">
          {errors?.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

export function NewRequestForm() {
  const [state, formAction, pending] = useActionState(createRequest, initialState)
  const hasErrors = Object.keys(state.errors).length > 0
  const values = state.values ?? {}

  return (
    <form action={formAction} noValidate className="space-y-6">
      {state.message && hasErrors ? (
        <div role="alert" className="rounded-md border border-red-700 bg-white p-4 text-sm text-red-700">
          {state.message}
        </div>
      ) : null}
      {state.message && !hasErrors ? (
        <div role="status" className="rounded-md border border-emerald-700 bg-white p-4 text-sm text-emerald-700">
          {state.message}
        </div>
      ) : null}

      <Field name="title" label="หัวข้อ" helper="5–150 ตัวอักษร" errors={state.errors.title}>
        {({ ariaProps, ...props }) => (
          <input
            type="text"
            maxLength={150}
            defaultValue={values.title}
            {...props}
            {...ariaProps}
            className={`${props.className} h-10`}
          />
        )}
      </Field>

      <Field
        name="description"
        label="รายละเอียด"
        helper="10–5000 ตัวอักษร อธิบายปัญหาหรือสิ่งที่ต้องการให้ชัดเจน"
        errors={state.errors.description}
      >
        {({ ariaProps, ...props }) => (
          <textarea
            rows={5}
            maxLength={5000}
            defaultValue={values.description}
            {...props}
            {...ariaProps}
            className={`${props.className} min-h-28 py-2`}
          />
        )}
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="category" label="หมวดหมู่" errors={state.errors.category}>
          {({ ariaProps, ...props }) => (
            <select
              defaultValue={values.category ?? ''}
              {...props}
              {...ariaProps}
              className={`${props.className} h-10`}
            >
              <option value="" disabled>
                เลือกหมวดหมู่
              </option>
              {categories.map((value) => (
                <option key={value} value={value}>
                  {categoryLabels[value]}
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field name="priority" label="ความสำคัญ" errors={state.errors.priority}>
          {({ ariaProps, ...props }) => (
            <select
              defaultValue={values.priority ?? 'medium'}
              {...props}
              {...ariaProps}
              className={`${props.className} h-10`}
            >
              {priorities.map((value) => (
                <option key={value} value={value}>
                  {priorityLabels[value]}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>

      <Field name="requesterName" label="ชื่อผู้แจ้ง" errors={state.errors.requesterName}>
        {({ ariaProps, ...props }) => (
          <input
            type="text"
            maxLength={100}
            autoComplete="name"
            defaultValue={values.requesterName}
            {...props}
            {...ariaProps}
            className={`${props.className} h-10`}
          />
        )}
      </Field>

      <div className="flex justify-end gap-3">
        <Link
          href="/requests"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          ยกเลิก
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:bg-slate-100 disabled:text-slate-400"
        >
          {pending ? 'กำลังส่ง...' : 'ส่งคำขอ'}
        </button>
      </div>
    </form>
  )
}
