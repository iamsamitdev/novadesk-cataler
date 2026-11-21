import express from 'express'
import { staffRouter } from './routes/staff.js'

export function createApp() {
  const app = express()

  app.use(express.json())

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  app.use('/api/v1/staff', staffRouter)

  app.use((req, res) => {
    res
      .status(404)
      .type('application/problem+json')
      .json({
        type: 'about:blank',
        title: 'ไม่พบข้อมูลที่ร้องขอ',
        status: 404,
        detail: `ไม่พบเส้นทาง ${req.method} ${req.path}`,
      })
  })

  return app
}
