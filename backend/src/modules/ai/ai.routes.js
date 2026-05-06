import { Router } from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { authorize }    from '../../middleware/authorize.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiResponse }  from '../../utils/ApiResponse.js'
import { chat, generateDescription } from './ai.service.js'
import { semanticSearch }           from './embeddings.service.js'
import { getRecommendations }       from './recommendations.service.js'

const router = Router()

// Public
router.post('/search', asyncHandler(async (req, res) => {
  const products = await semanticSearch(req.body.query)
  res.json(new ApiResponse(200, products))
}))

router.use(authenticate)

router.post('/chat', asyncHandler(async (req, res) => {
  const message = await chat(req.body.messages)
  res.json(new ApiResponse(200, message))
}))

router.post('/recommendations', asyncHandler(async (req, res) => {
  const products = await getRecommendations(req.user.sub, req.body.productId)
  res.json(new ApiResponse(200, products))
}))

router.post('/describe', authorize('vendor', 'admin'), asyncHandler(async (req, res) => {
  const { generateDescription } = await import('./ai.service.js')
  const description = await generateDescription(req.body)
  res.json(new ApiResponse(200, { description }))
}))

export default router
