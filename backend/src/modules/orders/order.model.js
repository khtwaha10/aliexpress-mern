import mongoose from 'mongoose'

const orderItemSchema = new mongoose.Schema({
  product:   { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  title:     String,    // snapshot at order time
  image:     String,
  variant:   { name: String, value: String, sku: String },
  quantity:  { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true },
  vendor:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
})

const orderSchema = new mongoose.Schema({
  customer:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items:           [orderItemSchema],
  shippingAddress: {
    label:   String,
    line1:   String,
    city:    String,
    country: String,
    zip:     String,
    phone:   String,
  },
  status: {
    type:    String,
    enum:    ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
    default: 'pending',
  },
  paymentStatus:   { type: String, enum: ['unpaid', 'paid', 'refunded'], default: 'unpaid' },
  paymentMethod:   { type: String, enum: ['stripe', 'paypal'] },
  paymentIntentId: { type: String },
  paypalOrderId:   { type: String },
  subtotal:        { type: Number, required: true },
  tax:             { type: Number, default: 0 },
  shippingCost:    { type: Number, default: 0 },
  total:           { type: Number, required: true },
  invoice:         { url: String, generatedAt: Date },
  trackingNumber:  String,
  notes:           String,
  statusHistory: [{
    status: String,
    changedAt: { type: Date, default: Date.now },
    note: String,
  }],
}, { timestamps: true })

orderSchema.index({ customer: 1, createdAt: -1 })
orderSchema.index({ status: 1 })
orderSchema.index({ paymentIntentId: 1 })
orderSchema.index({ 'items.vendor': 1, status: 1 })

export default mongoose.model('Order', orderSchema)
