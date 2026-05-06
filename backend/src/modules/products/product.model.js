import mongoose from 'mongoose'

const variantOptionSchema = new mongoose.Schema({
  value: { type: String, required: true },
  sku:   { type: String },
  stock: { type: Number, default: 0 },
  price: { type: Number },        // override basePrice if set
})

const variantSchema = new mongoose.Schema({
  name:    { type: String, required: true },  // e.g. "Color", "Size"
  options: [variantOptionSchema],
})

const imageSchema = new mongoose.Schema({
  url:       { type: String, required: true },
  public_id: { type: String },
  isPrimary: { type: Boolean, default: false },
  alt:       { type: String },
})

const productSchema = new mongoose.Schema({
  vendor:      { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
  category:    { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  title:       { type: String, required: true, trim: true, maxlength: 200 },
  slug:        { type: String, unique: true, index: true },
  description: { type: String, maxlength: 5000 },
  basePrice:   { type: Number, required: true, min: 0 },
  salePrice:   { type: Number, min: 0 },
  images:      [imageSchema],
  variants:    [variantSchema],
  tags:        [{ type: String, lowercase: true }],
  stock:       { type: Number, default: 0, min: 0 },
  rating: {
    avg:   { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 },
  },
  embeddings:   { type: [Number], select: false },  // OpenAI vector
  shipping: {
    weight:   Number,
    freeOver: Number,
    cost:     { type: Number, default: 0 },
  },
  isActive:   { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
}, { timestamps: true })

// Full-text search
productSchema.index({ title: 'text', description: 'text', tags: 'text' })
// Filtering & sorting
productSchema.index({ category: 1, basePrice: 1 })
productSchema.index({ vendor: 1, isActive: 1 })
productSchema.index({ 'rating.avg': -1 })
productSchema.index({ isFeatured: 1, createdAt: -1 })

export default mongoose.model('Product', productSchema)
