// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockFetch = vi.fn()
vi.stubGlobal('$fetch', mockFetch)

describe('useMetadataSearch', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('search fetches correct URL and sets results', async () => {
    const mockResults = { results: [{ provider: 'tmdb', externalProviderId: '550', title: 'Fight Club' }] }
    mockFetch.mockResolvedValue(mockResults)

    const { useMetadataSearch } = await import('~/app/composables/useMetadataSearch')
    const search = useMetadataSearch()

    expect(search.results.value).toEqual([])
    expect(search.loading.value).toBe(false)
    expect(search.error.value).toBeNull()

    await search.search('movie', 'Fight Club')

    expect(mockFetch).toHaveBeenCalledWith('/api/metadata/search?category=movie&q=Fight%20Club')
    expect(search.results.value).toEqual(mockResults.results)
    expect(search.loading.value).toBe(false)
  })

  it('search handles error and sets error state', async () => {
    mockFetch.mockRejectedValue(new Error('Search failed'))

    const { useMetadataSearch } = await import('~/app/composables/useMetadataSearch')
    const search = useMetadataSearch()
    await search.search('movie', 'bad')

    expect(search.error.value).toBe('Search failed')
    expect(search.results.value).toEqual([])
    expect(search.loading.value).toBe(false)
  })
})
