import { Router }    from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { authorize }    from '../../middleware/authorize.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiResponse }  from '../../utils/ApiResponse.js'
import Order   from '../orders/order.model.js'
import Product from '../products/product.model.js'

const router = Router()
router.use(authenticate, authorize('vendor', 'admin'))

// Vendor dashboard stats
router.get('/dashboard', asyncHandler(async (req, res) => {
  const vendorId = req.user.sub
  const [totalProducts, orders] = await Promise.all([
    Product.countDocuments({ vendor: vendorId, isActive: true }),
    Order.find({ 'items.vendor': vendorId, paymentStatus: 'paid' }).select('total items createdAt'),
  ])

  const totalRevenue = orders.reduce((sum, o) => {
    const vendorTotal = o.items
      .filter(i => i.vendor?.toString() === vendorId)
      .reduce((s, i) => s + i.unitPrice * i.quantity, 0)
    return sum + vendorTotal
  }, 0)

  res.json(new ApiResponse(200, { totalProducts, totalOrders: orders.length, totalRevenue }))
}))

// Vendor's orders
router.get('/orders', asyncHandler(async (req, res) => {
  const orders = await Order.find({ 'items.vendor': req.user.sub })
    .sort({ createdAt: -1 })
    .populate('customer', 'name email')
  res.json(new ApiResponse(200, orders))
}))

export default router
