import type { SafeUser } from '~/shared/types/auth'

export const useAuth = () => {
  const user = ref<SafeUser | null>(null)
  const loading = ref(true)

  async function fetchUser() {
    try {
      const data = await $fetch<SafeUser | null>('/api/auth/me')
      user.value = data
    } catch {
      user.value = null
    } finally {
      loading.value = false
    }
  }

  async function login(email: string, password: string) {
    const data = await $fetch<SafeUser>('/api/auth/login', {
      method: 'POST',
      body: { email, password }
    })
    user.value = data
    return data
  }

  async function register(name: string, email: string, password: string) {
    const data = await $fetch<SafeUser>('/api/auth/register', {
      method: 'POST',
      body: { name, email, password }
    })
    user.value = data
    return data
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
  }

  return { user, loading, fetchUser, login, register, logout }
}

let _auth: ReturnType<typeof useAuth> | null = null

export function useAuthSingleton() {
  if (!_auth) {
    _auth = useAuth()
  }
  return _auth
}
