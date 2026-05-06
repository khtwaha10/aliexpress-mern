import { Router } from 'express'
import * as authController from './auth.controller.js'
import { authLimiter } from '../../middleware/rateLimiter.js'

const router = Router()

router.post('/register',       authLimiter, authController.register)
router.post('/login',          authLimiter, authController.login)
router.post('/refresh',        authController.refresh)
router.post('/logout',         authController.logout)
router.post('/forgot-password',authLimiter, authController.forgotPassword)
router.patch('/reset-password/:token', authController.resetPassword)

export default router
