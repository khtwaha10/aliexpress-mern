import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimiter } from './middleware/rateLimiter.js'
import { errorHandler } from './middleware/errorHandler.js'
import { logger } from './utils/logger.js'

import authRoutes    from './modules/auth/auth.routes.js'
import userRoutes    from './modules/users/user.routes.js'
import productRoutes from './modules/products/product.routes.js'
import orderRoutes   from './modules/orders/order.routes.js'
import cartRoutes    from './modules/cart/cart.routes.js'
import paymentRoutes from './modules/payments/payment.routes.js'
import reviewRoutes  from './modules/reviews/review.routes.js'
import vendorRoutes  from './modules/vendors/vendor.routes.js'
import aiRoutes      from './modules/ai/ai.routes.js'
import adminRoutes   from './modules/admin/admin.routes.js'

export function createApp() {
  const app = express()

  // Security
  app.use(helmet())
  app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
  app.use(rateLimiter)

  // Body parsing — raw for Stripe webhook
  app.use('/api/v1/payments/stripe/webhook', express.raw({ type: 'application/json' }))
  app.use(express.json({ limit: '10mb' }))
  app.use(express.urlencoded({ extended: true }))

  // Request logging
  app.use((req, _res, next) => {
    logger.info(`${req.method} ${req.path}`)
    next()
  })

  // Routes
  const v1 = '/api/v1'
  app.use(`${v1}/auth`,     authRoutes)
  app.use(`${v1}/users`,    userRoutes)
  app.use(`${v1}/products`, productRoutes)
  app.use(`${v1}/orders`,   orderRoutes)
  app.use(`${v1}/cart`,     cartRoutes)
  app.use(`${v1}/payments`, paymentRoutes)
  app.use(`${v1}/reviews`,  reviewRoutes)
  app.use(`${v1}/vendors`,  vendorRoutes)
  app.use(`${v1}/ai`,       aiRoutes)
  app.use(`${v1}/admin`,    adminRoutes)

  app.get('/health', (_req, res) => res.json({ status: 'ok', ts: new Date() }))

  app.use(errorHandler)
  return app
}
