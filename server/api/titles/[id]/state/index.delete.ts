import { requireAuth } from '../../../../utils/requireAuth'
import { removeTitleState } from '../../../../services/titles/title.service'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id') as string

  return removeTitleState(id, user)
})
