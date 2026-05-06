import Redis from 'ioredis'
import { logger } from '../utils/logger.js'

export const redis = new Redis(process.env.REDIS_URL, {
  lazyConnect: true,
  retryStrategy: (times) => Math.min(times * 50, 2000),
})

redis.on('error', (err) => logger.error('Redis error', err))
redis.on('connect', () => logger.info('Redis connected'))
