import { requireAuth } from '../../../../utils/requireAuth'
import { validateBody } from '../../../../utils/validateBody'
import { updateUserTitleStateSchema } from '../../../../../shared/validators/title.schema'
import { updateTitleState } from '../../../../services/titles/title.service'
import { sendError } from '../../../../utils/errors'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id') as string

  const body = await validateBody(event, updateUserTitleStateSchema)
  if (body && 'statusCode' in body) return body

  try {
    const result = updateTitleState(id, user, body)
    return result
  } catch (err: any) {
    return sendError(event, err)
  }
})
