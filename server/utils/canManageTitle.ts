import type { SafeUser } from '../../shared/types/auth'

export function canManageTitleMetadata(user: SafeUser) {
  return user.role === 'admin'
}

export function canDeleteGlobalTitle(
  user: SafeUser,
  title: { createdByUserId: string },
  otherUserStateCount: number
) {
  return user.role === 'admin' || (
    title.createdByUserId === user.id && otherUserStateCount === 0
  )
}

export function canManageOwnTitleState(user: SafeUser, stateUserId: string) {
  return user.role === 'admin' || user.id === stateUserId
}
