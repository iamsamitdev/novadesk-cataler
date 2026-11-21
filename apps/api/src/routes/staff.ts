import { asc, eq } from 'drizzle-orm'
import { Router } from 'express'
import type { Executor } from '../db/client.js'
import { staff } from '../db/schema.js'
import { getUser, requireRole, resolveActor } from '../http/auth.js'

export function staffRouter(db: Executor) {
  const router = Router()

  router.get('/staff', requireRole('agent'), async (req, res) => {
    await resolveActor(db, getUser(req))
    const rows = await db.select().from(staff).where(eq(staff.role, 'agent')).orderBy(asc(staff.name))
    res.json({
      data: rows.map(({ id, name, email, role }) => ({ id, name, email, role })),
      meta: { total: rows.length },
    })
  })

  return router
}
