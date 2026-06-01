import { requireAdmin } from '../../utils/requireAdmin'
import { useDb } from '../../db/client'
import { users } from '../../db/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const db = useDb()
  const allUsers = db.select({
    id: users.id,
    name: users.name,
    email: users.email,
    role: users.role,
    createdAt: users.createdAt
  }).from(users).all()

  return allUsers
})
