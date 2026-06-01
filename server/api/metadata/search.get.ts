import { searchMetadata } from '../../services/metadata/metadata.service'
import { metadataSearchSchema } from '../../../shared/validators/metadata.schema'
import { sendError, providerError } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const result = metadataSearchSchema.safeParse(query)

  if (!result.success) {
    return sendError(event, {
      statusCode: 400,
      message: 'Invalid search parameters',
      code: 'VALIDATION_ERROR',
      details: result.error.issues
    })
  }

  try {
    const results = await searchMetadata(result.data.category, result.data.q)
    return { results }
  } catch (err: any) {
    return sendError(event, providerError(err.message || 'Search failed'))
  }
})
