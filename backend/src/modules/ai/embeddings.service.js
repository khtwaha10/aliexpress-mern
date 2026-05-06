import OpenAI from 'openai'
import Product from '../products/product.model.js'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export const generateEmbedding = async (text) => {
  const { data } = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text.slice(0, 8000),  // token safety
  })
  return data[0].embedding
}

function cosineSimilarity(a, b) {
  let dot = 0, magA = 0, magB = 0
  for (let i = 0; i < a.length; i++) {
    dot  += a[i] * b[i]
    magA += a[i] * a[i]
    magB += b[i] * b[i]
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB))
}

/**
 * In-memory semantic search. For 100k+ products, migrate to
 * MongoDB Atlas Vector Search ($vectorSearch aggregation).
 */
export const semanticSearch = async (query, topK = 12) => {
  const queryVec = await generateEmbedding(query)
  const products = await Product.find({ isActive: true }).select(
    'title basePrice salePrice images rating vendor embeddings'
  )

  return products
    .filter(p => p.embeddings?.length)
    .map(p  => ({ p, score: cosineSimilarity(queryVec, p.embeddings) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(s => s.p)
}
