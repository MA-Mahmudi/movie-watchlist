import { requireAuth } from '../../utils/requireAuth'
import { validateBody } from '../../utils/validateBody'
import { createTitleSchema } from '../../../shared/validators/title.schema'
import { createTitle } from '../../services/titles/title.service'
import { sendError } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  const body = await validateBody(event, createTitleSchema)
  if (body && 'statusCode' in body) return body

  try {
    const result = await createTitle(
      body.category,
      body.provider,
      body.externalProviderId,
      user,
      body.userRating ?? null,
      body.seenStatus
    )
    return result
  } catch (err: any) {
    return sendError(event, err)
  }
})
