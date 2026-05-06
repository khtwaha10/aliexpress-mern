import Order  from './order.model.js'
import Product from '../products/product.model.js'
import { ApiError } from '../../utils/ApiError.js'

export const createOrder = async (customerId, { items, shippingAddress, paymentMethod, notes }) => {
  // Validate products and lock prices
  const enriched = await Promise.all(items.map(async (item) => {
    const product = await Product.findById(item.productId)
    if (!product || !product.isActive) throw new ApiError(400, `Product ${item.productId} unavailable`)
    if (product.stock < item.quantity)  throw new ApiError(400, `Insufficient stock for ${product.title}`)

    const variant = item.variantSku
      ? product.variants.flatMap(v => v.options).find(o => o.sku === item.variantSku)
      : null

    return {
      product:   product._id,
      title:     product.title,
      image:     product.images.find(i => i.isPrimary)?.url ?? product.images[0]?.url,
      variant:   variant ? { name: item.variantName, value: variant.value, sku: variant.sku } : undefined,
      quantity:  item.quantity,
      unitPrice: variant?.price ?? product.salePrice ?? product.basePrice,
      vendor:    product.vendor,
    }
  }))

  const subtotal     = enriched.reduce((s, i) => s + i.unitPrice * i.quantity, 0)
  const shippingCost = subtotal > 50 ? 0 : 5.99
  const tax          = parseFloat((subtotal * 0.08).toFixed(2))
  const total        = parseFloat((subtotal + shippingCost + tax).toFixed(2))

  const order = await Order.create({
    customer: customerId,
    items: enriched,
    shippingAddress,
    paymentMethod,
    notes,
    subtotal,
    shippingCost,
    tax,
    total,
    statusHistory: [{ status: 'pending', note: 'Order created' }],
  })

  // Decrement stock (optimistic, handle failures gracefully)
  await Promise.all(enriched.map(({ product, quantity }) =>
    Product.findByIdAndUpdate(product, { $inc: { stock: -quantity } })
  ))

  return order
}

export const getOrders = async (customerId, { page = 1, limit = 10, status }) => {
  const filter = { customer: customerId }
  if (status) filter.status = status

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('items.product', 'title images slug'),
    Order.countDocuments(filter),
  ])

  return { orders, total, pages: Math.ceil(total / limit) }
}

export const getOrder = async (orderId, userId, role) => {
  const order = await Order.findById(orderId)
    .populate('customer', 'name email')
    .populate('items.product', 'title images slug')

  if (!order) throw new ApiError(404, 'Order not found')

  const isOwner = order.customer._id.toString() === userId
  const isAdmin = role === 'admin'
  const isVendor = role === 'vendor' && order.items.some(i => i.vendor?.toString() === userId)

  if (!isOwner && !isAdmin && !isVendor) throw new ApiError(403, 'Access denied')
  return order
}

export const cancelOrder = async (orderId, customerId) => {
  const order = await Order.findOne({ _id: orderId, customer: customerId })
  if (!order) throw new ApiError(404, 'Order not found')
  if (!['pending', 'confirmed'].includes(order.status)) {
    throw new ApiError(400, 'Order cannot be cancelled at this stage')
  }

  order.status = 'cancelled'
  order.statusHistory.push({ status: 'cancelled', note: 'Cancelled by customer' })
  await order.save()

  // Restore stock
  await Promise.all(order.items.map(({ product, quantity }) =>
    Product.findByIdAndUpdate(product, { $inc: { stock: quantity } })
  ))

  return order
}
