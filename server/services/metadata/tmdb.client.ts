import type { MetadataCandidate, NormalizedMetadata } from './metadata.types'

const BASE_URL = 'https://api.themoviedb.org/3'

function getConfig() {
  return useRuntimeConfig()
}

function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]/g, '').trim()
}

export async function searchTmdb(query: string, category: 'movie' | 'series'): Promise<MetadataCandidate[]> {
  const config = getConfig()
  const apiKey = config.tmdbApiKey
  if (!apiKey) throw new Error('TMDB_API_KEY not configured')

  const endpoint = category === 'movie' ? 'search/movie' : 'search/tv'
  const url = `${BASE_URL}/${endpoint}?query=${encodeURIComponent(query)}&language=en-US&page=1`

  const res = await $fetch<{ results: any[] }>(url, {
    headers: { Authorization: `Bearer ${apiKey}` }
  })

  return (res.results || []).slice(0, 10).map((item: any) => ({
    provider: 'tmdb' as const,
    externalProviderId: String(item.id),
    category,
    title: category === 'movie' ? item.title : item.name,
    originalTitle: category === 'movie' ? item.original_title : item.original_name,
    description: item.overview || null,
    posterUrl: item.poster_path ? `https://image.tmdb.org/t/p/w342${item.poster_path}` : null,
    releaseDate: category === 'movie' ? item.release_date : item.first_air_date,
    releaseYear: category === 'movie'
      ? (item.release_date ? new Date(item.release_date).getFullYear() : null)
      : (item.first_air_date ? new Date(item.first_air_date).getFullYear() : null),
    providerRating: item.vote_average || null,
    providerRatingSource: 'TMDB'
  }))
}

export async function resolveTmdb(externalProviderId: string, category: 'movie' | 'series'): Promise<NormalizedMetadata> {
  const config = getConfig()
  const apiKey = config.tmdbApiKey
  if (!apiKey) throw new Error('TMDB_API_KEY not configured')

  const endpoint = category === 'movie' ? 'movie' : 'tv'
  const url = `${BASE_URL}/${endpoint}/${externalProviderId}?language=en-US&append_to_response=external_ids,credits`

  const data = await $fetch<any>(url, {
    headers: { Authorization: `Bearer ${apiKey}` }
  })

  const title = category === 'movie' ? data.title : data.name
  const originalTitle = category === 'movie' ? data.original_title : data.original_name
  const releaseDate = category === 'movie' ? data.release_date : data.first_air_date

  return {
    provider: 'tmdb',
    externalProviderId: String(data.id),
    category,
    title,
    originalTitle: originalTitle || null,
    normalizedTitle: normalizeTitle(title),
    description: data.overview || null,
    posterUrl: data.poster_path ? `https://image.tmdb.org/t/p/w342${data.poster_path}` : null,
    backdropUrl: data.backdrop_path ? `https://image.tmdb.org/t/p/w1280${data.backdrop_path}` : null,
    releaseDate: releaseDate || null,
    releaseYear: releaseDate ? new Date(releaseDate).getFullYear() : null,
    genres: (data.genres || []).map((g: any) => g.name),
    languages: data.spoken_languages ? data.spoken_languages.map((l: any) => l.english_name) : [],
    runtimeMinutes: category === 'movie' ? data.runtime : null,
    episodeCount: category === 'series' ? data.number_of_episodes : null,
    seasonCount: category === 'series' ? data.number_of_seasons : null,
    imdbId: data.external_ids?.imdb_id || null,
    tmdbId: String(data.id),
    anilistId: null,
    malId: null,
    imdbRating: null,
    rottenTomatoesRating: null,
    myAnimeListRating: null,
    metacriticRating: null
  }
}
