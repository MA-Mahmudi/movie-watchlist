import type { MetadataProvider, WatchCategory } from '../../../shared/types/title'
import type { MetadataCandidate } from '../../../shared/types/metadata'

export interface NormalizedMetadata {
  provider: MetadataProvider
  externalProviderId: string
  category: WatchCategory
  title: string
  originalTitle: string | null
  normalizedTitle: string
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
  imdbId: string | null
  tmdbId: string | null
  anilistId: string | null
  malId: string | null
  imdbRating: number | null
  rottenTomatoesRating: number | null
  myAnimeListRating: number | null
  metacriticRating: number | null
}

export { type MetadataCandidate, type MetadataProvider, type WatchCategory }
