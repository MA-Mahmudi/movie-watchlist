import type { MetadataCandidate, NormalizedMetadata } from './metadata.types'

const BASE_URL = 'https://api.jikan.moe/v4'

function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]/g, '').trim()
}

async function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export async function searchJikan(query: string): Promise<MetadataCandidate[]> {
  await delay(350)
  const url = `${BASE_URL}/anime?q=${encodeURIComponent(query)}&limit=10&sfw=true`

  const res = await $fetch<{ data: any[] }>(url)
  const data = res.data || []

  return data.map((item: any) => ({
    provider: 'jikan' as const,
    externalProviderId: String(item.mal_id),
    category: 'anime' as const,
    title: item.title_english || item.title || 'Unknown',
    originalTitle: item.title_japanese || null,
    description: item.synopsis || null,
    posterUrl: item.images?.jpg?.large_image_url || null,
    releaseDate: item.aired?.from ? item.aired.from.split('T')[0] : null,
    releaseYear: item.year || null,
    providerRating: item.score || null,
    providerRatingSource: 'MyAnimeList'
  }))
}

export async function resolveJikan(externalProviderId: string): Promise<NormalizedMetadata> {
  await delay(350)
  const url = `${BASE_URL}/anime/${externalProviderId}/full`

  const res = await $fetch<{ data: any }>(url)
  const item = res.data
  if (!item) throw new Error('Jikan anime not found')

  const title = item.title_english || item.title || 'Unknown'
  const releaseDate = item.aired?.from ? item.aired.from.split('T')[0] : null

  return {
    provider: 'jikan',
    externalProviderId: String(item.mal_id),
    category: 'anime',
    title,
    originalTitle: item.title_japanese || null,
    normalizedTitle: normalizeTitle(title),
    description: item.synopsis || null,
    posterUrl: item.images?.jpg?.large_image_url || null,
    backdropUrl: item.images?.jpg?.large_image_url || null,
    releaseDate: releaseDate || null,
    releaseYear: item.year || null,
    genres: (item.genres || []).map((g: any) => g.name),
    languages: [],
    runtimeMinutes: item.duration ? parseDuration(item.duration) : null,
    episodeCount: item.episodes || null,
    seasonCount: null,
    imdbId: null,
    tmdbId: null,
    anilistId: null,
    malId: String(item.mal_id),
    imdbRating: null,
    rottenTomatoesRating: null,
    myAnimeListRating: item.score || null,
    metacriticRating: null
  }
}

function parseDuration(duration: string): number | null {
  const match = duration.match(/(\d+)\s*min/)
  return match ? parseInt(match[1]) : null
}
