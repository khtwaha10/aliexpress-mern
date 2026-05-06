import { Router }    from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiResponse }  from '../../utils/ApiResponse.js'
import Cart from './cart.model.js'

const router = Router()
router.use(authenticate)

router.get('/', asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.sub }).populate('items.product', 'title images basePrice salePrice stock')
  res.json(new ApiResponse(200, cart ?? { items: [] }))
}))

router.post('/items', asyncHandler(async (req, res) => {
  const { productId, quantity = 1, variantSku } = req.body
  const cart = await Cart.findOneAndUpdate(
    { user: req.user.sub, 'items.product': productId },
    { $inc: { 'items.$.quantity': quantity } },
    { new: true }
  )
  if (cart) return res.json(new ApiResponse(200, cart))

  const newCart = await Cart.findOneAndUpdate(
    { user: req.user.sub },
    { $push: { items: { product: productId, quantity, variantSku } } },
    { new: true, upsert: true }
  )
  res.json(new ApiResponse(200, newCart))
}))

router.patch('/items/:productId', asyncHandler(async (req, res) => {
  const cart = await Cart.findOneAndUpdate(
    { user: req.user.sub, 'items.product': req.params.productId },
    { $set: { 'items.$.quantity': req.body.quantity } },
    { new: true }
  )
  res.json(new ApiResponse(200, cart))
}))

router.delete('/items/:productId', asyncHandler(async (req, res) => {
  const cart = await Cart.findOneAndUpdate(
    { user: req.user.sub },
    { $pull: { items: { product: req.params.productId } } },
    { new: true }
  )
  res.json(new ApiResponse(200, cart))
}))

router.delete('/', asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user.sub }, { items: [] })
  res.json(new ApiResponse(200, null, 'Cart cleared'))
}))

export default router
