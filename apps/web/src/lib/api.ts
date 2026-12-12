import 'server-only'
import type { components } from '@/lib/api-types'
import { getSession } from '@/lib/session'

type Schemas = components['schemas']

export type Problem = Schemas['ProblemDetails'] & {
  errors?: Schemas['FieldError'][]
  currentStatus?: Schemas['RequestStatus']
}

/** Error จาก API ที่ตอบเป็น RFC 9457 Problem Details */
export class ApiError extends Error {
  readonly status: number
  readonly problem: Problem

  constructor(status: number, problem: Problem) {
    super(problem.detail ?? problem.title)
    this.name = 'ApiError'
    this.status = status
    this.problem = problem
  }
}

const baseUrl = process.env.API_BASE_URL ?? 'http://localhost:4000'

async function readProblem(res: Response): Promise<Problem> {
  try {
    const body: unknown = await res.json()
    if (body && typeof body === 'object' && 'title' in body) return body as Problem
  } catch {
    // body ไม่ใช่ JSON
  }
  return { type: 'about:blank', title: `เรียก API ไม่สำเร็จ (HTTP ${res.status})`, status: res.status }
}

/** เรียก API พร้อม Header Mock Auth จาก Session ถ้าไม่สำเร็จโยน ApiError */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = await getSession()
  const headers = new Headers(init.headers)
  headers.set('x-user-email', session.email)
  headers.set('x-user-role', session.role)
  if (init.body !== undefined && !headers.has('content-type')) headers.set('content-type', 'application/json')

  const res = await fetch(`${baseUrl}${path}`, { ...init, headers, cache: 'no-store' })
  if (!res.ok) throw new ApiError(res.status, await readProblem(res))

  const text = await res.text()
  return (text ? JSON.parse(text) : undefined) as T
}
