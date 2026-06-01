import { requireAuth } from '../../utils/requireAuth'
import { deleteTitle } from '../../services/titles/title.service'
import { sendError } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id') as string

  try {
    return deleteTitle(id, user)
  } catch (err: any) {
    return sendError(event, err)
  }
})
