import { describe, it, expect } from 'vitest'
import {
  createTitleSchema,
  updateUserTitleStateSchema,
  updateTitleMetadataSchema
} from '~/shared/validators/title.schema'

describe('createTitleSchema', () => {
  const validData = {
    category: 'movie',
    provider: 'tmdb',
    externalProviderId: '550'
  }

  it('accepts valid create title data', () => {
    const result = createTitleSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  it('accepts all valid categories', () => {
    for (const cat of ['movie', 'anime', 'series'] as const) {
      const result = createTitleSchema.safeParse({ ...validData, category: cat })
      expect(result.success).toBe(true)
    }
  })

  it('accepts all valid providers', () => {
    for (const prov of ['tmdb', 'anilist', 'jikan'] as const) {
      const result = createTitleSchema.safeParse({ ...validData, provider: prov })
      expect(result.success).toBe(true)
    }
  })

  it('rejects invalid category', () => {
    const result = createTitleSchema.safeParse({ ...validData, category: 'game' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid provider', () => {
    const result = createTitleSchema.safeParse({ ...validData, provider: 'manual' })
    expect(result.success).toBe(false)
  })

  it('rejects empty externalProviderId', () => {
    const result = createTitleSchema.safeParse({ ...validData, externalProviderId: '' })
    expect(result.success).toBe(false)
  })

  it('accepts optional userRating within range', () => {
    const result = createTitleSchema.safeParse({ ...validData, userRating: 5 })
    expect(result.success).toBe(true)
  })

  it('rejects userRating below 1', () => {
    const result = createTitleSchema.safeParse({ ...validData, userRating: 0 })
    expect(result.success).toBe(false)
  })

  it('rejects userRating above 10', () => {
    const result = createTitleSchema.safeParse({ ...validData, userRating: 11 })
    expect(result.success).toBe(false)
  })

  it('accepts null userRating', () => {
    const result = createTitleSchema.safeParse({ ...validData, userRating: null })
    expect(result.success).toBe(true)
  })

  it('defaults seenStatus to not_seen', () => {
    const result = createTitleSchema.safeParse(validData)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.seenStatus).toBe('not_seen')
    }
  })

  it('accepts seen status values', () => {
    const seen = createTitleSchema.safeParse({ ...validData, seenStatus: 'seen' })
    expect(seen.success).toBe(true)
    const notSeen = createTitleSchema.safeParse({ ...validData, seenStatus: 'not_seen' })
    expect(notSeen.success).toBe(true)
  })

  it('rejects invalid seen status', () => {
    const result = createTitleSchema.safeParse({ ...validData, seenStatus: 'maybe' })
    expect(result.success).toBe(false)
  })
})

describe('updateUserTitleStateSchema', () => {
  const validData = {
    userRating: 7,
    seenStatus: 'seen'
  }

  it('accepts valid update data', () => {
    const result = updateUserTitleStateSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  it('accepts partial update with only rating', () => {
    const result = updateUserTitleStateSchema.safeParse({ userRating: 8 })
    expect(result.success).toBe(true)
  })

  it('accepts partial update with only seenStatus', () => {
    const result = updateUserTitleStateSchema.safeParse({ seenStatus: 'not_seen' })
    expect(result.success).toBe(true)
  })

  it('accepts empty object (no updates)', () => {
    const result = updateUserTitleStateSchema.safeParse({})
    expect(result.success).toBe(true)
  })

  it('rejects rating below 1', () => {
    const result = updateUserTitleStateSchema.safeParse({ userRating: 0 })
    expect(result.success).toBe(false)
  })

  it('rejects rating above 10', () => {
    const result = updateUserTitleStateSchema.safeParse({ userRating: 11 })
    expect(result.success).toBe(false)
  })

  it('accepts null rating (clear rating)', () => {
    const result = updateUserTitleStateSchema.safeParse({ userRating: null })
    expect(result.success).toBe(true)
  })

  it('rejects invalid seen status', () => {
    const result = updateUserTitleStateSchema.safeParse({ seenStatus: 'invalid' })
    expect(result.success).toBe(false)
  })
})

describe('updateTitleMetadataSchema', () => {
  it('accepts valid metadata update', () => {
    const result = updateTitleMetadataSchema.safeParse({
      title: 'New Title',
      description: 'A description',
      posterUrl: 'https://example.com/poster.jpg',
      backdropUrl: 'https://example.com/backdrop.jpg',
      genres: ['Action', 'Drama'],
      languages: ['English']
    })
    expect(result.success).toBe(true)
  })

  it('accepts partial metadata update', () => {
    const result = updateTitleMetadataSchema.safeParse({ title: 'Just Title' })
    expect(result.success).toBe(true)
  })

  it('accepts nullable poster/backdrop', () => {
    const result = updateTitleMetadataSchema.safeParse({
      posterUrl: null,
      backdropUrl: null
    })
    expect(result.success).toBe(true)
  })

  it('rejects empty title', () => {
    const result = updateTitleMetadataSchema.safeParse({ title: '   ' })
    expect(result.success).toBe(false)
  })

  it('rejects title exceeding 200 characters', () => {
    const result = updateTitleMetadataSchema.safeParse({ title: 'a'.repeat(201) })
    expect(result.success).toBe(false)
  })

  it('rejects invalid poster URL', () => {
    const result = updateTitleMetadataSchema.safeParse({ posterUrl: 'not-a-url' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid backdrop URL', () => {
    const result = updateTitleMetadataSchema.safeParse({ backdropUrl: 'not-a-url' })
    expect(result.success).toBe(false)
  })
})
