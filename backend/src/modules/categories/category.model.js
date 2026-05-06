// category.model.js
import mongoose from 'mongoose'

const categorySchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  slug:        { type: String, unique: true, required: true },
  description: { type: String },
  image:       { type: String },
  parent:      { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true })

categorySchema.index({ slug: 1 })
categorySchema.index({ parent: 1 })

export default mongoose.model('Category', categorySchema)
