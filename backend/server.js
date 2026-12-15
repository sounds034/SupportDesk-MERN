import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import connectDB from './config/db.js'
import errorMiddleware, { notFoundMiddleware } from './middleware/errorMiddleware.js'
import ticketRoutes from './routes/ticketRoutes.js'

const app = express()
const port = Number(process.env.PORT) || 5000

app.use(cors())
app.use(express.json())

app.get('/api/health', (_request, response) => {
  const isDatabaseConnected = mongoose.connection.readyState === 1

  response.status(isDatabaseConnected ? 200 : 503).json({
    success: isDatabaseConnected,
    message: 'SupportDesk API is running',
    database: {
      status: isDatabaseConnected ? 'connected' : 'disconnected',
    },
  })
})

app.use('/api/tickets', ticketRoutes)
app.use(notFoundMiddleware)
app.use(errorMiddleware)

const startServer = async () => {
  try {
    await connectDB()

    const server = app.listen(port, () => {
      console.log(`SupportDesk API listening on port ${port}`)
    })

    server.on('error', (error) => {
      console.error('HTTP server failed to start:', error.message)
      process.exitCode = 1
    })
  } catch {
    console.error('Backend startup failed; MongoDB connection was not established.')
    process.exitCode = 1
  }
}

startServer()