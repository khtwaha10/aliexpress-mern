import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import User from '../users/user.model.js'
import { ApiError } from '../../utils/ApiError.js'
import { sendEmail, emailTemplates } from '../../utils/email.js'

const sign = (payload, secret, expiresIn) =>
  jwt.sign(payload, secret, { expiresIn })

export const register = async ({ name, email, password }) => {
  if (await User.findOne({ email })) throw new ApiError(409, 'Email already registered')
  const user = await User.create({ name, email, password })
  await sendEmail({ to: email, ...emailTemplates.welcome(name) })
  return issueTokens(user)
}

export const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password')
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid credentials')
  }
  if (!user.isActive) throw new ApiError(403, 'Account suspended')
  return issueTokens(user)
}

export const issueTokens = (user) => {
  const payload    = { sub: user._id, role: user.role }
  const accessToken  = sign(payload, process.env.JWT_SECRET,         process.env.JWT_ACCESS_EXPIRES  || '15m')
  const refreshToken = sign(payload, process.env.JWT_REFRESH_SECRET, process.env.JWT_REFRESH_EXPIRES || '7d')
  return { accessToken, refreshToken, user: user.toSafeObject() }
}

export const refresh = async (token) => {
  try {
    const { sub } = jwt.verify(token, process.env.JWT_REFRESH_SECRET)
    const user = await User.findById(sub)
    if (!user || !user.isActive) throw new Error()
    return issueTokens(user)
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token')
  }
}

export const forgotPassword = async (email) => {
  const user = await User.findOne({ email })
  if (!user) return  // silently ignore — prevents email enumeration

  const token   = crypto.randomBytes(32).toString('hex')
  const hashed  = crypto.createHash('sha256').update(token).digest('hex')

  user.passwordResetToken   = hashed
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000)  // 1 hour
  await user.save({ validateBeforeSave: false })

  const link = `${process.env.CLIENT_URL}/reset-password/${token}`
  await sendEmail({ to: email, ...emailTemplates.passwordReset(link) })
}

export const resetPassword = async (token, newPassword) => {
  const hashed = crypto.createHash('sha256').update(token).digest('hex')
  const user = await User.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: new Date() },
  }).select('+password')

  if (!user) throw new ApiError(400, 'Invalid or expired reset token')

  user.password             = newPassword
  user.passwordResetToken   = undefined
  user.passwordResetExpires = undefined
  await user.save()
}
