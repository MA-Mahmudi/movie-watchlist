import { useDb } from '../../db/client'
import { sessions } from '../../db/schema'
import { eq, and } from 'drizzle-orm'
import { createHash, randomBytes } from 'node:crypto'

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

function generateId(): string {
  return randomBytes(16).toString('hex')
}

export function createSessionToken(): string {
  return randomBytes(32).toString('hex')
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

interface CreatedSession {
  id: string
  token: string
  expiresAt: Date
}

export function createSession(userId: string): CreatedSession {
  const db = useDb()
  const id = generateId()
  const token = createSessionToken()
  const tokenHash = hashToken(token)
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS)

  db.insert(sessions).values({
    id,
    userId,
    tokenHash,
    expiresAt: expiresAt.toISOString()
  }).run()

  return { id, token, expiresAt }
}

export function deleteSession(token: string): void {
  const db = useDb()
  const tokenHash = hashToken(token)
  db.delete(sessions).where(eq(sessions.tokenHash, tokenHash)).run()
}

export function deleteUserSessions(userId: string): void {
  const db = useDb()
  db.delete(sessions).where(eq(sessions.userId, userId)).run()
}
