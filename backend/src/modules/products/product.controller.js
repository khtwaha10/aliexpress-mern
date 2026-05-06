// product.controller.js
import * as productService from './product.service.js'
import { ApiResponse } from '../../utils/ApiResponse.js'
import { asyncHandler } from '../../utils/asyncHandler.js'

export const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.user.sub, req.body, req.files)
  res.status(201).json(new ApiResponse(201, product, 'Product created'))
})

export const listProducts = asyncHandler(async (req, res) => {
  const data = await productService.listProducts(req.query)
  res.json(new ApiResponse(200, data))
})

export const getProduct = asyncHandler(async (req, res) => {
  const product = await productService.getProduct(req.params.slug)
  res.json(new ApiResponse(200, product))
})

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.user.sub, req.body, req.files)
  res.json(new ApiResponse(200, product, 'Product updated'))
})

export const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id, req.user.sub)
  res.json(new ApiResponse(200, null, 'Product deleted'))
})
