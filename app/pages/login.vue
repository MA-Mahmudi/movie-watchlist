<template>
  <div class="max-w-md mx-auto mt-20">
    <h1 class="text-2xl font-bold mb-6">Login</h1>

    <UCard>
      <form @submit.prevent="handleLogin" class="space-y-4">
        <UFormGroup label="Email">
          <UInput v-model="email" type="email" placeholder="you@example.com" required />
        </UFormGroup>

        <UFormGroup label="Password">
          <UInput v-model="password" type="password" placeholder="Enter password" required />
        </UFormGroup>

        <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>

        <UButton type="submit" :loading="loading" block color="primary">
          Login
        </UButton>

        <p class="text-center text-sm text-gray-500">
          Don't have an account?
          <NuxtLink to="/register" class="text-blue-400 hover:underline">Register</NuxtLink>
        </p>
      </form>
    </UCard>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { login } = useAuthSingleton()
const router = useRouter()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref<string | null>(null)

async function handleLogin() {
  loading.value = true
  error.value = null
  try {
    await login(email.value, password.value)
    router.push('/')
  } catch (err: any) {
    error.value = err.data?.message || err.message || 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>
