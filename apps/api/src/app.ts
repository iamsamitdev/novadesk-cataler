import express, { Router } from 'express'
import type { Executor } from './db/client.js'
import { mockAuth } from './http/auth.js'
import { notFound, problemHandler } from './http/problem.js'
import { requestsRouter } from './routes/requests.js'
import { staffRouter } from './routes/staff.js'

export interface AppDeps {
  checkDb: () => Promise<boolean>
  db: Executor
}

export function createApp({ checkDb, db }: AppDeps) {
  const app = express()
  app.use(express.json())

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  app.get('/health/db', async (_req, res) => {
    let up = false
    try {
      up = await checkDb()
    } catch {
      up = false
    }
    if (up) {
      res.json({ status: 'ok', db: 'up' })
    } else {
      res.status(503).json({ status: 'error', db: 'down' })
    }
  })

  const api = Router()
  api.use(mockAuth)
  api.use(requestsRouter(db))
  api.use(staffRouter(db))
  app.use('/api/v1', api)

  app.use(() => {
    throw notFound('ไม่พบ Endpoint นี้')
  })
  app.use(problemHandler)

  return app
}
