import { createApp } from './app.js'
import { checkDb } from './db.js'

const app = createApp({ checkDb })
const port = Number(process.env.API_PORT ?? 4000)

app.listen(port, () => {
  console.log(`NovaDesk API listening on http://localhost:${port}`)
})
