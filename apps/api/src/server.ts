import { createApp } from './app.js'
import { db } from './db/client.js'
import { checkDb } from './db.js'

const app = createApp({ checkDb, db })
const port = Number(process.env.API_PORT ?? 4000)

app.listen(port, () => {
  console.log(`NovaDesk API listening on http://localhost:${port}`)
})
