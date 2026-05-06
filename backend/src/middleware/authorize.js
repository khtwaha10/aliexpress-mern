import { ApiError } from '../utils/ApiError.js'

export const authorize = (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user.role)) throw new ApiError(403, 'Forbidden: insufficient permissions')
    next()
  }
