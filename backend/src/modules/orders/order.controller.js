// order.controller.js
import * as orderService from './order.service.js'
import { ApiResponse } from '../../utils/ApiResponse.js'
import { asyncHandler } from '../../utils/asyncHandler.js'

export const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.user.sub, req.body)
  res.status(201).json(new ApiResponse(201, order, 'Order placed'))
})

export const getOrders = asyncHandler(async (req, res) => {
  const data = await orderService.getOrders(req.user.sub, req.query)
  res.json(new ApiResponse(200, data))
})

export const getOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getOrder(req.params.id, req.user.sub, req.user.role)
  res.json(new ApiResponse(200, order))
})

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await orderService.cancelOrder(req.params.id, req.user.sub)
  res.json(new ApiResponse(200, order, 'Order cancelled'))
})
