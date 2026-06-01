import { requireAuth } from '../../utils/requireAuth'

export default defineEventHandler(async (event) => {
  try {
    const user = await requireAuth(event)
    return user
  } catch {
    return null
  }
})
