import { index, pgEnum, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'

// ค่า enum ต้องตรงกับ docs/api/openapi.yaml
export const requestStatus = pgEnum('request_status', ['new', 'assigned', 'in_progress', 'resolved', 'closed'])
export const requestPriority = pgEnum('request_priority', ['low', 'medium', 'high', 'urgent'])
export const requestCategory = pgEnum('request_category', ['it', 'facility', 'hr', 'other'])
export const staffRole = pgEnum('staff_role', ['requester', 'agent'])
export const requestEventType = pgEnum('request_event_type', ['created', 'status_changed', 'assigned'])

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow()

// ผู้ใช้ทุกคน (requester และ agent) ที่ map มาจาก Mock Auth ด้วย email
export const staff = pgTable('staff', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  role: staffRole('role').notNull(),
  createdAt: createdAt(),
})

export const serviceRequests = pgTable(
  'service_requests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: varchar('title', { length: 150 }).notNull(),
    description: text('description').notNull(),
    category: requestCategory('category').notNull(),
    priority: requestPriority('priority').notNull().default('medium'),
    status: requestStatus('status').notNull().default('new'),
    requesterName: varchar('requester_name', { length: 100 }).notNull(),
    requesterId: uuid('requester_id')
      .notNull()
      .references(() => staff.id),
    assigneeId: uuid('assignee_id').references(() => staff.id),
    createdAt: createdAt(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('service_requests_requester_id_idx').on(table.requesterId),
    index('service_requests_status_created_at_idx').on(table.status, table.createdAt),
  ],
)

// ADR-0001 (A): append-only หนึ่งแถวต่อหนึ่งเหตุการณ์ เขียนในธุรกรรมเดียวกับการเปลี่ยนสถานะ
export const requestEvents = pgTable(
  'request_events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    requestId: uuid('request_id')
      .notNull()
      .references(() => serviceRequests.id),
    actorId: uuid('actor_id')
      .notNull()
      .references(() => staff.id),
    type: requestEventType('type').notNull(),
    fromStatus: requestStatus('from_status'),
    toStatus: requestStatus('to_status').notNull(),
    note: text('note'),
    assigneeId: uuid('assignee_id').references(() => staff.id),
    createdAt: createdAt(),
  },
  (table) => [index('request_events_request_id_created_at_idx').on(table.requestId, table.createdAt)],
)

export type Staff = typeof staff.$inferSelect
export type NewStaff = typeof staff.$inferInsert
export type ServiceRequest = typeof serviceRequests.$inferSelect
export type NewServiceRequest = typeof serviceRequests.$inferInsert
export type RequestEvent = typeof requestEvents.$inferSelect
export type NewRequestEvent = typeof requestEvents.$inferInsert
