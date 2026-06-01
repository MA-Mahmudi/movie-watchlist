<template>
  <div class="min-h-screen bg-gray-950 text-gray-100">
    <header class="border-b border-gray-800">
      <div class="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-6">
          <NuxtLink to="/" class="text-xl font-bold text-white">
            Watch List
          </NuxtLink>
          <nav class="hidden sm:flex gap-4">
            <NuxtLink to="/movies" class="text-gray-400 hover:text-white transition-colors">
              Movies
            </NuxtLink>
            <NuxtLink to="/anime" class="text-gray-400 hover:text-white transition-colors">
              Anime
            </NuxtLink>
            <NuxtLink to="/series" class="text-gray-400 hover:text-white transition-colors">
              Series
            </NuxtLink>
            <NuxtLink v-if="user?.role === 'admin'" to="/admin" class="text-yellow-400 hover:text-yellow-300 transition-colors">
              Admin
            </NuxtLink>
          </nav>
        </div>
        <div class="flex items-center gap-4">
          <template v-if="loading">
            <span class="text-gray-500 text-sm">Loading...</span>
          </template>
          <template v-else-if="user">
            <span class="text-gray-400 text-sm">{{ user.name }}</span>
            <button @click="handleLogout" class="text-gray-500 hover:text-white text-sm transition-colors">
              Logout
            </button>
          </template>
          <template v-else>
            <NuxtLink to="/login" class="text-gray-400 hover:text-white text-sm transition-colors">
              Login
            </NuxtLink>
            <NuxtLink to="/register" class="text-gray-400 hover:text-white text-sm transition-colors">
              Register
            </NuxtLink>
          </template>
        </div>
      </div>
    </header>
    <main class="max-w-7xl mx-auto px-4 py-6">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
const { user, loading, logout } = useAuthSingleton()

async function handleLogout() {
  await logout()
  navigateTo('/')
}
</script>
