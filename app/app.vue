<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
const { fetchUser } = useAuthSingleton()
onMounted(() => {
  fetchUser()
})
</script>
