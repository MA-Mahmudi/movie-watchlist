<template>
  <div>
    <h1 class="text-3xl font-bold mb-6">Admin Dashboard</h1>

    <UCard class="mb-8">
      <template #header>
        <h2 class="text-xl font-semibold">Users</h2>
      </template>

      <div v-if="usersLoading" class="text-center py-4 text-gray-500">
        Loading users...
      </div>

      <UTable v-else :rows="users" :columns="userColumns" />
    </UCard>

    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold">All Titles</h2>
          <UInput v-model="searchQuery" placeholder="Search titles..." @input="fetchTitles" />
        </div>
      </template>

      <div v-if="titlesLoading" class="text-center py-4 text-gray-500">
        Loading titles...
      </div>

      <div v-else-if="titles.length === 0" class="text-center py-8 text-gray-500">
        No titles found.
      </div>

      <div v-else class="space-y-2">
        <div v-for="title in titles" :key="title.id" class="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
          <div class="flex items-center gap-3">
            <img v-if="title.posterUrl" :src="title.posterUrl" alt="" class="w-10 h-14 object-cover rounded" />
            <div>
              <p class="font-medium">{{ title.title }}</p>
              <p class="text-sm text-gray-400">
                {{ title.category }} · {{ title.averageUserRating ? title.averageUserRating + '/10' : 'No ratings' }}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs text-gray-500">by {{ title.createdByUserId?.slice(0, 8) }}</span>
            <UButton color="red" size="sm" @click="handleDelete(title.id)" :loading="deleting === title.id">
              Delete
            </UButton>
          </div>
        </div>
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default', middleware: 'admin' })

const { list, deleteTitle } = useTitles()

const users = ref<any[]>([])
const usersLoading = ref(true)
const titles = ref<any[]>([])
const titlesLoading = ref(true)
const searchQuery = ref('')
const deleting = ref<string | null>(null)

const userColumns = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'createdAt', label: 'Joined' }
]

async function fetchUsers() {
  usersLoading.value = true
  try {
    users.value = await $fetch('/api/admin/users')
  } catch {
    users.value = []
  } finally {
    usersLoading.value = false
  }
}

async function fetchTitles() {
  titlesLoading.value = true
  try {
    const data = await list({ search: searchQuery.value || undefined, limit: 50 })
    titles.value = data.titles
  } catch {
    titles.value = []
  } finally {
    titlesLoading.value = false
  }
}

async function handleDelete(id: string) {
  if (!confirm('Delete this title permanently?')) return
  deleting.value = id
  try {
    await deleteTitle(id)
    titles.value = titles.value.filter(t => t.id !== id)
  } catch {}
  deleting.value = null
}

onMounted(() => {
  fetchUsers()
  fetchTitles()
})
</script>
