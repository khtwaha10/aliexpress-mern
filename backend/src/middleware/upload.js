import multer from 'multer'
import { ApiError } from '../utils/ApiError.js'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },  // 5 MB
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) cb(null, true)
    else cb(new ApiError(400, 'Only JPEG, PNG, and WebP images are allowed'))
  },
})
