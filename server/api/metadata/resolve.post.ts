import { resolveMetadata } from '../../services/metadata/metadata.service'
import { resolveMetadataSchema } from '../../../shared/validators/metadata.schema'
import { sendError, providerError, metadataNotFound } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const result = resolveMetadataSchema.safeParse(body)

  if (!result.success) {
    return sendError(event, {
      statusCode: 400,
      message: 'Invalid resolve parameters',
      code: 'VALIDATION_ERROR',
      details: result.error.issues
    })
  }

  try {
    const metadata = await resolveMetadata(
      result.data.provider,
      result.data.externalProviderId,
      result.data.category
    )
    return metadata
  } catch (err: any) {
    return sendError(event, metadataNotFound(err.message || 'Metadata not found'))
  }
})
