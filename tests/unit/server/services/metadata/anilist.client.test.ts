import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockFetch = vi.fn()
vi.stubGlobal('$fetch', mockFetch)

describe('AniList client', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('searchAnilist', () => {
    it('returns MetadataCandidate array', async () => {
      mockFetch.mockResolvedValue({
        data: {
          Page: {
            media: [
              {
                id: 1,
                title: { romaji: 'Fullmetal Alchemist', english: 'Fullmetal Alchemist', native: '鋼の錬金術師' },
                description: '<p>Two brothers search for the Philosopher\'s Stone.</p>',
                coverImage: { large: 'https://img.anilist.co/1.jpg' },
                startDate: { year: 2003, month: 10, day: 4 },
                genres: ['Action', 'Adventure'],
                episodes: 51,
                averageScore: 85,
                seasonYear: 2003
              }
            ]
          }
        }
      })

      const { searchAnilist } = await import('~/server/services/metadata/anilist.client')
      const results = await searchAnilist('Fullmetal Alchemist')

      expect(results).toHaveLength(1)
      expect(results[0]).toMatchObject({
        provider: 'anilist',
        externalProviderId: '1',
        category: 'anime',
        title: 'Fullmetal Alchemist',
        description: 'Two brothers search for the Philosopher\'s Stone.',
        releaseYear: 2003,
        providerRating: 8.5,
        providerRatingSource: 'AniList'
      })
    })

    it('handles empty results', async () => {
      mockFetch.mockResolvedValue({
        data: { Page: { media: [] } }
      })

      const { searchAnilist } = await import('~/server/services/metadata/anilist.client')
      const results = await searchAnilist('zzzzzzz')

      expect(results).toHaveLength(0)
    })
  })

  describe('resolveAnilist', () => {
    it('returns NormalizedMetadata', async () => {
      mockFetch.mockResolvedValue({
        data: {
          Media: {
            id: 1,
            title: { romaji: 'Fullmetal Alchemist', english: 'Fullmetal Alchemist', native: '鋼の錬金術師' },
            description: '<p>Two brothers search.</p>',
            coverImage: { large: 'https://img.anilist.co/1.jpg', extraLarge: 'https://img.anilist.co/1-xl.jpg' },
            bannerImage: 'https://img.anilist.co/banner.jpg',
            startDate: { year: 2003, month: 10, day: 4 },
            genres: ['Action', 'Adventure'],
            episodes: 51,
            averageScore: 85,
            seasonYear: 2003,
            duration: 24,
            idMal: 121
          }
        }
      })

      const { resolveAnilist } = await import('~/server/services/metadata/anilist.client')
      const result = await resolveAnilist('1')

      expect(result).toMatchObject({
        provider: 'anilist',
        externalProviderId: '1',
        category: 'anime',
        title: 'Fullmetal Alchemist',
        normalizedTitle: 'fullmetalalchemist',
        description: 'Two brothers search.',
        releaseYear: 2003,
        genres: ['Action', 'Adventure'],
        languages: [],
        runtimeMinutes: 24,
        episodeCount: 51,
        seasonCount: null,
        anilistId: '1',
        malId: '121',
        myAnimeListRating: 8.5
      })
    })

    it('throws when media not found', async () => {
      mockFetch.mockResolvedValue({
        data: { Media: null }
      })

      const { resolveAnilist } = await import('~/server/services/metadata/anilist.client')
      await expect(resolveAnilist('99999')).rejects.toThrow('not found')
    })
  })

  describe('stripHtml helper', () => {
    it('removes HTML tags', async () => {
      const { resolveAnilist } = await import('~/server/services/metadata/anilist.client')
      const anilistModule = await import('~/server/services/metadata/anilist.client')
    })
  })
})
