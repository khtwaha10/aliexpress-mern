import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

const SYSTEM_PROMPT = `You are a helpful, friendly shopping assistant for a multi-vendor marketplace.
Help customers discover products, track orders, understand policies, and resolve issues.
Be concise (2-4 sentences per reply). Never invent product info — ask clarifying questions instead.
Today's date: ${new Date().toDateString()}.`

export const chat = async (messages) => {
  const response = await openai.chat.completions.create({
    model:       'gpt-4o',
    messages:    [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
    max_tokens:  512,
    temperature: 0.7,
  })
  return response.choices[0].message
}

export const generateDescription = async ({ title, category, tags, features }) => {
  const { choices } = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{
      role: 'user',
      content: `Write a compelling, SEO-optimised product description for an e-commerce listing.
Product: ${title}
Category: ${category}
Tags: ${(tags || []).join(', ')}
Key features: ${(features || []).join(', ')}
Rules: 2 paragraphs, max 120 words, no bullet points, natural language, end with a call-to-action.`,
    }],
    temperature: 0.8,
    max_tokens:  250,
  })
  return choices[0].message.content
}
