import { describe, it, expect } from 'vitest'
import { WATCH_CATEGORIES, CATEGORY_LABELS } from '~/shared/constants/watchCategories'

describe('WATCH_CATEGORIES', () => {
  it('contains exactly movie, anime, series', () => {
    expect(WATCH_CATEGORIES).toEqual(['movie', 'anime', 'series'])
  })

  it('contains only string values', () => {
    WATCH_CATEGORIES.forEach(cat => {
      expect(typeof cat).toBe('string')
    })
  })
})

describe('CATEGORY_LABELS', () => {
  it('maps each category to a capitalized label', () => {
    expect(CATEGORY_LABELS.movie).toBe('Movie')
    expect(CATEGORY_LABELS.anime).toBe('Anime')
    expect(CATEGORY_LABELS.series).toBe('Series')
  })

  it('covers all watch categories', () => {
    for (const cat of WATCH_CATEGORIES) {
      expect(CATEGORY_LABELS[cat]).toBeDefined()
    }
  })
})
