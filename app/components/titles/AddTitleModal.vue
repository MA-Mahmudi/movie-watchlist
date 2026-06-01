<template>
  <UModal v-model="isOpen" :overlay="true">
    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold">Add Title</h3>
          <UButton color="gray" variant="ghost" icon="i-heroicons-x-mark" @click="close" />
        </div>
      </template>

      <div class="space-y-4">
        <UFormGroup label="Category">
          <USelect
            v-model="category"
            :options="['movie', 'anime', 'series']"
            @update:model-value="resetSearch"
          />
        </UFormGroup>

        <UFormGroup label="Search">
          <UInput
            v-model="searchQuery"
            placeholder="Search for a title..."
            @keyup.enter="handleSearch"
          />
        </UFormGroup>

        <UButton @click="handleSearch" :loading="searching" block color="gray">
          Search
        </UButton>

        <div v-if="searchResults.length > 0" class="space-y-2 max-h-60 overflow-y-auto">
          <div
            v-for="candidate in searchResults"
            :key="candidate.externalProviderId"
            @click="selectedCandidate = candidate"
            class="flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors"
            :class="selectedCandidate?.externalProviderId === candidate.externalProviderId
              ? 'bg-blue-900/50 border border-blue-700'
              : 'bg-gray-800 hover:bg-gray-750 border border-gray-800'"
          >
            <img v-if="candidate.posterUrl" :src="candidate.posterUrl" alt="" class="w-10 h-14 object-cover rounded" />
            <div>
              <p class="font-medium text-sm">{{ candidate.title }}</p>
              <p class="text-xs text-gray-400">
                {{ candidate.releaseYear || '' }} · {{ candidate.providerRating ? candidate.providerRating + '/10' : '' }}
              </p>
            </div>
          </div>
        </div>

        <div v-if="selectedCandidate && !step2done" class="space-y-4 pt-4 border-t border-gray-800">
          <p class="text-sm font-medium">Selected: {{ selectedCandidate.title }}</p>
          <RatingInput v-model="rating" />
          <SeenStatusToggle v-model="seenStatus" />
          <UButton @click="handleAdd" :loading="adding" block color="primary">
            Add to List
          </UButton>
        </div>

        <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
        <p v-if="added" class="text-green-400 text-sm">Title added successfully!</p>
      </div>
    </UCard>
  </UModal>
</template>

<script setup lang="ts">
import type { WatchCategory } from '~/shared/types/title'
import type { MetadataCandidate } from '~/shared/types/metadata'

const props = defineProps<{
  initialCategory?: WatchCategory
}>()

const emit = defineEmits<{
  close: []
  added: []
}>()

const isOpen = ref(true)
const category = ref<WatchCategory>(props.initialCategory || 'movie')
const searchQuery = ref('')
const searchResults = ref<MetadataCandidate[]>([])
const selectedCandidate = ref<MetadataCandidate | null>(null)
const step2done = ref(false)
const rating = ref<number | null>(null)
const seenStatus = ref<string>('not_seen')
const searching = ref(false)
const adding = ref(false)
const error = ref<string | null>(null)
const added = ref(false)

const { search, results } = useMetadataSearch()
const { create } = useTitles()

function resetSearch() {
  searchResults.value = []
  selectedCandidate.value = null
  step2done.value = false
  added.value = false
  error.value = null
}

async function handleSearch() {
  if (!searchQuery.value || searchQuery.value.length < 2) return
  searching.value = true
  error.value = null
  selectedCandidate.value = null
  step2done.value = false
  added.value = false
  try {
    await search(category.value, searchQuery.value)
    searchResults.value = results.value
  } catch {
    error.value = 'Search failed'
  } finally {
    searching.value = false
  }
}

async function handleAdd() {
  if (!selectedCandidate.value) return
  adding.value = true
  error.value = null
  try {
    await create({
      category: category.value,
      provider: selectedCandidate.value.provider,
      externalProviderId: selectedCandidate.value.externalProviderId,
      userRating: rating.value,
      seenStatus: seenStatus.value as any
    })
    added.value = true
    step2done.value = true
    setTimeout(() => {
      close()
      emit('added')
    }, 1000)
  } catch (err: any) {
    error.value = err.data?.message || err.message || 'Failed to add title'
  } finally {
    adding.value = false
  }
}

function close() {
  emit('close')
}
</script>
