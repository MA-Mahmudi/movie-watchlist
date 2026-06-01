import type { MetadataCandidate, NormalizedMetadata } from './metadata.types'

const API_URL = 'https://graphql.anilist.co'

const SEARCH_QUERY = `
query ($search: String, $page: Int) {
  Page(page: $page, perPage: 10) {
    media(search: $search, type: ANIME) {
      id
      title {
        romaji
        english
        native
      }
      description
      coverImage {
        large
        extraLarge
      }
      bannerImage
      startDate { year month day }
      genres
      episodes
      averageScore
      seasonYear
      studios { nodes { name } }
      externalLinks { url site }
      idMal
    }
  }
}`

const RESOLVE_QUERY = `
query ($id: Int) {
  Media(id: $id, type: ANIME) {
    id
    title {
      romaji
      english
      native
    }
    description
    coverImage { large extraLarge }
    bannerImage
    startDate { year month day }
    genres
    episodes
    averageScore
    seasonYear
    studios { nodes { name } }
    externalLinks { url site }
    idMal
    duration
  }
}`

function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]/g, '').trim()
}

export async function searchAnilist(query: string): Promise<MetadataCandidate[]> {
  const res = await $fetch<{ data: { Page: { media: any[] } } }>(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: SEARCH_QUERY, variables: { search: query, page: 1 } })
  })

  const media = res.data?.Page?.media || []
  return media.map((item: any) => {
    const title = item.title?.english || item.title?.romaji || 'Unknown'
    const startDate = item.startDate
    const releaseDate = startDate ? `${startDate.year}-${String(startDate.month || 1).padStart(2, '0')}-${String(startDate.day || 1).padStart(2, '0')}` : null

    return {
      provider: 'anilist' as const,
      externalProviderId: String(item.id),
      category: 'anime' as const,
      title,
      originalTitle: item.title?.native || null,
      description: item.description ? stripHtml(item.description) : null,
      posterUrl: item.coverImage?.large || null,
      releaseDate,
      releaseYear: item.seasonYear || (startDate?.year) || null,
      providerRating: item.averageScore ? item.averageScore / 10 : null,
      providerRatingSource: 'AniList'
    }
  })
}

export async function resolveAnilist(externalProviderId: string): Promise<NormalizedMetadata> {
  const res = await $fetch<{ data: { Media: any } }>(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: RESOLVE_QUERY, variables: { id: Number(externalProviderId) } })
  })

  const item = res.data?.Media
  if (!item) throw new Error('AniList media not found')

  const title = item.title?.english || item.title?.romaji || 'Unknown'
  const startDate = item.startDate
  const releaseDate = startDate ? `${startDate.year}-${String(startDate.month || 1).padStart(2, '0')}-${String(startDate.day || 1).padStart(2, '0')}` : null

  return {
    provider: 'anilist',
    externalProviderId: String(item.id),
    category: 'anime',
    title,
    originalTitle: item.title?.native || null,
    normalizedTitle: normalizeTitle(title),
    description: item.description ? stripHtml(item.description) : null,
    posterUrl: item.coverImage?.large || null,
    backdropUrl: item.bannerImage || null,
    releaseDate: releaseDate || null,
    releaseYear: item.seasonYear || (startDate?.year) || null,
    genres: item.genres || [],
    languages: [],
    runtimeMinutes: item.duration || null,
    episodeCount: item.episodes || null,
    seasonCount: null,
    imdbId: null,
    tmdbId: null,
    anilistId: String(item.id),
    malId: item.idMal ? String(item.idMal) : null,
    imdbRating: null,
    rottenTomatoesRating: null,
    myAnimeListRating: item.averageScore ? item.averageScore / 10 : null,
    metacriticRating: null
  }
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim()
}
