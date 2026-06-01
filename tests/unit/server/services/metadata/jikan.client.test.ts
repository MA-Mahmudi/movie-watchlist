import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockFetch = vi.fn()
vi.stubGlobal('$fetch', mockFetch)

describe('Jikan client', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('searchJikan', () => {
    it('returns MetadataCandidate array', async () => {
      mockFetch.mockResolvedValue({
        data: [
          {
            mal_id: 1,
            title_english: 'Fullmetal Alchemist',
            title: 'Fullmetal Alchemist',
            title_japanese: '鋼の錬金術師',
            synopsis: 'Two brothers search.',
            images: { jpg: { large_image_url: 'https://cdn.myanimelist.net/1.jpg' } },
            aired: { from: '2003-10-04T00:00:00+00:00' },
            year: 2003,
            score: 8.5
          }
        ]
      })

      const { searchJikan } = await import('~/server/services/metadata/jikan.client')
      const results = await searchJikan('Fullmetal Alchemist')

      expect(results).toHaveLength(1)
      expect(results[0]).toMatchObject({
        provider: 'jikan',
        externalProviderId: '1',
        category: 'anime',
        title: 'Fullmetal Alchemist',
        description: 'Two brothers search.',
        releaseDate: '2003-10-04',
        releaseYear: 2003,
        providerRating: 8.5,
        providerRatingSource: 'MyAnimeList'
      })
    })

    it('handles empty results', async () => {
      mockFetch.mockResolvedValue({ data: [] })

      const { searchJikan } = await import('~/server/services/metadata/jikan.client')
      const results = await searchJikan('zzzzzzz')

      expect(results).toHaveLength(0)
    })
  })

  describe('resolveJikan', () => {
    it('returns NormalizedMetadata', async () => {
      mockFetch.mockResolvedValue({
        data: {
          mal_id: 1,
          title_english: 'Fullmetal Alchemist',
          title: 'Fullmetal Alchemist',
          title_japanese: '鋼の錬金術師',
          synopsis: 'Two brothers search.',
          images: { jpg: { large_image_url: 'https://cdn.myanimelist.net/1.jpg' } },
          aired: { from: '2003-10-04T00:00:00+00:00' },
          year: 2003,
          genres: [{ name: 'Action' }, { name: 'Adventure' }],
          episodes: 51,
          duration: '24 min per ep',
          score: 8.5
        }
      })

      const { resolveJikan } = await import('~/server/services/metadata/jikan.client')
      const result = await resolveJikan('1')

      expect(result).toMatchObject({
        provider: 'jikan',
        externalProviderId: '1',
        category: 'anime',
        title: 'Fullmetal Alchemist',
        normalizedTitle: 'fullmetalalchemist',
        releaseYear: 2003,
        genres: ['Action', 'Adventure'],
        episodeCount: 51,
        runtimeMinutes: 24,
        malId: '1',
        myAnimeListRating: 8.5
      })
    })

    it('throws when anime not found', async () => {
      mockFetch.mockResolvedValue({ data: null })

      const { resolveJikan } = await import('~/server/services/metadata/jikan.client')
      await expect(resolveJikan('99999')).rejects.toThrow('not found')
    })
  })
})
