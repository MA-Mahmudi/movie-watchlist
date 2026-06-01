import type { MetadataCandidate, NormalizedMetadata } from './metadata.types'
import type { WatchCategory, MetadataProvider } from '../../../shared/types/title'
import { searchTmdb, resolveTmdb } from './tmdb.client'
import { searchAnilist, resolveAnilist } from './anilist.client'
import { searchJikan, resolveJikan } from './jikan.client'

export async function searchMetadata(category: WatchCategory, query: string): Promise<MetadataCandidate[]> {
  if (category === 'movie') {
    return searchTmdb(query, 'movie')
  }
  if (category === 'series') {
    return searchTmdb(query, 'series')
  }
  if (category === 'anime') {
    const [anilistRes, jikanRes] = await Promise.allSettled([
      searchAnilist(query),
      searchJikan(query)
    ])
    const results: MetadataCandidate[] = []
    if (anilistRes.status === 'fulfilled') results.push(...anilistRes.value)
    if (jikanRes.status === 'fulfilled') results.push(...jikanRes.value)
    return results
  }
  return []
}

export async function resolveMetadata(
  provider: MetadataProvider,
  externalProviderId: string,
  category: WatchCategory
): Promise<NormalizedMetadata> {
  if (provider === 'tmdb') {
    return resolveTmdb(externalProviderId, category as 'movie' | 'series')
  }
  if (provider === 'anilist') {
    return resolveAnilist(externalProviderId)
  }
  if (provider === 'jikan') {
    return resolveJikan(externalProviderId)
  }
  throw new Error(`Unsupported provider: ${provider}`)
}
