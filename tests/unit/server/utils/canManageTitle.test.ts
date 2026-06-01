import { describe, it, expect } from 'vitest'
import {
  canManageTitleMetadata,
  canDeleteGlobalTitle,
  canManageOwnTitleState
} from '~/server/utils/canManageTitle'

function makeUser(overrides: Partial<{ id: string; role: 'user' | 'admin' }> = {}) {
  return {
    id: overrides.id || 'user-1',
    name: 'Test',
    email: 'test@test.com',
    role: overrides.role || 'user',
    createdAt: '2024-01-01'
  }
}

describe('canManageTitleMetadata', () => {
  it('returns true for admin', () => {
    const user = makeUser({ role: 'admin' })
    expect(canManageTitleMetadata(user)).toBe(true)
  })

  it('returns false for regular user', () => {
    const user = makeUser({ role: 'user' })
    expect(canManageTitleMetadata(user)).toBe(false)
  })
})

describe('canDeleteGlobalTitle', () => {
  it('allows admin to delete any title', () => {
    const admin = makeUser({ id: 'admin-1', role: 'admin' })
    const title = { createdByUserId: 'other-user' }
    expect(canDeleteGlobalTitle(admin, title, 5)).toBe(true)
  })

  it('allows creator to delete when no other states exist', () => {
    const user = makeUser({ id: 'creator-1', role: 'user' })
    const title = { createdByUserId: 'creator-1' }
    expect(canDeleteGlobalTitle(user, title, 0)).toBe(true)
  })

  it('blocks creator from deleting when other states exist', () => {
    const user = makeUser({ id: 'creator-1', role: 'user' })
    const title = { createdByUserId: 'creator-1' }
    expect(canDeleteGlobalTitle(user, title, 3)).toBe(false)
  })

  it('blocks non-creator regular user from deleting', () => {
    const user = makeUser({ id: 'user-1', role: 'user' })
    const title = { createdByUserId: 'other-user' }
    expect(canDeleteGlobalTitle(user, title, 0)).toBe(false)
  })
})

describe('canManageOwnTitleState', () => {
  it('allows admin to manage any state', () => {
    const admin = makeUser({ id: 'admin-1', role: 'admin' })
    expect(canManageOwnTitleState(admin, 'some-other-user')).toBe(true)
  })

  it('allows user to manage their own state', () => {
    const user = makeUser({ id: 'user-1', role: 'user' })
    expect(canManageOwnTitleState(user, 'user-1')).toBe(true)
  })

  it('blocks user from managing another users state', () => {
    const user = makeUser({ id: 'user-1', role: 'user' })
    expect(canManageOwnTitleState(user, 'user-2')).toBe(false)
  })
})
