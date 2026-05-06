import { ApiError } from '../utils/ApiError.js'

export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse({ body: req.body, query: req.query, params: req.params })
  if (!result.success) {
    const errors = result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
    throw new ApiError(422, 'Validation failed', errors)
  }
  Object.assign(req, result.data)
  next()
}
