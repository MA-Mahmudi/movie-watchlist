import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { Mock } from 'vitest'

const mockFetch = vi.fn()

vi.stubGlobal('$fetch', mockFetch)

describe('TMDB client', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('searchTmdb', () => {
    it('returns MetadataCandidate array for movie search', async () => {
      mockFetch.mockResolvedValue({
        results: [
          {
            id: 550,
            title: 'Fight Club',
            original_title: 'Fight Club',
            overview: 'A ticking time bomb.',
            poster_path: '/poster.jpg',
            release_date: '1999-10-15',
            vote_average: 8.4
          }
        ]
      })

      const { searchTmdb } = await import('~/server/services/metadata/tmdb.client')
      const results = await searchTmdb('Fight Club', 'movie')

      expect(results).toHaveLength(1)
      expect(results[0]).toMatchObject({
        provider: 'tmdb',
        externalProviderId: '550',
        category: 'movie',
        title: 'Fight Club',
        releaseYear: 1999,
        providerRating: 8.4,
        providerRatingSource: 'TMDB'
      })
      expect(results[0].posterUrl).toContain('image.tmdb.org')
    })

    it('returns MetadataCandidate array for series search', async () => {
      mockFetch.mockResolvedValue({
        results: [
          {
            id: 1396,
            name: 'Breaking Bad',
            original_name: 'Breaking Bad',
            overview: 'A high school chemistry teacher.',
            poster_path: '/poster.jpg',
            first_air_date: '2008-01-20',
            vote_average: 8.9
          }
        ]
      })

      const { searchTmdb } = await import('~/server/services/metadata/tmdb.client')
      const results = await searchTmdb('Breaking Bad', 'series')

      expect(results).toHaveLength(1)
      expect(results[0]).toMatchObject({
        provider: 'tmdb',
        category: 'series',
        title: 'Breaking Bad',
        releaseYear: 2008,
        providerRating: 8.9
      })
    })

    it('handles empty results', async () => {
      mockFetch.mockResolvedValue({ results: [] })

      const { searchTmdb } = await import('~/server/services/metadata/tmdb.client')
      const results = await searchTmdb('zzzzzzzxxxxxx', 'movie')

      expect(results).toHaveLength(0)
    })

    it('handles missing API key', async () => {
      const originalConfig = useRuntimeConfig()
      vi.stubGlobal('useRuntimeConfig', () => ({ tmdbApiKey: '' }))

      const { searchTmdb } = await import('~/server/services/metadata/tmdb.client')
      await expect(searchTmdb('test', 'movie')).rejects.toThrow('TMDB_API_KEY')

      vi.stubGlobal('useRuntimeConfig', () => originalConfig)
    })
  })

  describe('resolveTmdb', () => {
    it('returns NormalizedMetadata for movie', async () => {
      mockFetch.mockResolvedValue({
        id: 550,
        title: 'Fight Club',
        original_title: 'Fight Club',
        overview: 'A ticking time bomb.',
        poster_path: '/poster.jpg',
        backdrop_path: '/backdrop.jpg',
        release_date: '1999-10-15',
        genres: [{ name: 'Drama' }],
        spoken_languages: [{ english_name: 'English' }],
        runtime: 139,
        external_ids: { imdb_id: 'tt0137523' }
      })

      const { resolveTmdb } = await import('~/server/services/metadata/tmdb.client')
      const result = await resolveTmdb('550', 'movie')

      expect(result).toMatchObject({
        provider: 'tmdb',
        externalProviderId: '550',
        category: 'movie',
        title: 'Fight Club',
        normalizedTitle: 'fightclub',
        description: 'A ticking time bomb.',
        releaseYear: 1999,
        genres: ['Drama'],
        languages: ['English'],
        runtimeMinutes: 139,
        episodeCount: null,
        seasonCount: null,
        imdbId: 'tt0137523',
        tmdbId: '550',
        anilistId: null,
        malId: null
      })
    })

    it('returns NormalizedMetadata for series', async () => {
      mockFetch.mockResolvedValue({
        id: 1396,
        name: 'Breaking Bad',
        original_name: 'Breaking Bad',
        overview: 'A chemistry teacher.',
        poster_path: '/poster.jpg',
        backdrop_path: '/backdrop.jpg',
        first_air_date: '2008-01-20',
        genres: [{ name: 'Crime' }],
        spoken_languages: [{ english_name: 'English' }],
        number_of_episodes: 62,
        number_of_seasons: 5,
        external_ids: { imdb_id: 'tt0903747' }
      })

      const { resolveTmdb } = await import('~/server/services/metadata/tmdb.client')
      const result = await resolveTmdb('1396', 'series')

      expect(result).toMatchObject({
        provider: 'tmdb',
        category: 'series',
        title: 'Breaking Bad',
        normalizedTitle: 'breakingbad',
        episodeCount: 62,
        seasonCount: 5,
        runtimeMinutes: null,
        tmdbId: '1396'
      })
    })

    it('handles null fields gracefully', async () => {
      mockFetch.mockResolvedValue({
        id: 1,
        title: 'Test',
        original_title: null,
        overview: null,
        poster_path: null,
        backdrop_path: null,
        release_date: null,
        genres: [],
        spoken_languages: [],
        external_ids: {}
      })

      const { resolveTmdb } = await import('~/server/services/metadata/tmdb.client')
      const result = await resolveTmdb('1', 'movie')

      expect(result.originalTitle).toBeNull()
      expect(result.description).toBeNull()
      expect(result.posterUrl).toBeNull()
      expect(result.releaseDate).toBeNull()
      expect(result.releaseYear).toBeNull()
      expect(result.genres).toEqual([])
      expect(result.languages).toEqual([])
    })
  })
})
