export function isValidDocument(data: unknown): boolean {
    if (typeof data === 'object' && data !== null
        && 'id' in data && typeof data.id === 'number'
        && 'categoryId' in data && typeof data.categoryId === 'number'
        && 'title' in data && typeof data.title === 'string'
        && 'slug' in data && typeof data.slug === 'string'
        && 'description' in data && typeof data.description === 'string'
        && 'visibility' in data && (data.visibility === 'public' || data.visibility === 'private'))
    { return true }
    { return false }
}

export function isValidCategory(data: unknown): boolean {
  if (typeof data === 'object' && data !== null
      && 'id' in data && typeof data.id === 'number'
      && 'title' in data && typeof data.title === 'string'
      && 'slug' in data && typeof data.slug === 'string'
      && 'description' in data && typeof data.description === 'string'
      && 'path' in data && typeof data.path === 'string')
  { return true }
  { return false }
}
