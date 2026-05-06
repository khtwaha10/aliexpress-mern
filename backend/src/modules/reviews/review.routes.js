import { Router }    from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiResponse }  from '../../utils/ApiResponse.js'
import Review from './review.model.js'

const router = Router({ mergeParams: true })

router.get('/', asyncHandler(async (req, res) => {
  const { productId } = req.params
  const { page = 1, limit = 10 } = req.query
  const [reviews, total] = await Promise.all([
    Review.find({ product: productId, isApproved: true })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit))
      .populate('customer', 'name avatar'),
    Review.countDocuments({ product: productId, isApproved: true }),
  ])
  res.json(new ApiResponse(200, { reviews, total }))
}))

router.post('/', authenticate, asyncHandler(async (req, res) => {
  const review = await Review.create({
    ...req.body,
    product:  req.params.productId,
    customer: req.user.sub,
  })
  res.status(201).json(new ApiResponse(201, review, 'Review submitted'))
}))

export default router
