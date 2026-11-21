import express from 'express'
import { staff } from './staff.js'

export interface AppDeps {
  checkDb: () => Promise<boolean>
}

export function createApp({ checkDb }: AppDeps) {
  const app = express()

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

  app.get('/api/v1/staff', (_req, res) => {
    res.json({ data: staff })
  })

  return app
}
