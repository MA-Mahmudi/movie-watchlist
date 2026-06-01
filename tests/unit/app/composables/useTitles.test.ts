// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockFetch = vi.fn()
vi.stubGlobal('$fetch', mockFetch)

describe('useTitles', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('list builds query params and fetches', async () => {
    const mockResponse = {
      titles: [{ id: '1', title: 'Test' }],
      total: 1, page: 1, limit: 20, totalPages: 1
    }
    mockFetch.mockResolvedValue(mockResponse)

    const { useTitles } = await import('~/app/composables/useTitles')
    const titles = useTitles()
    const result = await titles.list({ category: 'movie', search: 'test', page: 1, limit: 20 })

    expect(result).toEqual(mockResponse)
    expect(mockFetch).toHaveBeenCalledWith('/api/titles?category=movie&search=test&page=1&limit=20')
    expect(titles.loading.value).toBe(false)
  })

  it('list omits undefined params', async () => {
    mockFetch.mockResolvedValue({ titles: [], total: 0, page: 1, limit: 20, totalPages: 0 })

    const { useTitles } = await import('~/app/composables/useTitles')
    const titles = useTitles()
    await titles.list()

    expect(mockFetch).toHaveBeenCalledWith('/api/titles?')
  })

  it('create POSTs to /api/titles', async () => {
    const mockTitle = { id: '1', title: 'Fight Club', category: 'movie' }
    mockFetch.mockResolvedValue(mockTitle)

    const { useTitles } = await import('~/app/composables/useTitles')
    const titles = useTitles()
    const result = await titles.create({
      category: 'movie',
      provider: 'tmdb',
      externalProviderId: '550',
      userRating: 8,
      seenStatus: 'seen'
    })

    expect(result).toEqual(mockTitle)
    expect(mockFetch).toHaveBeenCalledWith('/api/titles', {
      method: 'POST',
      body: { category: 'movie', provider: 'tmdb', externalProviderId: '550', userRating: 8, seenStatus: 'seen' }
    })
  })

  it('updateState PATCHes to /api/titles/:id/state', async () => {
    mockFetch.mockResolvedValue({ id: '1', title: 'Test' })

    const { useTitles } = await import('~/app/composables/useTitles')
    const titles = useTitles()
    await titles.updateState('title-1', { userRating: 7 })

    expect(mockFetch).toHaveBeenCalledWith('/api/titles/title-1/state', {
      method: 'PATCH',
      body: { userRating: 7 }
    })
  })

  it('removeState DELETEs /api/titles/:id/state', async () => {
    mockFetch.mockResolvedValue(undefined)

    const { useTitles } = await import('~/app/composables/useTitles')
    const titles = useTitles()
    await titles.removeState('title-1')

    expect(mockFetch).toHaveBeenCalledWith('/api/titles/title-1/state', { method: 'DELETE' })
  })

  it('deleteTitle DELETEs /api/titles/:id', async () => {
    mockFetch.mockResolvedValue(undefined)

    const { useTitles } = await import('~/app/composables/useTitles')
    const titles = useTitles()
    await titles.deleteTitle('title-1')

    expect(mockFetch).toHaveBeenCalledWith('/api/titles/title-1', { method: 'DELETE' })
  })

  it('sets error on failure', async () => {
    mockFetch.mockRejectedValue(new Error('API error'))

    const { useTitles } = await import('~/app/composables/useTitles')
    const titles = useTitles()

    await expect(titles.list()).rejects.toThrow('API error')
    expect(titles.error.value).toBe('API error')
  })
})
