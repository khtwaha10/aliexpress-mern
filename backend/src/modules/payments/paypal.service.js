import Order from '../orders/order.model.js'
import { ApiError } from '../../utils/ApiError.js'

// Using PayPal REST API directly to avoid deprecated SDK
const BASE = process.env.PAYPAL_MODE === 'live'
  ? 'https://api-m.paypal.com'
  : 'https://api-m.sandbox.paypal.com'

async function getAccessToken() {
  const creds = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString('base64')
  const res = await fetch(`${BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${creds}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  })
  const data = await res.json()
  return data.access_token
}

export const createPayPalOrder = async (orderId, customerId) => {
  const order = await Order.findOne({ _id: orderId, customer: customerId })
  if (!order) throw new ApiError(404, 'Order not found')

  const token = await getAccessToken()
  const res = await fetch(`${BASE}/v2/checkout/orders`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [{
        amount: { currency_code: 'USD', value: order.total.toFixed(2) },
        custom_id: orderId,
      }],
    }),
  })
  const data = await res.json()

  order.paypalOrderId = data.id
  order.paymentMethod = 'paypal'
  await order.save()

  return { paypalOrderId: data.id, approveLink: data.links.find(l => l.rel === 'approve').href }
}

export const capturePayPalOrder = async (paypalOrderId) => {
  const token = await getAccessToken()
  const res = await fetch(`${BASE}/v2/checkout/orders/${paypalOrderId}/capture`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  })
  const data = await res.json()

  if (data.status === 'COMPLETED') {
    const orderId = data.purchase_units[0].custom_id
    await Order.findByIdAndUpdate(orderId, {
      paymentStatus: 'paid',
      status: 'confirmed',
      $push: { statusHistory: { status: 'confirmed', note: 'Payment received via PayPal' } },
    })
  }

  return data
}
