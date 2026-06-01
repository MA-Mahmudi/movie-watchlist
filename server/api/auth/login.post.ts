import { useDb } from '../../db/client'
import { users } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { verifyPassword } from '../../services/auth/password'
import { createSession } from '../../services/auth/session'
import { validateBody } from '../../utils/validateBody'
import { loginSchema } from '../../../shared/validators/auth.schema'
import { sendError, unauthorized } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  const body = await validateBody(event, loginSchema)
  if (body && 'statusCode' in body) return body

  const db = useDb()

  const user = db.select().from(users).where(eq(users.email, body.email.toLowerCase())).get()
  if (!user) {
    return sendError(event, unauthorized('Invalid email or password'))
  }

  const valid = await verifyPassword(user.passwordHash, body.password)
  if (!valid) {
    return sendError(event, unauthorized('Invalid email or password'))
  }

  const session = createSession(user.id)

  setCookie(event, 'session_token', session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7
  })

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt
  }
})
