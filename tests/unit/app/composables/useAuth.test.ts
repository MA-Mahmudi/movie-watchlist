// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockFetch = vi.fn()
vi.stubGlobal('$fetch', mockFetch)

const mockUser = {
  id: 'user-1',
  name: 'Test User',
  email: 'test@test.com',
  role: 'user' as const,
  createdAt: '2024-01-01'
}

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('starts with null user and loading true', async () => {
    const { useAuth } = await import('~/app/composables/useAuth')
    const auth = useAuth()
    expect(auth.user.value).toBeNull()
    expect(auth.loading.value).toBe(true)
  })

  it('fetchUser sets user on success', async () => {
    mockFetch.mockResolvedValue(mockUser)

    const { useAuth } = await import('~/app/composables/useAuth')
    const auth = useAuth()
    await auth.fetchUser()

    expect(auth.user.value).toEqual(mockUser)
    expect(auth.loading.value).toBe(false)
  })

  it('fetchUser sets null on error', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'))

    const { useAuth } = await import('~/app/composables/useAuth')
    const auth = useAuth()
    auth.user.value = { ...mockUser }
    await auth.fetchUser()

    expect(auth.user.value).toBeNull()
    expect(auth.loading.value).toBe(false)
  })

  it('login sets user and returns data', async () => {
    mockFetch.mockResolvedValue(mockUser)

    const { useAuth } = await import('~/app/composables/useAuth')
    const auth = useAuth()
    const data = await auth.login('test@test.com', 'password123')

    expect(data).toEqual(mockUser)
    expect(auth.user.value).toEqual(mockUser)
    expect(mockFetch).toHaveBeenCalledWith('/api/auth/login', {
      method: 'POST',
      body: { email: 'test@test.com', password: 'password123' }
    })
  })

  it('register sets user and returns data', async () => {
    mockFetch.mockResolvedValue(mockUser)

    const { useAuth } = await import('~/app/composables/useAuth')
    const auth = useAuth()
    const data = await auth.register('Test User', 'test@test.com', 'password123')

    expect(data).toEqual(mockUser)
    expect(auth.user.value).toEqual(mockUser)
  })

  it('logout clears user', async () => {
    mockFetch.mockResolvedValue(undefined)

    const { useAuth } = await import('~/app/composables/useAuth')
    const auth = useAuth()
    auth.user.value = { ...mockUser }
    await auth.logout()

    expect(auth.user.value).toBeNull()
    expect(mockFetch).toHaveBeenCalledWith('/api/auth/logout', { method: 'POST' })
  })

  it('useAuthSingleton returns same instance', async () => {
    const { useAuthSingleton } = await import('~/app/composables/useAuth')
    const a1 = useAuthSingleton()
    const a2 = useAuthSingleton()

    expect(a1).toBe(a2)
  })
})
