import { useDb } from '../../db/client'
import { users } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { hashPassword } from '../../services/auth/password'
import { createSession } from '../../services/auth/session'
import { validateBody } from '../../utils/validateBody'
import { registerSchema } from '../../../shared/validators/auth.schema'
import { sendError, duplicateError } from '../../utils/errors'
import { randomBytes } from 'node:crypto'

function generateId(): string {
  return randomBytes(16).toString('hex')
}

export default defineEventHandler(async (event) => {
  const body = await validateBody(event, registerSchema)
  if (body && 'statusCode' in body) return body

  const db = useDb()

  const existing = db.select().from(users).where(eq(users.email, body.email.toLowerCase())).get()
  if (existing) {
    return sendError(event, duplicateError('Email already registered'))
  }

  const id = generateId()
  const passwordHash = await hashPassword(body.password)

  db.insert(users).values({
    id,
    name: body.name,
    email: body.email.toLowerCase(),
    passwordHash,
    role: 'user'
  }).run()

  const session = createSession(id)

  setCookie(event, 'session_token', session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7
  })

  return {
    id,
    name: body.name,
    email: body.email.toLowerCase(),
    role: 'user',
    createdAt: new Date().toISOString()
  }
})
