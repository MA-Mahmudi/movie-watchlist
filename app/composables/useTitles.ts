import type { WatchCategory, SeenStatus } from '~/shared/types/title'

export interface WatchTitleResponse {
  id: string
  category: string
  title: string
  originalTitle: string | null
  description: string | null
  posterUrl: string | null
  backdropUrl: string | null
  releaseDate: string | null
  releaseYear: number | null
  genres: string[]
  languages: string[]
  runtimeMinutes: number | null
  episodeCount: number | null
  seasonCount: number | null
  metadataProvider: string
  externalProviderId: string | null
  imdbId: string | null
  tmdbId: string | null
  anilistId: string | null
  malId: string | null
  imdbRating: number | null
  rottenTomatoesRating: number | null
  myAnimeListRating: number | null
  metacriticRating: number | null
  averageUserRating: number | null
  userRatingCount: number
  currentUserRating: number | null
  currentUserSeenStatus: string | null
  currentUserHasSaved: boolean
  metadataFetchedAt: string | null
  createdByUserId: string
  createdAt: string
  updatedAt: string
}

interface ListTitlesResponse {
  titles: WatchTitleResponse[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export const useTitles = () => {
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function list(params: {
    category?: WatchCategory
    search?: string
    seenStatus?: SeenStatus
    page?: number
    limit?: number
  } = {}): Promise<ListTitlesResponse> {
    loading.value = true
    error.value = null
    try {
      const query = new URLSearchParams()
      if (params.category) query.set('category', params.category)
      if (params.search) query.set('search', params.search)
      if (params.seenStatus) query.set('seenStatus', params.seenStatus)
      if (params.page) query.set('page', String(params.page))
      if (params.limit) query.set('limit', String(params.limit))

      const data = await $fetch<ListTitlesResponse>(`/api/titles?${query.toString()}`)
      return data
    } catch (err: any) {
      error.value = err.message || 'Failed to load titles'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function create(params: {
    category: WatchCategory
    provider: string
    externalProviderId: string
    userRating?: number | null
    seenStatus?: SeenStatus
  }) {
    loading.value = true
    error.value = null
    try {
      const data = await $fetch<WatchTitleResponse>('/api/titles', {
        method: 'POST',
        body: params
      })
      return data
    } catch (err: any) {
      error.value = err.message || 'Failed to create title'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateState(titleId: string, params: {
    userRating?: number | null
    seenStatus?: SeenStatus
  }) {
    loading.value = true
    error.value = null
    try {
      const data = await $fetch<WatchTitleResponse>(`/api/titles/${titleId}/state`, {
        method: 'PATCH',
        body: params
      })
      return data
    } catch (err: any) {
      error.value = err.message || 'Failed to update state'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function removeState(titleId: string) {
    loading.value = true
    error.value = null
    try {
      await $fetch(`/api/titles/${titleId}/state`, { method: 'DELETE' })
    } catch (err: any) {
      error.value = err.message || 'Failed to remove title'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function deleteTitle(titleId: string) {
    loading.value = true
    error.value = null
    try {
      await $fetch(`/api/titles/${titleId}`, { method: 'DELETE' })
    } catch (err: any) {
      error.value = err.message || 'Failed to delete title'
      throw err
    } finally {
      loading.value = false
    }
  }

  return { loading, error, list, create, updateState, removeState, deleteTitle }
}
