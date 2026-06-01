<template>
  <div class="max-w-md mx-auto mt-20">
    <h1 class="text-2xl font-bold mb-6">Register</h1>

    <UCard>
      <form @submit.prevent="handleRegister" class="space-y-4">
        <UFormGroup label="Name">
          <UInput v-model="name" placeholder="Your name" required />
        </UFormGroup>

        <UFormGroup label="Email">
          <UInput v-model="email" type="email" placeholder="you@example.com" required />
        </UFormGroup>

        <UFormGroup label="Password">
          <UInput v-model="password" type="password" placeholder="Min 8 characters" required />
        </UFormGroup>

        <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>

        <UButton type="submit" :loading="loading" block color="primary">
          Register
        </UButton>

        <p class="text-center text-sm text-gray-500">
          Already have an account?
          <NuxtLink to="/login" class="text-blue-400 hover:underline">Login</NuxtLink>
        </p>
      </form>
    </UCard>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { register } = useAuthSingleton()
const router = useRouter()

const name = ref('')
const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref<string | null>(null)

async function handleRegister() {
  loading.value = true
  error.value = null
  try {
    await register(name.value, email.value, password.value)
    router.push('/')
  } catch (err: any) {
    error.value = err.data?.message || err.message || 'Registration failed'
  } finally {
    loading.value = false
  }
}
</script>
