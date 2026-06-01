import type { H3Event } from 'h3'
import { requireAuth } from './requireAuth'
import { forbidden, sendError } from './errors'
import type { SafeUser } from '../../shared/types/auth'

export async function requireAdmin(event: H3Event): Promise<SafeUser> {
  const user = await requireAuth(event)
  if (user.role !== 'admin') {
    throw sendError(event, forbidden('Admin access required'))
  }
  return user
}
