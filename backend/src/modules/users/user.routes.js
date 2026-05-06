// user.routes.js
import { Router }    from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiResponse }  from '../../utils/ApiResponse.js'
import User from './user.model.js'

const router = Router()
router.use(authenticate)

router.get('/me', asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.sub)
  res.json(new ApiResponse(200, user?.toSafeObject()))
}))

router.patch('/me', asyncHandler(async (req, res) => {
  const { name, phone, avatar } = req.body
  const user = await User.findByIdAndUpdate(
    req.user.sub,
    { name, phone, avatar },
    { new: true, runValidators: true }
  )
  res.json(new ApiResponse(200, user?.toSafeObject(), 'Profile updated'))
}))

router.post('/me/addresses', asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user.sub,
    { $push: { addresses: req.body } },
    { new: true }
  )
  res.json(new ApiResponse(201, user?.addresses))
}))

router.delete('/me/addresses/:addressId', asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user.sub,
    { $pull: { addresses: { _id: req.params.addressId } } },
    { new: true }
  )
  res.json(new ApiResponse(200, user?.addresses))
}))

export default router
