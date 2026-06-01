<template>
  <div>
    <div class="flex items-center justify-between mb-8">
      <h1 class="text-3xl font-bold">Watch List</h1>
      <UButton v-if="user" @click="showAddModal = true" color="primary">
        + Add Title
      </UButton>
    </div>

    <div v-if="loading" class="text-center py-12 text-gray-500">
      Loading...
    </div>

    <template v-else>
      <section v-if="movies.length > 0" class="mb-10">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold">Recent Movies</h2>
          <NuxtLink to="/movies" class="text-blue-400 text-sm hover:underline">View all</NuxtLink>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <TitleCard v-for="title in movies" :key="title.id" :title="title" :current-user="user" @updated="refresh" />
        </div>
      </section>

      <section v-if="anime.length > 0" class="mb-10">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold">Recent Anime</h2>
          <NuxtLink to="/anime" class="text-blue-400 text-sm hover:underline">View all</NuxtLink>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <TitleCard v-for="title in anime" :key="title.id" :title="title" :current-user="user" @updated="refresh" />
        </div>
      </section>

      <section v-if="series.length > 0" class="mb-10">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold">Recent Series</h2>
          <NuxtLink to="/series" class="text-blue-400 text-sm hover:underline">View all</NuxtLink>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <TitleCard v-for="title in series" :key="title.id" :title="title" :current-user="user" @updated="refresh" />
        </div>
      </section>

      <div v-if="movies.length === 0 && anime.length === 0 && series.length === 0" class="text-center py-20 text-gray-500">
        <p class="text-lg mb-4">No titles added yet.</p>
        <p v-if="user" class="text-sm">Click "+ Add Title" to get started!</p>
        <p v-else class="text-sm"><NuxtLink to="/login" class="text-blue-400 hover:underline">Login</NuxtLink> to add titles.</p>
      </div>
    </template>

    <AddTitleModal v-if="showAddModal" @close="showAddModal = false" @added="onTitleAdded" />
  </div>
</template>

<script setup lang="ts">
const { user } = useAuthSingleton()
const { list } = useTitles()

const movies = ref<any[]>([])
const anime = ref<any[]>([])
const series = ref<any[]>([])
const loading = ref(true)
const showAddModal = ref(false)

async function refresh() {
  loading.value = true
  try {
    const [moviesData, animeData, seriesData] = await Promise.all([
      list({ category: 'movie', limit: 4 }),
      list({ category: 'anime', limit: 4 }),
      list({ category: 'series', limit: 4 })
    ])
    movies.value = moviesData.titles
    anime.value = animeData.titles
    series.value = seriesData.titles
  } catch {
    // silently fail
  } finally {
    loading.value = false
  }
}

function onTitleAdded() {
  showAddModal.value = false
  refresh()
}

onMounted(refresh)
</script>
