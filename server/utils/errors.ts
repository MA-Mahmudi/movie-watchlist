import { z } from 'zod'
import type { H3Event } from 'h3'

export interface ApiError {
  statusCode: number
  message: string
  code: string
  details?: unknown
}

export function createError(statusCode: number, message: string, code: string, details?: unknown) {
  return { statusCode, message, code, details }
}

export function validationError(error: z.ZodError) {
  return createError(400, 'Validation failed', 'VALIDATION_ERROR', error.issues)
}

export function unauthorized(message = 'Authentication required') {
  return createError(401, message, 'UNAUTHORIZED')
}

export function forbidden(message = 'Access denied') {
  return createError(403, message, 'FORBIDDEN')
}

export function notFound(message = 'Resource not found') {
  return createError(404, message, 'NOT_FOUND')
}

export function duplicateError(message = 'Duplicate entry') {
  return createError(409, message, 'DUPLICATE_TITLE')
}

export function metadataNotFound(message = 'Metadata not found') {
  return createError(404, message, 'METADATA_NOT_FOUND')
}

export function providerError(message = 'Metadata provider error') {
  return createError(502, message, 'METADATA_PROVIDER_ERROR')
}

export function sendError(event: H3Event, err: ApiError) {
  setResponseStatus(event, err.statusCode)
  return err
}
