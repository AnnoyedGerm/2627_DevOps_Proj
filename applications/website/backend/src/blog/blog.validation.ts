export function isValidBlogPost(data: unknown): boolean {
    if (typeof data === 'object' && data !== null
        && 'id' in data && typeof data.id === 'number'
        && 'title' in data && typeof data.title === 'string'
        && 'slug' in data && typeof data.slug === 'string'
        && 'publishedAt' in data && typeof data.publishedAt === 'string'
        && /^(\d{4}-\d{2}-\d{2}|\d{2}-\d{2}-\d{4}|\d{2}-\d{4}-\d{2})$/.test(data.publishedAt))
    { return true }
    { return false }
}
