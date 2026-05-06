import Order   from '../orders/order.model.js'
import Product  from '../products/product.model.js'
import { semanticSearch } from './embeddings.service.js'

export const getRecommendations = async (userId, productId) => {
  const [product, recentOrders] = await Promise.all([
    Product.findById(productId),
    Order.find({ customer: userId }).sort({ createdAt: -1 }).limit(5).populate('items.product', 'title tags'),
  ])

  const purchasedTitles = recentOrders
    .flatMap(o => o.items.map(i => i.product?.title))
    .filter(Boolean)
    .slice(0, 3)

  const queryParts = [
    product?.title,
    product?.tags?.join(' '),
    ...purchasedTitles,
  ].filter(Boolean)

  return semanticSearch(queryParts.join(' '), 8)
}
