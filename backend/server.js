import 'dotenv/config'
import { createApp } from './src/app.js'
import { connectDB } from './src/config/db.js'
import { logger } from './src/utils/logger.js'

const PORT = process.env.PORT || 5000

async function bootstrap() {
  await connectDB()
  const app = createApp()
  app.listen(PORT, () => logger.info(`Server running on port ${PORT} [${process.env.NODE_ENV}]`))
}

bootstrap().catch((err) => {
  logger.error('Fatal startup error', err)
  process.exit(1)
})
