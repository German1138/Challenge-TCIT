import express from 'express'
import { postsRouter } from './routes/posts.routes.js'

export const app = express()

app.use(express.json())

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))
app.use('/api/posts', postsRouter)

app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }))

app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON inválido' })
  console.error(err)
  res.status(500).json({ error: 'Error interno del servidor' })
})
