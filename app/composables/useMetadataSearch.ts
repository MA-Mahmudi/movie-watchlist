import type { WatchCategory } from '~/shared/types/title'
import type { MetadataCandidate } from '~/shared/types/metadata'

export const useMetadataSearch = () => {
  const results = ref<MetadataCandidate[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function search(category: WatchCategory, query: string) {
    loading.value = true
    error.value = null
    results.value = []

    try {
      const data = await $fetch<{ results: MetadataCandidate[] }>(
        `/api/metadata/search?category=${category}&q=${encodeURIComponent(query)}`
      )
      results.value = data.results
    } catch (err: any) {
      error.value = err.message || 'Search failed'
    } finally {
      loading.value = false
    }
  }

  return { results, loading, error, search }
}
