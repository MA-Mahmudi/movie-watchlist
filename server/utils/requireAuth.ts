import type { H3Event } from 'h3'
import { useDb } from '../db/client'
import { sessions, users } from '../db/schema'
import { eq } from 'drizzle-orm'
import { unauthorized, sendError } from './errors'
import { createHash } from 'node:crypto'
import type { SafeUser } from '../../shared/types/auth'

export async function requireAuth(event: H3Event): Promise<SafeUser> {
  const cookie = getCookie(event, 'session_token')
  if (!cookie) {
    throw sendError(event, unauthorized())
  }

  const tokenHash = createHash('sha256').update(cookie).digest('hex')
  const db = useDb()

  const session = db.select().from(sessions)
    .where(eq(sessions.tokenHash, tokenHash))
    .get()

  if (!session) {
    throw sendError(event, unauthorized('Invalid session'))
  }

  if (new Date(session.expiresAt) < new Date()) {
    db.delete(sessions).where(eq(sessions.id, session.id)).run()
    throw sendError(event, unauthorized('Session expired'))
  }

  const user = db.select().from(users)
    .where(eq(users.id, session.userId))
    .get()

  if (!user) {
    throw sendError(event, unauthorized('User not found'))
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as 'user' | 'admin',
    createdAt: user.createdAt
  }
}
