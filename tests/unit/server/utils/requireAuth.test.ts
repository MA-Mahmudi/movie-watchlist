import { describe, it, expect, vi, beforeEach } from 'vitest'

let mockDb: any

vi.mock('~/server/db/client', () => ({
  useDb: () => mockDb
}))

const mockSendError = vi.fn((event: any, err: any) => { throw err })

vi.mock('~/server/utils/errors', () => ({
  unauthorized: vi.fn((msg?: string) => ({
    statusCode: 401,
    message: msg || 'Authentication required',
    code: 'UNAUTHORIZED'
  })),
  sendError: mockSendError
}))

function makeSession(overrides: Partial<{
  id: string
  userId: string
  tokenHash: string
  expiresAt: string
}> = {}) {
  return {
    id: overrides.id || 'session-1',
    userId: overrides.userId || 'user-1',
    tokenHash: overrides.tokenHash || 'abc123hash',
    expiresAt: overrides.expiresAt || new Date(Date.now() + 86400000).toISOString(),
    createdAt: '2024-01-01'
  }
}

function makeUser(overrides: Partial<{
  id: string
  name: string
  email: string
  role: string
  createdAt: string
}> = {}) {
  return {
    id: overrides.id || 'user-1',
    name: overrides.name || 'Test User',
    email: overrides.email || 'test@test.com',
    passwordHash: 'hash',
    role: overrides.role || 'user',
    createdAt: overrides.createdAt || '2024-01-01',
    updatedAt: '2024-01-01'
  }
}

describe('requireAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  function setupMockDb(selectReturns: any[]) {
    let callIndex = 0
    const mockQuery: any = () => mockQuery
    mockQuery.from = vi.fn().mockReturnThis()
    mockQuery.where = vi.fn().mockReturnThis()
    mockQuery.get = vi.fn(() => {
      const ret = selectReturns[callIndex]
      callIndex++
      return ret
    })
    mockQuery.run = vi.fn()

    const mockDel: any = () => mockDel
    mockDel.where = vi.fn().mockReturnThis()
    mockDel.run = vi.fn()

    mockDb = {
      select: vi.fn(() => mockQuery),
      delete: vi.fn(() => mockDel),
      insert: vi.fn(() => ({ values: vi.fn(() => ({ run: vi.fn() })) })),
      update: vi.fn(() => ({ set: vi.fn(() => ({ where: vi.fn(() => ({ run: vi.fn() })) })) })),
    }
  }

  it('throws unauthorized when no cookie', async () => {
    vi.stubGlobal('getCookie', vi.fn().mockReturnValue(undefined))
    setupMockDb([])

    const { requireAuth } = await import('~/server/utils/requireAuth')
    const event = {} as any
    await expect(requireAuth(event)).rejects.toHaveProperty('code', 'UNAUTHORIZED')
  })

  it('throws unauthorized when session not found', async () => {
    vi.stubGlobal('getCookie', vi.fn().mockReturnValue('some-token'))
    setupMockDb([undefined])

    const { requireAuth } = await import('~/server/utils/requireAuth')
    const event = {} as any
    await expect(requireAuth(event)).rejects.toHaveProperty('code', 'UNAUTHORIZED')
  })

  it('throws unauthorized when session expired', async () => {
    vi.stubGlobal('getCookie', vi.fn().mockReturnValue('expired-token'))
    const expiredSession = makeSession({
      expiresAt: new Date(Date.now() - 86400000).toISOString()
    })
    setupMockDb([expiredSession])

    const { requireAuth } = await import('~/server/utils/requireAuth')
    const event = {} as any
    await expect(requireAuth(event)).rejects.toHaveProperty('code', 'UNAUTHORIZED')
  })

  it('throws unauthorized when user not found', async () => {
    vi.stubGlobal('getCookie', vi.fn().mockReturnValue('valid-token'))
    const session = makeSession()
    setupMockDb([session, undefined])

    const { requireAuth } = await import('~/server/utils/requireAuth')
    const event = {} as any
    await expect(requireAuth(event)).rejects.toHaveProperty('code', 'UNAUTHORIZED')
  })

  it('returns SafeUser on success', async () => {
    vi.stubGlobal('getCookie', vi.fn().mockReturnValue('valid-token'))
    const session = makeSession()
    const user = makeUser()
    setupMockDb([session, user])

    const { requireAuth } = await import('~/server/utils/requireAuth')
    const event = {} as any
    const result = await requireAuth(event)

    expect(result).toEqual({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    })
  })
})
