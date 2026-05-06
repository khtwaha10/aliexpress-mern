import mongoose from 'mongoose'
import { logger } from '../utils/logger.js'

export async function connectDB() {
  mongoose.connection.on('connected', () => logger.info('MongoDB connected'))
  mongoose.connection.on('error', (err) => logger.error('MongoDB error', err))
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  })
}
