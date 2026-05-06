import { Router } from 'express'
import express from 'express'
import * as stripeService  from './stripe.service.js'
import * as paypalService  from './paypal.service.js'
import { authenticate }    from '../../middleware/authenticate.js'
import { asyncHandler }    from '../../utils/asyncHandler.js'
import { ApiResponse }     from '../../utils/ApiResponse.js'

const router = Router()

// Stripe webhook — raw body required BEFORE json middleware
router.post('/stripe/webhook',
  express.raw({ type: 'application/json' }),
  asyncHandler(async (req, res) => {
    const result = await stripeService.handleWebhook(req.body, req.headers['stripe-signature'])
    res.json(result)
  })
)

router.use(authenticate)

router.post('/stripe/intent', asyncHandler(async (req, res) => {
  const data = await stripeService.createPaymentIntent(req.body.orderId, req.user.sub)
  res.json(new ApiResponse(200, data))
}))

router.post('/stripe/refund', asyncHandler(async (req, res) => {
  await stripeService.refund(req.body.orderId, req.user.sub)
  res.json(new ApiResponse(200, null, 'Refund initiated'))
}))

router.post('/paypal/create', asyncHandler(async (req, res) => {
  const data = await paypalService.createPayPalOrder(req.body.orderId, req.user.sub)
  res.json(new ApiResponse(200, data))
}))

router.post('/paypal/capture', asyncHandler(async (req, res) => {
  const data = await paypalService.capturePayPalOrder(req.body.paypalOrderId)
  res.json(new ApiResponse(200, data))
}))

export default router
