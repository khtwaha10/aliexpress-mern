import { Router } from 'express'
import * as orderController from './order.controller.js'
import { authenticate } from '../../middleware/authenticate.js'

const router = Router()

router.use(authenticate)

router.post('/',          orderController.createOrder)
router.get('/',           orderController.getOrders)
router.get('/:id',        orderController.getOrder)
router.patch('/:id/cancel', orderController.cancelOrder)

export default router
