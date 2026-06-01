<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-3xl font-bold">Series</h1>
      <div class="flex items-center gap-3">
        <UInput v-model="searchQuery" placeholder="Search series..." @input="onSearch" />
        <UButton v-if="user" @click="showAddModal = true" color="primary">
          + Add Series
        </UButton>
      </div>
    </div>

    <div v-if="loading" class="text-center py-12 text-gray-500">
      Loading...
    </div>

    <div v-else-if="titles.length === 0" class="text-center py-20 text-gray-500">
      <p class="text-lg">No series added yet.</p>
      <p v-if="user" class="text-sm mt-2">Click "+ Add Series" to add your first series!</p>
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      <TitleCard
        v-for="title in titles"
        :key="title.id"
        :title="title"
        :current-user="user"
        @updated="fetchTitles"
        @deleted="fetchTitles"
      />
    </div>

    <div v-if="totalPages > 1" class="flex justify-center gap-2 mt-8">
      <UButton
        v-for="p in totalPages"
        :key="p"
        @click="page = p; fetchTitles()"
        :variant="p === page ? 'solid' : 'ghost'"
        :label="String(p)"
      />
    </div>

    <AddTitleModal
      v-if="showAddModal"
      :initial-category="'series'"
      @close="showAddModal = false"
      @added="onTitleAdded"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { user } = useAuthSingleton()
const { list } = useTitles()

const titles = ref<any[]>([])
const loading = ref(true)
const searchQuery = ref('')
const page = ref(1)
const totalPages = ref(1)
const showAddModal = ref(false)

async function fetchTitles() {
  loading.value = true
  try {
    const data = await list({
      category: 'series',
      search: searchQuery.value || undefined,
      page: page.value,
      limit: 20
    })
    titles.value = data.titles
    totalPages.value = data.totalPages
  } catch {
    // silently fail
  } finally {
    loading.value = false
  }
}

function onSearch() {
  page.value = 1
  fetchTitles()
}

function onTitleAdded() {
  showAddModal.value = false
  fetchTitles()
}

onMounted(fetchTitles)
</script>
