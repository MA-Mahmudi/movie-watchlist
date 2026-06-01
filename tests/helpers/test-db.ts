import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from '../../server/db/schema'
import { randomBytes } from 'node:crypto'
import type { SafeUser } from '../../shared/types/auth'

function generateId(): string {
  return randomBytes(16).toString('hex')
}

export function createTestDb() {
  const sqlite = new Database(':memory:')
  sqlite.pragma('foreign_keys = ON')

  const db = drizzle(sqlite, { schema })

  sqlite.exec(`
    CREATE TABLE users (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'user' NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL
    );
    CREATE UNIQUE INDEX users_email_unique ON users (email);

    CREATE TABLE sessions (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE watch_titles (
      id TEXT PRIMARY KEY NOT NULL,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      original_title TEXT,
      normalized_title TEXT NOT NULL,
      description TEXT,
      poster_url TEXT,
      backdrop_url TEXT,
      release_date TEXT,
      release_year INTEGER,
      genres_json TEXT DEFAULT '[]' NOT NULL,
      languages_json TEXT DEFAULT '[]' NOT NULL,
      runtime_minutes INTEGER,
      episode_count INTEGER,
      season_count INTEGER,
      metadata_provider TEXT NOT NULL,
      external_provider_id TEXT,
      imdb_id TEXT,
      tmdb_id TEXT,
      anilist_id TEXT,
      mal_id TEXT,
      imdb_rating REAL,
      rotten_tomatoes_rating REAL,
      my_anime_list_rating REAL,
      metacritic_rating REAL,
      metadata_fetched_at TEXT,
      created_by_user_id TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL,
      FOREIGN KEY (created_by_user_id) REFERENCES users(id)
    );
    CREATE UNIQUE INDEX idx_category_provider_external ON watch_titles (category, metadata_provider, external_provider_id);
    CREATE INDEX idx_category ON watch_titles (category);
    CREATE INDEX idx_created_by_user ON watch_titles (created_by_user_id);
    CREATE INDEX idx_normalized_title ON watch_titles (normalized_title);

    CREATE TABLE user_title_states (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      title_id TEXT NOT NULL,
      user_rating INTEGER,
      seen_status TEXT DEFAULT 'not_seen' NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (title_id) REFERENCES watch_titles(id) ON DELETE CASCADE
    );
    CREATE UNIQUE INDEX idx_user_title ON user_title_states (user_id, title_id);
  `)

  return { db, sqlite }
}

export function closeTestDb({ sqlite }: { sqlite: Database.Database }) {
  sqlite.close()
}

export function seedUser(
  db: ReturnType<typeof drizzle<typeof schema>>,
  overrides: Partial<{
    id: string
    name: string
    email: string
    passwordHash: string
    role: 'user' | 'admin'
  }> = {}
) {
  const id = overrides.id || generateId()
  const user = {
    id,
    name: overrides.name || 'Test User',
    email: overrides.email || `user-${id.slice(0, 6)}@test.com`,
    passwordHash: overrides.passwordHash || 'hashed_password',
    role: overrides.role || 'user'
  }
  db.insert(schema.users).values(user).run()
  return { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: '' } as SafeUser
}

export function seedTitle(
  db: ReturnType<typeof drizzle<typeof schema>>,
  overrides: Partial<{
    id: string
    category: 'movie' | 'anime' | 'series'
    title: string
    normalizedTitle: string
    metadataProvider: 'tmdb' | 'anilist' | 'jikan' | 'manual'
    externalProviderId: string
    createdByUserId: string
    genresJson: string
    languagesJson: string
  }> = {}
) {
  const id = overrides.id || generateId()
  const titleRow = {
    id,
    category: overrides.category || 'movie',
    title: overrides.title || 'Test Movie',
    originalTitle: null,
    normalizedTitle: overrides.normalizedTitle || 'testmovie',
    description: 'A test movie',
    posterUrl: null,
    backdropUrl: null,
    releaseDate: '2024-01-01',
    releaseYear: 2024,
    genresJson: overrides.genresJson || '["Action"]',
    languagesJson: overrides.languagesJson || '["English"]',
    runtimeMinutes: 120,
    episodeCount: null,
    seasonCount: null,
    metadataProvider: overrides.metadataProvider || 'tmdb',
    externalProviderId: overrides.externalProviderId || '123',
    imdbId: null,
    tmdbId: '123',
    anilistId: null,
    malId: null,
    imdbRating: null,
    rottenTomatoesRating: null,
    myAnimeListRating: null,
    metacriticRating: null,
    metadataFetchedAt: new Date().toISOString(),
    createdByUserId: overrides.createdByUserId || 'user1',
  }
  db.insert(schema.watchTitles).values(titleRow).run()
  return id
}

export function seedState(
  db: ReturnType<typeof drizzle<typeof schema>>,
  overrides: Partial<{
    id: string
    userId: string
    titleId: string
    userRating: number | null
    seenStatus: 'seen' | 'not_seen'
  }> = {}
) {
  const id = overrides.id || generateId()
  db.insert(schema.userTitleStates).values({
    id,
    userId: overrides.userId || 'user1',
    titleId: overrides.titleId || 'title1',
    userRating: overrides.userRating ?? null,
    seenStatus: overrides.seenStatus || 'not_seen',
  }).run()
  return id
}

export function seedSession(
  db: ReturnType<typeof drizzle<typeof schema>>,
  overrides: Partial<{
    id: string
    userId: string
    tokenHash: string
    expiresAt: string
  }> = {}
) {
  const id = overrides.id || generateId()
  const future = new Date(Date.now() + 86400000).toISOString()
  db.insert(schema.sessions).values({
    id,
    userId: overrides.userId || 'user1',
    tokenHash: overrides.tokenHash || 'test_token_hash',
    expiresAt: overrides.expiresAt || future,
  }).run()
  return id
}
