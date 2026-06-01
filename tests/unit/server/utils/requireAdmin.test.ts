import { describe, it, expect, vi } from 'vitest'

const mockRequireAuth = vi.fn()

vi.mock('~/server/utils/requireAuth', () => ({
  requireAuth: mockRequireAuth
}))

vi.mock('~/server/utils/errors', () => ({
  forbidden: vi.fn((msg: string) => ({
    statusCode: 403,
    message: msg,
    code: 'FORBIDDEN'
  })),
  sendError: vi.fn((event: any, err: any) => {
    throw err
  })
}))

describe('requireAdmin', () => {
  it('returns user when role is admin', async () => {
    const adminUser = {
      id: 'admin-1',
      name: 'Admin',
      email: 'admin@test.com',
      role: 'admin' as const,
      createdAt: '2024-01-01'
    }
    mockRequireAuth.mockResolvedValue(adminUser)

    const { requireAdmin } = await import('~/server/utils/requireAdmin')
    const event = {} as any
    const result = await requireAdmin(event)

    expect(result).toEqual(adminUser)
  })

  it('throws forbidden when role is user', async () => {
    mockRequireAuth.mockResolvedValue({
      id: 'user-1',
      name: 'User',
      email: 'user@test.com',
      role: 'user' as const,
      createdAt: '2024-01-01'
    })

    const { requireAdmin } = await import('~/server/utils/requireAdmin')
    const event = {} as any

    await expect(requireAdmin(event)).rejects.toHaveProperty('code', 'FORBIDDEN')
  })

  it('propagates auth failure from requireAuth', async () => {
    mockRequireAuth.mockRejectedValue({
      statusCode: 401,
      message: 'Authentication required',
      code: 'UNAUTHORIZED'
    })

    const { requireAdmin } = await import('~/server/utils/requireAdmin')
    const event = {} as any

    await expect(requireAdmin(event)).rejects.toHaveProperty('code', 'UNAUTHORIZED')
  })
})
