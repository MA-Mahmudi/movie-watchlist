import type { UserRole } from './title'

export interface SafeUser {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: string
}
