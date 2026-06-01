import { describe, it, expect } from 'vitest'
import { hashPassword, verifyPassword } from '~/server/services/auth/password'

describe('password service', () => {
  it('hashPassword returns a non-empty string', async () => {
    const hash = await hashPassword('test-password')
    expect(hash).toBeTruthy()
    expect(typeof hash).toBe('string')
  })

  it('verifyPassword returns true for correct password', async () => {
    const password = 'correct-password'
    const hash = await hashPassword(password)
    const result = await verifyPassword(hash, password)
    expect(result).toBe(true)
  })

  it('verifyPassword returns false for incorrect password', async () => {
    const hash = await hashPassword('correct-password')
    const result = await verifyPassword(hash, 'wrong-password')
    expect(result).toBe(false)
  })

  it('verifyPassword returns false for invalid hash', async () => {
    const result = await verifyPassword('not-a-valid-hash', 'password')
    expect(result).toBe(false)
  })

  it('generates different hashes for the same password', async () => {
    const hash1 = await hashPassword('same-password')
    const hash2 = await hashPassword('same-password')
    expect(hash1).not.toBe(hash2)
  })
})
