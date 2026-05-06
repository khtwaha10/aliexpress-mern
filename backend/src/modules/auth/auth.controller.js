import * as authService from './auth.service.js'
import { ApiResponse } from '../../utils/ApiResponse.js'
import { asyncHandler } from '../../utils/asyncHandler.js'

export const register = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body)
  res.status(201).json(new ApiResponse(201, data, 'Registered successfully'))
})

export const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body)
  res.cookie('refreshToken', data.refreshToken, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict', maxAge: 7 * 24 * 60 * 60 * 1000,
  })
  res.json(new ApiResponse(200, { accessToken: data.accessToken, user: data.user }))
})

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body.refreshToken
  const data  = await authService.refresh(token)
  res.json(new ApiResponse(200, { accessToken: data.accessToken }))
})

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('refreshToken')
  res.json(new ApiResponse(200, null, 'Logged out'))
})

export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body.email)
  res.json(new ApiResponse(200, null, 'If that email exists, a reset link has been sent'))
})

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.params.token, req.body.password)
  res.json(new ApiResponse(200, null, 'Password reset successfully'))
})
