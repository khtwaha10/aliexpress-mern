import Product from './product.model.js'
import { uploadToS3, deleteFromS3 } from '../../config/s3.js'
import { generateSlug } from '../../utils/slug.js'
import { ApiError } from '../../utils/ApiError.js'
import { generateEmbedding } from '../ai/embeddings.service.js'

export const createProduct = async (vendorId, dto, files = []) => {
  const slug   = await generateSlug(dto.title, Product)
  const images = files.length ? await Promise.all(files.map(uploadToS3)) : []
  if (images.length) images[0].isPrimary = true

  const embedding = await generateEmbedding(
    `${dto.title} ${dto.description ?? ''} ${dto.tags?.join(' ') ?? ''}`
  ).catch(() => [])

  return Product.create({ ...dto, vendor: vendorId, slug, images, embeddings: embedding })
}

export const listProducts = async ({ page = 1, limit = 24, category, minPrice, maxPrice, sort, q, vendor }) => {
  const filter = { isActive: true }
  if (category) filter.category = category
  if (vendor)   filter.vendor   = vendor
  if (q)        filter.$text    = { $search: q }
  if (minPrice || maxPrice) {
    filter.basePrice = {}
    if (minPrice) filter.basePrice.$gte = Number(minPrice)
    if (maxPrice) filter.basePrice.$lte = Number(maxPrice)
  }

  const sortMap = {
    price_asc:  { basePrice: 1 },
    price_desc: { basePrice: -1 },
    newest:     { createdAt: -1 },
    rating:     { 'rating.avg': -1 },
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortMap[sort] ?? { createdAt: -1 })
      .skip((page - 1) * Number(limit))
      .limit(Number(limit))
      .populate('vendor',   'name avatar')
      .populate('category', 'name slug'),
    Product.countDocuments(filter),
  ])

  return { products, total, pages: Math.ceil(total / limit), page: Number(page) }
}

export const getProduct = async (slug) => {
  const product = await Product.findOne({ slug, isActive: true })
    .populate('vendor', 'name avatar createdAt')
    .populate('category', 'name slug')
  if (!product) throw new ApiError(404, 'Product not found')
  return product
}

export const updateProduct = async (id, vendorId, updates, files = []) => {
  const product = await Product.findOne({ _id: id, vendor: vendorId })
  if (!product) throw new ApiError(404, 'Product not found or access denied')

  if (files.length) {
    const newImages = await Promise.all(files.map(uploadToS3))
    product.images.push(...newImages)
  }

  Object.assign(product, updates)

  if (updates.title || updates.description || updates.tags) {
    product.embeddings = await generateEmbedding(
      `${product.title} ${product.description ?? ''} ${product.tags?.join(' ') ?? ''}`
    ).catch(() => product.embeddings)
  }

  return product.save()
}

export const deleteProduct = async (id, vendorId) => {
  const product = await Product.findOne({ _id: id, vendor: vendorId })
  if (!product) throw new ApiError(404, 'Product not found or access denied')

  await Promise.all(product.images.map((img) => deleteFromS3(img.public_id).catch(() => {})))
  await product.deleteOne()
}
