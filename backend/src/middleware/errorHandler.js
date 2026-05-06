import { logger } from '../utils/logger.js'

export function errorHandler(err, req, res, _next) {
  logger.error(err.message, { stack: err.stack, path: req.path })

  const statusCode = err.statusCode || 500
  res.status(statusCode).json({
    success: false,
    message: err.isOperational ? err.message : 'Internal server error',
    errors: err.errors || [],
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
}
