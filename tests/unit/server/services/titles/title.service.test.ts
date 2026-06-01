import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from '~/server/db/schema'
import type { SafeUser } from '~/shared/types/auth'
import { randomBytes } from 'node:crypto'

let sqlite: Database.Database
let testDb: ReturnType<typeof drizzle<typeof schema>>

function genId(): string {
  return randomBytes(16).toString('hex')
}

const mockAdminUser: SafeUser = {
  id: 'admin-1', name: 'Admin', email: 'admin@test.com', role: 'admin', createdAt: '2024-01-01'
}
const mockUser: SafeUser = {
  id: 'user-1', name: 'User', email: 'user@test.com', role: 'user', createdAt: '2024-01-01'
}
const mockUser2: SafeUser = {
  id: 'user-2', name: 'User2', email: 'user2@test.com', role: 'user', createdAt: '2024-01-01'
}

const mockResolvedMetadata = {
  provider: 'tmdb' as const,
  externalProviderId: '550',
  category: 'movie' as const,
  title: 'Fight Club',
  originalTitle: 'Fight Club',
  normalizedTitle: 'fightclub',
  description: 'A ticking time bomb.',
  posterUrl: null,
  backdropUrl: null,
  releaseDate: '1999-10-15',
  releaseYear: 1999,
  genres: ['Drama'],
  languages: ['English'],
  runtimeMinutes: 139,
  episodeCount: null,
  seasonCount: null,
  imdbId: 'tt0137523',
  tmdbId: '550',
  anilistId: null,
  malId: null,
  imdbRating: null,
  rottenTomatoesRating: null,
  myAnimeListRating: null,
  metacriticRating: null
}

vi.mock('~/server/db/client', () => ({
  useDb: () => testDb
}))

vi.mock('~/server/services/metadata/metadata.service', () => ({
  resolveMetadata: vi.fn()
}))

function createTables() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
      password_hash TEXT NOT NULL, role TEXT DEFAULT 'user' NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users (email);
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY NOT NULL, user_id TEXT NOT NULL, token_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL, created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS watch_titles (
      id TEXT PRIMARY KEY NOT NULL, category TEXT NOT NULL, title TEXT NOT NULL,
      original_title TEXT, normalized_title TEXT NOT NULL, description TEXT,
      poster_url TEXT, backdrop_url TEXT, release_date TEXT, release_year INTEGER,
      genres_json TEXT DEFAULT '[]' NOT NULL, languages_json TEXT DEFAULT '[]' NOT NULL,
      runtime_minutes INTEGER, episode_count INTEGER, season_count INTEGER,
      metadata_provider TEXT NOT NULL, external_provider_id TEXT,
      imdb_id TEXT, tmdb_id TEXT, anilist_id TEXT, mal_id TEXT,
      imdb_rating REAL, rotten_tomatoes_rating REAL, my_anime_list_rating REAL,
      metacritic_rating REAL, metadata_fetched_at TEXT,
      created_by_user_id TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL,
      FOREIGN KEY (created_by_user_id) REFERENCES users(id)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_category_provider_external ON watch_titles (category, metadata_provider, external_provider_id);
    CREATE INDEX IF NOT EXISTS idx_category ON watch_titles (category);
    CREATE INDEX IF NOT EXISTS idx_created_by_user ON watch_titles (created_by_user_id);
    CREATE INDEX IF NOT EXISTS idx_normalized_title ON watch_titles (normalized_title);
    CREATE TABLE IF NOT EXISTS user_title_states (
      id TEXT PRIMARY KEY NOT NULL, user_id TEXT NOT NULL, title_id TEXT NOT NULL,
      user_rating INTEGER, seen_status TEXT DEFAULT 'not_seen' NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (title_id) REFERENCES watch_titles(id) ON DELETE CASCADE
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_user_title ON user_title_states (user_id, title_id);
  `)
}

function seedUser(id: string, role: 'user' | 'admin' = 'user') {
  testDb.insert(schema.users).values({
    id, name: `User ${id}`, email: `${id}@test.com`,
    passwordHash: 'hash', role
  }).run()
}

function seedTitle(overrides: Partial<{
  id: string; category: string; title: string; normalizedTitle: string;
  metadataProvider: string; externalProviderId: string; createdByUserId: string;
  genresJson: string; languagesJson: string
}> = {}) {
  const id = overrides.id || genId()
  testDb.insert(schema.watchTitles).values({
    id,
    category: overrides.category || 'movie',
    title: overrides.title || 'Test Movie',
    originalTitle: null,
    normalizedTitle: overrides.normalizedTitle || 'testmovie',
    description: 'A test movie',
    posterUrl: null, backdropUrl: null,
    releaseDate: '2024-01-01', releaseYear: 2024,
    genresJson: overrides.genresJson || '["Action"]',
    languagesJson: overrides.languagesJson || '["English"]',
    runtimeMinutes: 120, episodeCount: null, seasonCount: null,
    metadataProvider: overrides.metadataProvider || 'tmdb',
    externalProviderId: overrides.externalProviderId || '123',
    imdbId: null, tmdbId: '123', anilistId: null, malId: null,
    imdbRating: null, rottenTomatoesRating: null,
    myAnimeListRating: null, metacriticRating: null,
    metadataFetchedAt: new Date().toISOString(),
    createdByUserId: overrides.createdByUserId || mockUser.id,
  }).run()
  return id
}

function seedState(overrides: Partial<{
  userId: string; titleId: string; userRating: number | null; seenStatus: 'seen' | 'not_seen'
}> = {}) {
  const id = genId()
  testDb.insert(schema.userTitleStates).values({
    id,
    userId: overrides.userId || mockUser.id,
    titleId: overrides.titleId || 'title-1',
    userRating: overrides.userRating ?? null,
    seenStatus: overrides.seenStatus || 'not_seen',
  }).run()
  return id
}

beforeEach(() => {
  sqlite = new Database(':memory:')
  sqlite.pragma('foreign_keys = ON')
  testDb = drizzle(sqlite, { schema })
  createTables()
  seedUser(mockUser.id, 'user')
  seedUser(mockAdminUser.id, 'admin')
  seedUser(mockUser2.id, 'user')
})

afterAll(() => {
  if (sqlite) sqlite.close()
})

describe('listTitles', () => {
  it('returns empty list when no titles exist', async () => {
    const { listTitles } = await import('~/server/services/titles/title.service')
    const result = listTitles({ page: 1, limit: 20 })

    expect(result.titles).toHaveLength(0)
    expect(result.total).toBe(0)
    expect(result.page).toBe(1)
    expect(result.limit).toBe(20)
    expect(result.totalPages).toBe(0)
  })

  it('returns paginated titles', async () => {
    for (let i = 0; i < 5; i++) {
      seedTitle({ id: `title-${i}`, title: `Movie ${i}`, normalizedTitle: `movie${i}`, externalProviderId: `${i}` })
    }

    const { listTitles } = await import('~/server/services/titles/title.service')
    const result = listTitles({ page: 1, limit: 2 })

    expect(result.titles).toHaveLength(2)
    expect(result.total).toBe(5)
    expect(result.totalPages).toBe(3)
  })

  it('filters by category', async () => {
    seedTitle({ id: 'movie-1', category: 'movie', title: 'Movie', normalizedTitle: 'movie', externalProviderId: '100' })
    seedTitle({ id: 'series-1', category: 'series', title: 'Series', normalizedTitle: 'series', metadataProvider: 'tmdb', externalProviderId: '456' })

    const { listTitles } = await import('~/server/services/titles/title.service')
    const result = listTitles({ category: 'movie', page: 1, limit: 20 })

    expect(result.titles).toHaveLength(1)
    expect(result.titles[0].category).toBe('movie')
    expect(result.total).toBe(1)
  })

  it('searches by normalized title', async () => {
    seedTitle({ id: 'fclub', title: 'Fight Club', normalizedTitle: 'fightclub' })
    seedTitle({ id: 'fclod', title: 'Fight Cloud', normalizedTitle: 'fightcloud', metadataProvider: 'tmdb', externalProviderId: '789' })

    const { listTitles } = await import('~/server/services/titles/title.service')
    const result = listTitles({ search: 'fight', page: 1, limit: 20 })

    expect(result.titles).toHaveLength(2)
  })

  it('returns currentUser state when authenticated', async () => {
    const tid = seedTitle({ id: 't1', createdByUserId: mockUser.id })
    seedState({ userId: mockUser.id, titleId: tid, userRating: 8, seenStatus: 'seen' })

    const { listTitles } = await import('~/server/services/titles/title.service')
    const result = listTitles({ page: 1, limit: 20, currentUser: mockUser })

    expect(result.titles[0].currentUserRating).toBe(8)
    expect(result.titles[0].currentUserSeenStatus).toBe('seen')
    expect(result.titles[0].currentUserHasSaved).toBe(true)
  })
})

describe('getTitleById', () => {
  it('returns null for non-existent title', async () => {
    const { getTitleById } = await import('~/server/services/titles/title.service')
    const result = getTitleById('non-existent')
    expect(result).toBeNull()
  })

  it('returns title with parsed genres and languages', async () => {
    const id = seedTitle({
      genresJson: '["Action", "Drama"]',
      languagesJson: '["English", "French"]'
    })

    const { getTitleById } = await import('~/server/services/titles/title.service')
    const result = getTitleById(id)

    expect(result).not.toBeNull()
    expect(result!.genres).toEqual(['Action', 'Drama'])
    expect(result!.languages).toEqual(['English', 'French'])
  })
})

describe('createTitle', () => {
  it('creates a new title with metadata', async () => {
    const { resolveMetadata } = await import('~/server/services/metadata/metadata.service')
    vi.mocked(resolveMetadata).mockResolvedValue(mockResolvedMetadata)

    const { createTitle } = await import('~/server/services/titles/title.service')
    const result = await createTitle('movie', 'tmdb', '550', mockUser)

    expect(result).not.toBeNull()
    expect(result!.title).toBe('Fight Club')
    expect(result!.createdByUserId).toBe(mockUser.id)

    const titles = testDb.select().from(schema.watchTitles).all()
    expect(titles).toHaveLength(1)
  })

  it('reuses existing title on duplicate', async () => {
    const { resolveMetadata } = await import('~/server/services/metadata/metadata.service')
    vi.mocked(resolveMetadata).mockResolvedValue(mockResolvedMetadata)

    const { createTitle } = await import('~/server/services/titles/title.service')
    await createTitle('movie', 'tmdb', '550', mockUser)
    const result2 = await createTitle('movie', 'tmdb', '550', mockUser2)

    const titles = testDb.select().from(schema.watchTitles).all()
    expect(titles).toHaveLength(1)
    expect(result2!.createdByUserId).toBe(mockUser.id)
  })

  it('creates user state with rating and seen status', async () => {
    const { resolveMetadata } = await import('~/server/services/metadata/metadata.service')
    vi.mocked(resolveMetadata).mockResolvedValue(mockResolvedMetadata)

    const { createTitle } = await import('~/server/services/titles/title.service')
    const result = await createTitle('movie', 'tmdb', '550', mockUser, 8, 'seen')

    expect(result!.currentUserRating).toBe(8)
    expect(result!.currentUserSeenStatus).toBe('seen')
  })

  it('defaults seenStatus to not_seen', async () => {
    const { resolveMetadata } = await import('~/server/services/metadata/metadata.service')
    vi.mocked(resolveMetadata).mockResolvedValue(mockResolvedMetadata)

    const { createTitle } = await import('~/server/services/titles/title.service')
    const result = await createTitle('movie', 'tmdb', '550', mockUser)

    expect(result!.currentUserSeenStatus).toBe('not_seen')
  })
})

describe('updateTitleState', () => {
  it('updates existing user state', async () => {
    const tid = seedTitle({ createdByUserId: mockUser.id })
    seedState({ userId: mockUser.id, titleId: tid, userRating: 5, seenStatus: 'not_seen' })

    const { updateTitleState } = await import('~/server/services/titles/title.service')
    const result = updateTitleState(tid, mockUser, { userRating: 9, seenStatus: 'seen' })

    expect(result!.currentUserRating).toBe(9)
    expect(result!.currentUserSeenStatus).toBe('seen')
  })

  it('creates state if none exists', async () => {
    const tid = seedTitle({ createdByUserId: mockUser2.id })

    const { updateTitleState } = await import('~/server/services/titles/title.service')
    const result = updateTitleState(tid, mockUser, { userRating: 7 })

    expect(result!.currentUserRating).toBe(7)
    expect(result!.currentUserHasSaved).toBe(true)

    const states = testDb.select().from(schema.userTitleStates).all()
    expect(states).toHaveLength(1)
  })

  it('throws 404 for non-existent title', async () => {
    const { updateTitleState } = await import('~/server/services/titles/title.service')
    expect(() => updateTitleState('non-existent', mockUser, { userRating: 5 })).toThrow()
  })
})

describe('removeTitleState', () => {
  it('removes existing user state', async () => {
    const tid = seedTitle({ createdByUserId: mockUser.id })
    seedState({ userId: mockUser.id, titleId: tid })

    const { removeTitleState } = await import('~/server/services/titles/title.service')
    const result = removeTitleState(tid, mockUser)

    expect(result.success).toBe(true)
    const states = testDb.select().from(schema.userTitleStates).all()
    expect(states).toHaveLength(0)
  })

  it('succeeds even if no state exists', async () => {
    const tid = seedTitle({ createdByUserId: mockUser.id })

    const { removeTitleState } = await import('~/server/services/titles/title.service')
    const result = removeTitleState(tid, mockUser)

    expect(result.success).toBe(true)
  })
})

describe('deleteTitle', () => {
  it('allows admin to delete any title', async () => {
    const tid = seedTitle({ createdByUserId: mockUser.id })

    const { deleteTitle } = await import('~/server/services/titles/title.service')
    const result = deleteTitle(tid, mockAdminUser)

    expect(result.success).toBe(true)
    const titles = testDb.select().from(schema.watchTitles).all()
    expect(titles).toHaveLength(0)
  })

  it('allows creator to delete when no other states exist', async () => {
    const tid = seedTitle({ createdByUserId: mockUser.id })

    const { deleteTitle } = await import('~/server/services/titles/title.service')
    const result = deleteTitle(tid, mockUser)

    expect(result.success).toBe(true)
  })

  it('blocks creator from deleting when other users have states', async () => {
    const tid = seedTitle({ createdByUserId: mockUser.id })
    seedState({ userId: mockUser2.id, titleId: tid })

    const { deleteTitle } = await import('~/server/services/titles/title.service')
    expect(() => deleteTitle(tid, mockUser)).toThrow()
  })

  it('blocks non-creator regular user from deleting', async () => {
    const tid = seedTitle({ createdByUserId: mockUser.id })

    const { deleteTitle } = await import('~/server/services/titles/title.service')
    expect(() => deleteTitle(tid, mockUser2)).toThrow()
  })

  it('throws 404 for non-existent title', async () => {
    const { deleteTitle } = await import('~/server/services/titles/title.service')
    expect(() => deleteTitle('non-existent', mockAdminUser)).toThrow()
  })
})

describe('average rating calculation', () => {
  it('returns null when no ratings exist', async () => {
    const tid = seedTitle({ createdByUserId: mockUser.id })

    const { getTitleById } = await import('~/server/services/titles/title.service')
    const result = getTitleById(tid)

    expect(result!.averageUserRating).toBeNull()
    expect(result!.userRatingCount).toBe(0)
  })

  it('calculates average from multiple user ratings', async () => {
    const tid = seedTitle({ createdByUserId: mockUser.id })
    seedState({ userId: mockUser.id, titleId: tid, userRating: 8 })
    seedState({ userId: mockUser2.id, titleId: tid, userRating: 6 })

    const { getTitleById } = await import('~/server/services/titles/title.service')
    const result = getTitleById(tid)

    expect(result!.averageUserRating).toBe(7)
    expect(result!.userRatingCount).toBe(2)
  })

  it('ignores null ratings', async () => {
    const tid = seedTitle({ createdByUserId: mockUser.id })
    seedState({ userId: mockUser.id, titleId: tid, userRating: 9 })
    seedState({ userId: mockUser2.id, titleId: tid, userRating: null })

    const { getTitleById } = await import('~/server/services/titles/title.service')
    const result = getTitleById(tid)

    expect(result!.averageUserRating).toBe(9)
    expect(result!.userRatingCount).toBe(1)
  })
})
