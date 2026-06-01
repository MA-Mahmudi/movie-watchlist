import { z } from 'zod'
import { validationError, sendError, type ApiError } from './errors'
import type { H3Event } from 'h3'

export async function validateBody<T>(event: H3Event, schema: z.ZodSchema<T>): Promise<T | ApiError> {
  const body = await readBody(event)
  const result = schema.safeParse(body)
  if (!result.success) {
    return sendError(event, validationError(result.error))
  }
  return result.data
}
