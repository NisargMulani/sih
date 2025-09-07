import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import authRoutes from './routes/auth.js'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

const mongoUri = process.env.MONGODB_URI || ''
if (!mongoUri) {
  console.warn('MONGODB_URI is not set. Set it in a .env file.')
}

async function connect() {
  if (!mongoUri) return
  await mongoose.connect(mongoUri)
  console.log('MongoDB connected')
}

app.use('/api/auth', authRoutes)

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

const PORT = process.env.PORT || 4000
connect()
  .then(() => {
    app.listen(PORT, () => console.log(`Auth server listening on http://localhost:${PORT}`))
  })
  .catch((err) => {
    console.error('Mongo connection error', err)
    app.listen(PORT, () => console.log(`Server (no db) on http://localhost:${PORT}`))
  })


