import { listTitles } from '../../services/titles/title.service'
import { requireAuth } from '../../utils/requireAuth'
import type { WatchCategory, SeenStatus } from '../../../shared/types/title'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const category = query.category as WatchCategory | undefined
  const search = query.search as string | undefined
  const seenStatus = query.seenStatus as SeenStatus | undefined
  const page = parseInt(query.page as string) || 1
  const limit = Math.min(parseInt(query.limit as string) || 20, 100)

  let currentUser = null
  try {
    currentUser = await requireAuth(event)
  } catch {}

  return listTitles({ category, search, seenStatus, page, limit, currentUser })
})
