import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const addressSchema = new mongoose.Schema({
  label:    { type: String, default: 'Home' },
  line1:    { type: String, required: true },
  line2:    { type: String },
  city:     { type: String, required: true },
  state:    { type: String },
  country:  { type: String, required: true },
  zip:      { type: String, required: true },
  phone:    { type: String },
  isDefault:{ type: Boolean, default: false },
})

const userSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:     { type: String, required: true, select: false, minlength: 8 },
  role:         { type: String, enum: ['customer', 'vendor', 'admin'], default: 'customer' },
  avatar:       { type: String },
  phone:        { type: String },
  addresses:    [addressSchema],
  isVerified:   { type: Boolean, default: false },
  isActive:     { type: Boolean, default: true },
  refreshTokens:[{ token: String, expiresAt: Date }],
  passwordResetToken:   { type: String, select: false },
  passwordResetExpires: { type: Date, select: false },
}, { timestamps: true })

userSchema.index({ email: 1 })
userSchema.index({ role: 1, isActive: 1 })

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password)
}

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject()
  delete obj.password
  delete obj.refreshTokens
  delete obj.passwordResetToken
  delete obj.passwordResetExpires
  return obj
}

export default mongoose.model('User', userSchema)
