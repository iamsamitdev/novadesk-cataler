import { describe, expect, it } from 'vitest'
import { requiresNote } from '../src/domain/note-policy.js'
import { canAssign, canTransition, STATUSES, type RequestStatus } from '../src/domain/status.js'

// ตารางที่คาดหวัง ยึดตาม src/domain/status.ts ปัจจุบัน
// หมายเหตุ: assigned → closed ไม่อยู่ใน Status Flow ของ requirements และ openapi.yaml รอตัดสินใน T03
const allowed: Record<RequestStatus, readonly RequestStatus[]> = {
  new: ['closed'],
  assigned: ['in_progress', 'closed'],
  in_progress: ['resolved'],
  resolved: ['closed', 'in_progress'],
  closed: [],
}

const pairs = STATUSES.flatMap((from) => STATUSES.map((to) => [from, to] as const))

describe('canTransition', () => {
  it.each(pairs)('%s → %s', (from, to) => {
    expect(canTransition(from, to)).toBe(allowed[from].includes(to))
  })

  it('rejects skipping steps (AC10: new → resolved)', () => {
    expect(canTransition('new', 'resolved')).toBe(false)
  })

  it('allows closing a duplicate from new (AC11)', () => {
    expect(canTransition('new', 'closed')).toBe(true)
  })

  it('allows reopening resolved → in_progress (AC12)', () => {
    expect(canTransition('resolved', 'in_progress')).toBe(true)
  })

  it('rejects every transition out of closed (AC13)', () => {
    for (const to of STATUSES) expect(canTransition('closed', to)).toBe(false)
  })

  it('never enters assigned through a status change (assigning uses PATCH /assign)', () => {
    for (const from of STATUSES) expect(canTransition(from, 'assigned')).toBe(false)
  })
})

describe('canAssign', () => {
  it.each([
    ['new', true],
    ['assigned', true],
    ['in_progress', false],
    ['resolved', false],
    ['closed', false],
  ] as const)('%s → %s (AC6–AC8)', (status, expected) => {
    expect(canAssign(status)).toBe(expected)
  })
})

describe('requiresNote', () => {
  const needsNote = new Set(['new→closed', 'resolved→in_progress'])

  it.each(pairs)('%s → %s', (from, to) => {
    expect(requiresNote(from, to)).toBe(needsNote.has(`${from}→${to}`))
  })
})
