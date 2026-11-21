import type { ErrorRequestHandler } from 'express'
import type * as z from 'zod'

export interface FieldError {
  field: string
  message: string
}

/** Error ที่แปลงเป็น RFC 9457 Problem Details ได้ */
export class HttpError extends Error {
  readonly status: number
  readonly title: string
  readonly type: string
  readonly detail?: string
  readonly extensions: Record<string, unknown>

  constructor(options: {
    status: number
    title: string
    type: string
    detail?: string
    extensions?: Record<string, unknown>
  }) {
    super(options.detail ?? options.title)
    this.name = 'HttpError'
    this.status = options.status
    this.title = options.title
    this.type = options.type
    this.detail = options.detail
    this.extensions = options.extensions ?? {}
  }
}

export function validationError(errors: FieldError[]) {
  return new HttpError({
    status: 400,
    title: 'ข้อมูลไม่ถูกต้อง',
    type: '/problems/validation-error',
    extensions: { errors },
  })
}

export function unauthorized(detail?: string) {
  return new HttpError({ status: 401, title: 'ยังไม่ได้ยืนยันตัวตน', type: '/problems/unauthorized', detail })
}

export function forbidden(detail?: string) {
  return new HttpError({ status: 403, title: 'ไม่มีสิทธิ์ทำรายการนี้', type: '/problems/forbidden', detail })
}

export function notFound(title = 'ไม่พบข้อมูล', detail?: string) {
  return new HttpError({ status: 404, title, type: '/problems/not-found', detail })
}

export function conflict(currentStatus: string, detail: string) {
  return new HttpError({
    status: 409,
    title: 'เปลี่ยนสถานะไม่ได้',
    type: '/problems/invalid-transition',
    detail,
    extensions: { currentStatus },
  })
}

/** ตรวจ Input ด้วย Zod ถ้าไม่ผ่านโยน 400 พร้อม field error (นอกจาก body จะขึ้นต้นด้วย query./params.) */
export function parse<T extends z.ZodType>(schema: T, value: unknown, source?: 'query' | 'params'): z.output<T> {
  const result = schema.safeParse(value)
  if (result.success) return result.data
  throw validationError(
    result.error.issues.map((issue) => ({
      field: [source, ...issue.path.map(String)].filter(Boolean).join('.') || 'body',
      message: issue.message,
    })),
  )
}

function isJsonSyntaxError(err: unknown) {
  return err instanceof SyntaxError && 'type' in err && err.type === 'entity.parse.failed'
}

// ต้องมี 4 พารามิเตอร์เพื่อให้ Express รู้ว่าเป็น error handler
export const problemHandler: ErrorRequestHandler = (err, req, res, _next) => {
  let problem: HttpError
  if (err instanceof HttpError) {
    problem = err
  } else if (isJsonSyntaxError(err)) {
    problem = validationError([{ field: 'body', message: 'รูปแบบ JSON ไม่ถูกต้อง' }])
  } else {
    console.error(err)
    problem = new HttpError({ status: 500, title: 'เกิดข้อผิดพลาดภายในระบบ', type: '/problems/internal-error' })
  }

  res
    .status(problem.status)
    .type('application/problem+json')
    .json({
      type: problem.type,
      title: problem.title,
      status: problem.status,
      ...(problem.detail ? { detail: problem.detail } : {}),
      instance: req.originalUrl,
      ...problem.extensions,
    })
}
