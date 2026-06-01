import { describe, it, expect, vi, beforeEach } from 'vitest'
import { z } from 'zod'

vi.mock('~/server/utils/errors', () => ({
  validationError: vi.fn((err: any) => ({
    statusCode: 400,
    message: 'Validation failed',
    code: 'VALIDATION_ERROR',
    details: err.issues
  })),
  sendError: vi.fn((event: any, err: any) => err)
}))

const testSchema = z.object({
  name: z.string().min(1),
  age: z.number().min(0)
})

describe('validateBody', () => {
  beforeEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns parsed data for valid body', async () => {
    vi.stubGlobal('readBody', vi.fn().mockResolvedValue({ name: 'John', age: 25 }))

    const { validateBody } = await import('~/server/utils/validateBody')
    const event = {} as any
    const result = await validateBody(event, testSchema)

    expect(result).toEqual({ name: 'John', age: 25 })
  })

  it('returns validation error for invalid body', async () => {
    vi.stubGlobal('readBody', vi.fn().mockResolvedValue({ name: '', age: -1 }))

    const { validateBody } = await import('~/server/utils/validateBody')
    const event = {} as any
    const result = await validateBody(event, testSchema)

    expect(result).toHaveProperty('statusCode', 400)
    expect(result).toHaveProperty('code', 'VALIDATION_ERROR')
  })

  it('returns validation error for missing required fields', async () => {
    vi.stubGlobal('readBody', vi.fn().mockResolvedValue({}))

    const { validateBody } = await import('~/server/utils/validateBody')
    const event = {} as any
    const result = await validateBody(event, testSchema)

    expect(result).toHaveProperty('code', 'VALIDATION_ERROR')
  })
})
