import Stripe from 'stripe'
import Order from '../orders/order.model.js'
import { ApiError } from '../../utils/ApiError.js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export const createPaymentIntent = async (orderId, customerId) => {
  const order = await Order.findOne({ _id: orderId, customer: customerId })
  if (!order)                       throw new ApiError(404, 'Order not found')
  if (order.paymentStatus === 'paid') throw new ApiError(409, 'Order already paid')

  const intent = await stripe.paymentIntents.create({
    amount:   Math.round(order.total * 100),
    currency: 'usd',
    metadata: { orderId: order._id.toString(), customerId: customerId.toString() },
    automatic_payment_methods: { enabled: true },
  })

  order.paymentIntentId = intent.id
  await order.save()

  return { clientSecret: intent.client_secret }
}

export const handleWebhook = async (payload, sig) => {
  let event
  try {
    event = stripe.webhooks.constructEvent(payload, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch {
    throw new ApiError(400, 'Invalid webhook signature')
  }

  switch (event.type) {
    case 'payment_intent.succeeded':
      await Order.findOneAndUpdate(
        { paymentIntentId: event.data.object.id },
        { paymentStatus: 'paid', status: 'confirmed',
          $push: { statusHistory: { status: 'confirmed', note: 'Payment received via Stripe' } } }
      )
      break

    case 'payment_intent.payment_failed':
      await Order.findOneAndUpdate(
        { paymentIntentId: event.data.object.id },
        { paymentStatus: 'unpaid' }
      )
      break

    case 'charge.refunded':
      const pi = await stripe.paymentIntents.retrieve(event.data.object.payment_intent)
      await Order.findOneAndUpdate(
        { paymentIntentId: pi.id },
        { paymentStatus: 'refunded', status: 'refunded',
          $push: { statusHistory: { status: 'refunded', note: 'Refunded via Stripe' } } }
      )
      break
  }

  return { received: true }
}

export const refund = async (orderId, customerId) => {
  const order = await Order.findOne({ _id: orderId, customer: customerId })
  if (!order)                           throw new ApiError(404, 'Order not found')
  if (order.paymentStatus !== 'paid')   throw new ApiError(400, 'Order is not paid')
  if (order.paymentMethod !== 'stripe') throw new ApiError(400, 'Use PayPal refund endpoint')

  await stripe.refunds.create({ payment_intent: order.paymentIntentId })
  // Order status updated by webhook
}
