// review.model.js
import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
  order:    { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  rating:   { type: Number, required: true, min: 1, max: 5 },
  title:    { type: String, maxlength: 120 },
  body:     { type: String, maxlength: 2000 },
  images:   [{ url: String }],
  isVerifiedPurchase: { type: Boolean, default: false },
  helpful: { count: { type: Number, default: 0 } },
  isApproved: { type: Boolean, default: true },  // set false to enable moderation
}, { timestamps: true })

reviewSchema.index({ product: 1, createdAt: -1 })
reviewSchema.index({ customer: 1 })

// Update product rating on save
reviewSchema.post('save', async function () {
  const Product = (await import('../products/product.model.js')).default
  const stats = await mongoose.model('Review').aggregate([
    { $match: { product: this.product, isApproved: true } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ])
  if (stats.length) {
    await Product.findByIdAndUpdate(this.product, {
      'rating.avg':   parseFloat(stats[0].avg.toFixed(1)),
      'rating.count': stats[0].count,
    })
  }
})

export default mongoose.model('Review', reviewSchema)
