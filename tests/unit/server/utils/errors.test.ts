import { describe, it, expect, vi } from 'vitest'
import {
  createError,
  validationError,
  unauthorized,
  forbidden,
  notFound,
  duplicateError,
  metadataNotFound,
  providerError,
  sendError,
  type ApiError
} from '~/server/utils/errors'
import { z } from 'zod'

describe('createError', () => {
  it('creates an error with all fields', () => {
    const err = createError(400, 'Bad request', 'BAD_REQUEST', { field: 'name' })
    expect(err).toEqual({
      statusCode: 400,
      message: 'Bad request',
      code: 'BAD_REQUEST',
      details: { field: 'name' }
    })
  })

  it('creates an error without details', () => {
    const err = createError(401, 'Unauthorized', 'UNAUTHORIZED')
    expect(err.statusCode).toBe(401)
    expect(err.details).toBeUndefined()
  })
})

describe('validationError', () => {
  it('returns 400 with VALIDATION_ERROR code', () => {
    const schema = z.object({ name: z.string().min(1) })
    const result = schema.safeParse({ name: '' })
    const err = validationError(result.error!)
    expect(err.statusCode).toBe(400)
    expect(err.code).toBe('VALIDATION_ERROR')
    expect(err.message).toBe('Validation failed')
    expect(err.details).toBeInstanceOf(Array)
  })
})

describe('unauthorized', () => {
  it('returns 401 with default message', () => {
    const err = unauthorized()
    expect(err.statusCode).toBe(401)
    expect(err.code).toBe('UNAUTHORIZED')
    expect(err.message).toBe('Authentication required')
  })

  it('returns 401 with custom message', () => {
    const err = unauthorized('Custom message')
    expect(err.message).toBe('Custom message')
  })
})

describe('forbidden', () => {
  it('returns 403 with default message', () => {
    const err = forbidden()
    expect(err.statusCode).toBe(403)
    expect(err.code).toBe('FORBIDDEN')
    expect(err.message).toBe('Access denied')
  })

  it('returns 403 with custom message', () => {
    const err = forbidden('Admin only')
    expect(err.message).toBe('Admin only')
  })
})

describe('notFound', () => {
  it('returns 404 with default message', () => {
    const err = notFound()
    expect(err.statusCode).toBe(404)
    expect(err.code).toBe('NOT_FOUND')
  })

  it('returns 404 with custom message', () => {
    const err = notFound('Title not found')
    expect(err.message).toBe('Title not found')
  })
})

describe('duplicateError', () => {
  it('returns 409 with DUPLICATE_TITLE code', () => {
    const err = duplicateError()
    expect(err.statusCode).toBe(409)
    expect(err.code).toBe('DUPLICATE_TITLE')
    expect(err.message).toBe('Duplicate entry')
  })
})

describe('metadataNotFound', () => {
  it('returns 404 with METADATA_NOT_FOUND code', () => {
    const err = metadataNotFound()
    expect(err.statusCode).toBe(404)
    expect(err.code).toBe('METADATA_NOT_FOUND')
  })
})

describe('providerError', () => {
  it('returns 502 with METADATA_PROVIDER_ERROR code', () => {
    const err = providerError()
    expect(err.statusCode).toBe(502)
    expect(err.code).toBe('METADATA_PROVIDER_ERROR')
  })
})

describe('sendError', () => {
  it('returns the error object', () => {
    const err: ApiError = { statusCode: 404, message: 'Not found', code: 'NOT_FOUND' }
    const mockEvent = {
      context: {},
      node: { req: { headers: {} }, res: { headers: {}, statusCode: 200 } }
    } as any

    const result = sendError(mockEvent, err)
    expect(result).toBe(err)
    expect(result.statusCode).toBe(404)
  })
})
