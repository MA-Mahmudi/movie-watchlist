import { describe, it, expect } from 'vitest'
import { metadataSearchSchema, resolveMetadataSchema } from '~/shared/validators/metadata.schema'

describe('metadataSearchSchema', () => {
  const validData = { category: 'movie', q: 'The Matrix' }

  it('accepts valid search data', () => {
    const result = metadataSearchSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  it('accepts all categories', () => {
    for (const cat of ['movie', 'anime', 'series'] as const) {
      const result = metadataSearchSchema.safeParse({ category: cat, q: 'search' })
      expect(result.success).toBe(true)
    }
  })

  it('rejects invalid category', () => {
    const result = metadataSearchSchema.safeParse({ ...validData, category: 'book' })
    expect(result.success).toBe(false)
  })

  it('rejects query shorter than 2 characters', () => {
    const result = metadataSearchSchema.safeParse({ ...validData, q: 'a' })
    expect(result.success).toBe(false)
  })

  it('rejects query exceeding 120 characters', () => {
    const result = metadataSearchSchema.safeParse({ ...validData, q: 'a'.repeat(121) })
    expect(result.success).toBe(false)
  })

  it('trims whitespace from query', () => {
    const result = metadataSearchSchema.safeParse({ ...validData, q: '  hello  ' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.q).toBe('hello')
    }
  })
})

describe('resolveMetadataSchema', () => {
  const validData = { provider: 'tmdb', externalProviderId: '550', category: 'movie' }

  it('accepts valid resolve data', () => {
    const result = resolveMetadataSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  it('accepts all provider values including manual', () => {
    for (const prov of ['tmdb', 'anilist', 'jikan', 'manual'] as const) {
      const result = resolveMetadataSchema.safeParse({ ...validData, provider: prov })
      expect(result.success).toBe(true)
    }
  })

  it('rejects invalid provider', () => {
    const result = resolveMetadataSchema.safeParse({ ...validData, provider: 'imdb' })
    expect(result.success).toBe(false)
  })

  it('rejects empty externalProviderId', () => {
    const result = resolveMetadataSchema.safeParse({ ...validData, externalProviderId: '' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid category', () => {
    const result = resolveMetadataSchema.safeParse({ ...validData, category: 'game' })
    expect(result.success).toBe(false)
  })
})
