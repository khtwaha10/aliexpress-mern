import slugify from 'slugify'

export async function generateSlug(title, Model) {
  const base = slugify(title, { lower: true, strict: true })
  let slug = base
  let count = 1
  while (await Model.exists({ slug })) {
    slug = `${base}-${count++}`
  }
  return slug
}
