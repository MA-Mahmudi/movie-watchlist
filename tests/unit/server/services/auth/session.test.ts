import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createHash } from 'node:crypto'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'

let sqlite: Database.Database
let mockDb: ReturnType<typeof drizzle<any>>

vi.mock('~/server/db/client', () => ({
  useDb: () => mockDb
}))

describe('session service', () => {
  beforeEach(async () => {
    sqlite = new Database(':memory:')
    sqlite.pragma('foreign_keys = ON')

    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'user' NOT NULL,
        created_at TEXT DEFAULT (datetime('now')) NOT NULL,
        updated_at TEXT DEFAULT (datetime('now')) NOT NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users (email);
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY NOT NULL,
        user_id TEXT NOT NULL,
        token_hash TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now')) NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `)

    const schema = await import('~/server/db/schema')
    mockDb = drizzle(sqlite, { schema: schema })

    mockDb.insert(schema.users).values({
      id: 'user-1',
      name: 'Test User',
      email: 'test@test.com',
      passwordHash: 'hash',
      role: 'user'
    }).run()
  })

  afterEach(() => {
    if (sqlite) sqlite.close()
  })

  it('createSessionToken returns a hex string', async () => {
    const { createSessionToken } = await import('~/server/services/auth/session')
    const token = createSessionToken()
    expect(token).toBeTruthy()
    expect(typeof token).toBe('string')
    expect(token.length).toBe(64)
  })

  it('createSessionToken generates unique tokens', async () => {
    const { createSessionToken } = await import('~/server/services/auth/session')
    const t1 = createSessionToken()
    const t2 = createSessionToken()
    expect(t1).not.toBe(t2)
  })

  it('hashToken returns deterministic SHA-256 hex', async () => {
    const { hashToken } = await import('~/server/services/auth/session')
    const token = 'test-token'
    const hash1 = hashToken(token)
    const hash2 = hashToken(token)
    expect(hash1).toBe(hash2)
    expect(hash1).toBe(createHash('sha256').update(token).digest('hex'))
  })

  it('createSession inserts a session row', async () => {
    const { createSession } = await import('~/server/services/auth/session')
    const result = createSession('user-1')

    expect(result.id).toBeTruthy()
    expect(result.token).toBeTruthy()
    expect(result.expiresAt).toBeInstanceOf(Date)

    const schema = await import('~/server/db/schema')
    const { eq } = await import('drizzle-orm')
    const sessionRow = mockDb.select().from(schema.sessions).where(eq(schema.sessions.id, result.id)).get()
    expect(sessionRow).toBeTruthy()
    expect(sessionRow.userId).toBe('user-1')
  })

  it('deleteSession removes a session by token', async () => {
    const { createSession, deleteSession } = await import('~/server/services/auth/session')
    const created = createSession('user-1')

    deleteSession(created.token)

    const schema = await import('~/server/db/schema')
    const { eq } = await import('drizzle-orm')
    const sessionRow = mockDb.select().from(schema.sessions).where(eq(schema.sessions.id, created.id)).get()
    expect(sessionRow).toBeUndefined()
  })

  it('deleteUserSessions removes all sessions for a user', async () => {
    const { createSession, deleteUserSessions } = await import('~/server/services/auth/session')
    createSession('user-1')
    createSession('user-1')
    createSession('user-1')

    deleteUserSessions('user-1')

    const schema = await import('~/server/db/schema')
    const { eq } = await import('drizzle-orm')
    const rows = mockDb.select().from(schema.sessions).where(eq(schema.sessions.userId, 'user-1')).all()
    expect(rows).toHaveLength(0)
  })

  it('deleteSession for non-existent token does not throw', async () => {
    const { deleteSession } = await import('~/server/services/auth/session')
    expect(() => deleteSession('non-existent-token')).not.toThrow()
  })
})
