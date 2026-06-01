import { describe, it, expect } from 'vitest'
import { registerSchema, loginSchema } from '~/shared/validators/auth.schema'

describe('registerSchema', () => {
  const validData = {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123'
  }

  it('accepts valid registration data', () => {
    const result = registerSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  it('rejects empty name', () => {
    const result = registerSchema.safeParse({ ...validData, name: '' })
    expect(result.success).toBe(false)
  })

  it('rejects name exceeding 100 characters', () => {
    const result = registerSchema.safeParse({ ...validData, name: 'a'.repeat(101) })
    expect(result.success).toBe(false)
  })

  it('rejects invalid email', () => {
    const result = registerSchema.safeParse({ ...validData, email: 'not-an-email' })
    expect(result.success).toBe(false)
  })

  it('rejects email exceeding 255 characters', () => {
    const result = registerSchema.safeParse({ ...validData, email: `${'a'.repeat(250)}@b.com` })
    expect(result.success).toBe(false)
  })

  it('rejects password shorter than 8 characters', () => {
    const result = registerSchema.safeParse({ ...validData, password: 'short' })
    expect(result.success).toBe(false)
  })

  it('rejects password exceeding 128 characters', () => {
    const result = registerSchema.safeParse({ ...validData, password: 'a'.repeat(129) })
    expect(result.success).toBe(false)
  })

  it('trims whitespace from name', () => {
    const result = registerSchema.safeParse({ ...validData, name: '  John  ' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.name).toBe('John')
    }
  })
})

describe('loginSchema', () => {
  const validData = {
    email: 'john@example.com',
    password: 'password123'
  }

  it('accepts valid login data', () => {
    const result = loginSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  it('rejects invalid email', () => {
    const result = loginSchema.safeParse({ ...validData, email: 'bad' })
    expect(result.success).toBe(false)
  })

  it('rejects empty password', () => {
    const result = loginSchema.safeParse({ ...validData, password: '' })
    expect(result.success).toBe(false)
  })
})
