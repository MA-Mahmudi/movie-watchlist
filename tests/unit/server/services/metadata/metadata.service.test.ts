import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { MetadataCandidate } from '~/shared/types/metadata'

vi.mock('~/server/services/metadata/tmdb.client', () => ({
  searchTmdb: vi.fn(),
  resolveTmdb: vi.fn()
}))

vi.mock('~/server/services/metadata/anilist.client', () => ({
  searchAnilist: vi.fn(),
  resolveAnilist: vi.fn()
}))

vi.mock('~/server/services/metadata/jikan.client', () => ({
  searchJikan: vi.fn(),
  resolveJikan: vi.fn()
}))

describe('metadata.service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('searchMetadata', () => {
    it('routes movie search to TMDB', async () => {
      const { searchTmdb } = await import('~/server/services/metadata/tmdb.client')
      const mockResults: MetadataCandidate[] = [{
        provider: 'tmdb', externalProviderId: '550', category: 'movie',
        title: 'Fight Club', originalTitle: null, description: null,
        posterUrl: null, releaseDate: null, releaseYear: null,
        providerRating: null, providerRatingSource: null
      }]
      vi.mocked(searchTmdb).mockResolvedValue(mockResults)

      const { searchMetadata } = await import('~/server/services/metadata/metadata.service')
      const results = await searchMetadata('movie', 'Fight Club')

      expect(searchTmdb).toHaveBeenCalledWith('Fight Club', 'movie')
      expect(results).toEqual(mockResults)
    })

    it('routes series search to TMDB with series type', async () => {
      const { searchTmdb } = await import('~/server/services/metadata/tmdb.client')
      vi.mocked(searchTmdb).mockResolvedValue([])

      const { searchMetadata } = await import('~/server/services/metadata/metadata.service')
      await searchMetadata('series', 'Breaking Bad')

      expect(searchTmdb).toHaveBeenCalledWith('Breaking Bad', 'series')
    })

    it('routes anime search to both AniList and Jikan', async () => {
      const { searchAnilist } = await import('~/server/services/metadata/anilist.client')
      const { searchJikan } = await import('~/server/services/metadata/jikan.client')
      vi.mocked(searchAnilist).mockResolvedValue([{ provider: 'anilist', externalProviderId: '1' }] as any)
      vi.mocked(searchJikan).mockResolvedValue([{ provider: 'jikan', externalProviderId: '2' }] as any)

      const { searchMetadata } = await import('~/server/services/metadata/metadata.service')
      const results = await searchMetadata('anime', 'Naruto')

      expect(searchAnilist).toHaveBeenCalledWith('Naruto')
      expect(searchJikan).toHaveBeenCalledWith('Naruto')
      expect(results).toHaveLength(2)
    })

    it('returns partial results when one provider fails', async () => {
      const { searchAnilist } = await import('~/server/services/metadata/anilist.client')
      const { searchJikan } = await import('~/server/services/metadata/jikan.client')
      vi.mocked(searchAnilist).mockRejectedValue(new Error('API error'))
      vi.mocked(searchJikan).mockResolvedValue([{ provider: 'jikan', externalProviderId: '2' }] as any)

      const { searchMetadata } = await import('~/server/services/metadata/metadata.service')
      const results = await searchMetadata('anime', 'Naruto')

      expect(results).toHaveLength(1)
      expect(results[0].provider).toBe('jikan')
    })
  })

  describe('resolveMetadata', () => {
    it('routes TMDB resolve to resolveTmdb', async () => {
      const { resolveTmdb } = await import('~/server/services/metadata/tmdb.client')
      vi.mocked(resolveTmdb).mockResolvedValue({ provider: 'tmdb' } as any)

      const { resolveMetadata } = await import('~/server/services/metadata/metadata.service')
      const result = await resolveMetadata('tmdb', '550', 'movie')

      expect(resolveTmdb).toHaveBeenCalledWith('550', 'movie')
      expect(result.provider).toBe('tmdb')
    })

    it('routes AniList resolve to resolveAnilist', async () => {
      const { resolveAnilist } = await import('~/server/services/metadata/anilist.client')
      vi.mocked(resolveAnilist).mockResolvedValue({ provider: 'anilist' } as any)

      const { resolveMetadata } = await import('~/server/services/metadata/metadata.service')
      const result = await resolveMetadata('anilist', '1', 'anime')

      expect(resolveAnilist).toHaveBeenCalledWith('1')
      expect(result.provider).toBe('anilist')
    })

    it('routes Jikan resolve to resolveJikan', async () => {
      const { resolveJikan } = await import('~/server/services/metadata/jikan.client')
      vi.mocked(resolveJikan).mockResolvedValue({ provider: 'jikan' } as any)

      const { resolveMetadata } = await import('~/server/services/metadata/metadata.service')
      const result = await resolveMetadata('jikan', '1', 'anime')

      expect(resolveJikan).toHaveBeenCalledWith('1')
      expect(result.provider).toBe('jikan')
    })

    it('throws for unsupported provider', async () => {
      const { resolveMetadata } = await import('~/server/services/metadata/metadata.service')
      await expect(resolveMetadata('manual', '1', 'movie')).rejects.toThrow('Unsupported provider')
    })
  })
})
