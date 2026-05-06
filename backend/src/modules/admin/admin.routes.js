import { Router }    from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { authorize }    from '../../middleware/authorize.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiResponse }  from '../../utils/ApiResponse.js'
import User    from '../users/user.model.js'
import Order   from '../orders/order.model.js'
import Product from '../products/product.model.js'

const router = Router()
router.use(authenticate, authorize('admin'))

// Users
router.get('/users', asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role, q } = req.query
  const filter = {}
  if (role) filter.role = role
  if (q)    filter.$or = [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }]

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)),
    User.countDocuments(filter),
  ])
  res.json(new ApiResponse(200, { users, total }))
}))

router.patch('/users/:id', asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true })
  res.json(new ApiResponse(200, user, 'User updated'))
}))

// Orders
router.get('/orders', asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query
  const filter = status ? { status } : {}
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit))
      .populate('customer', 'name email'),
    Order.countDocuments(filter),
  ])
  res.json(new ApiResponse(200, { orders, total }))
}))

router.patch('/orders/:id/status', asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    {
      status: req.body.status,
      $push: { statusHistory: { status: req.body.status, note: req.body.note ?? 'Updated by admin' } },
    },
    { new: true }
  )
  res.json(new ApiResponse(200, order, 'Order status updated'))
}))

// Analytics
router.get('/analytics/sales', asyncHandler(async (req, res) => {
  const { from, to } = req.query
  const match = { paymentStatus: 'paid' }
  if (from || to) {
    match.createdAt = {}
    if (from) match.createdAt.$gte = new Date(from)
    if (to)   match.createdAt.$lte = new Date(to)
  }

  const data = await Order.aggregate([
    { $match: match },
    {
      $group: {
        _id:     { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$total' },
        orders:  { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ])

  res.json(new ApiResponse(200, data))
}))

router.get('/analytics/overview', asyncHandler(async (req, res) => {
  const [totalUsers, totalOrders, totalProducts, revenueResult] = await Promise.all([
    User.countDocuments(),
    Order.countDocuments(),
    Product.countDocuments({ isActive: true }),
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
  ])

  res.json(new ApiResponse(200, {
    totalUsers,
    totalOrders,
    totalProducts,
    totalRevenue: revenueResult[0]?.total ?? 0,
  }))
}))

export default router
