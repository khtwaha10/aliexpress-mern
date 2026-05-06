import { Router } from 'express'
import * as productController from './product.controller.js'
import { authenticate } from '../../middleware/authenticate.js'
import { authorize }    from '../../middleware/authorize.js'
import { upload }       from '../../middleware/upload.js'

const router = Router()

router.get('/',        productController.listProducts)
router.get('/:slug',   productController.getProduct)

router.use(authenticate)

router.post('/',
  authorize('vendor', 'admin'),
  upload.array('images', 10),
  productController.createProduct
)

router.patch('/:id',
  authorize('vendor', 'admin'),
  upload.array('images', 10),
  productController.updateProduct
)

router.delete('/:id',
  authorize('vendor', 'admin'),
  productController.deleteProduct
)

export default router
