import { sqliteTable, text, integer, real, uniqueIndex, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: ['user', 'admin'] }).notNull().default('user'),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`)
})

export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull(),
  expiresAt: text('expires_at').notNull(),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`)
})

export const watchTitles = sqliteTable('watch_titles', {
  id: text('id').primaryKey(),
  category: text('category', { enum: ['movie', 'anime', 'series'] }).notNull(),
  title: text('title').notNull(),
  originalTitle: text('original_title'),
  normalizedTitle: text('normalized_title').notNull(),
  description: text('description'),
  posterUrl: text('poster_url'),
  backdropUrl: text('backdrop_url'),
  releaseDate: text('release_date'),
  releaseYear: integer('release_year'),
  genresJson: text('genres_json').notNull().default('[]'),
  languagesJson: text('languages_json').notNull().default('[]'),
  runtimeMinutes: integer('runtime_minutes'),
  episodeCount: integer('episode_count'),
  seasonCount: integer('season_count'),
  metadataProvider: text('metadata_provider', { enum: ['tmdb', 'anilist', 'jikan', 'manual'] }).notNull(),
  externalProviderId: text('external_provider_id'),
  imdbId: text('imdb_id'),
  tmdbId: text('tmdb_id'),
  anilistId: text('anilist_id'),
  malId: text('mal_id'),
  imdbRating: real('imdb_rating'),
  rottenTomatoesRating: real('rotten_tomatoes_rating'),
  myAnimeListRating: real('my_anime_list_rating'),
  metacriticRating: real('metacritic_rating'),
  metadataFetchedAt: text('metadata_fetched_at'),
  createdByUserId: text('created_by_user_id').notNull().references(() => users.id),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`)
}, (table) => ({
  categoryProviderExternalIdx: uniqueIndex('idx_category_provider_external').on(
    table.category, table.metadataProvider, table.externalProviderId
  ),
  categoryIdx: index('idx_category').on(table.category),
  createdByUserIdx: index('idx_created_by_user').on(table.createdByUserId),
  normalizedTitleIdx: index('idx_normalized_title').on(table.normalizedTitle)
}))

export const userTitleStates = sqliteTable('user_title_states', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  titleId: text('title_id').notNull().references(() => watchTitles.id, { onDelete: 'cascade' }),
  userRating: integer('user_rating'),
  seenStatus: text('seen_status', { enum: ['seen', 'not_seen'] }).notNull().default('not_seen'),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`)
}, (table) => ({
  userTitleIdx: uniqueIndex('idx_user_title').on(table.userId, table.titleId)
}))
