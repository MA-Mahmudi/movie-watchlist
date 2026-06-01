# AGENTS.md — Watch List Platform

## Project Summary

Build a full-stack watch-list platform using **Nuxt 4** as both frontend and backend framework and **SQLite** as the database.

The platform lets authenticated users add titles they want to watch, rate them, and mark them as seen/unseen. There are three global watch-list categories:

- Movie
- Anime
- Series

All users can view the global lists. Users can add new titles and remove only the titles they personally added. Admins can add, edit, and remove any title.

When a title is entered, it must be the exact intended title or selected from validated search results so the platform can fetch metadata automatically, including poster, external ratings, genre, language, release date, description, runtime/episodes/seasons, and provider-specific IDs.

The system must leave room for future external ratings from IMDb, Rotten Tomatoes, MyAnimeList, and Metacritic/Meta ratings.

---

## Core Rules for AI Agents

### 1. Do not guess metadata

Never manually invent poster URLs, genres, languages, ratings, release years, or external IDs.

Metadata must come from trusted external APIs or be stored as `null` until fetched.

Preferred metadata sources:

- Movie and Series: TMDB first.
- Anime: AniList or Jikan/MyAnimeList-compatible source.
- IMDb / Rotten Tomatoes / Metacritic: reserve fields now, fetch later if API/provider is added.

### 2. Exact title rule

The user-facing requirement says the entered title must be exactly the wanted title.

Implementation rule:

- Do not blindly accept free text as final metadata.
- First search external APIs.
- Show matching candidates to the user.
- User must select one exact candidate.
- Store canonical title, original title, external provider, and external ID.

This avoids duplicate or wrong metadata.

### 3. Global list, user ownership

The three lists are global per category, not private per user.

A title belongs to:

- One category: `movie`, `anime`, or `series`
- One creator user: `createdByUserId`

A user's relationship with a title belongs to `user_title_states`.

Normal users can:

- Add a global title if it does not already exist.
- Create/update their own `user_title_states` row for rating and seen status.
- Remove only their own saved state from their list.
- Delete the global title only if they created it and no other users have saved it, unless the product explicitly allows creator deletion with cascading state removal.

Admins can:

- Add titles.
- Edit metadata when needed.
- Remove any title.
- Remove any user's title state.

### 4. Ratings

User rating must be stored per user, not directly on the global title.

Rules:

- Ratings live in `user_title_states.userRating`.
- `null` means that specific user has not rated the title yet.
- Minimum rating: `1`
- Maximum rating: `10`
- Allow decimals only if explicitly enabled later. Default: integer rating.
- The global title rating shown in UI must be calculated from all user ratings for that title.
- Average title rating must ignore `null` ratings.
- Store or return:
  - `averageUserRating`
  - `userRatingCount`
  - `currentUserRating`

External ratings must be separate from user ratings.

Do not mix:

- Per-user platform rating
- Aggregated platform average rating
- IMDb rating
- Rotten Tomatoes score
- MyAnimeList score
- Metacritic/Meta score

### 5. Seen status

Seen status must be stored per user, not directly on the global title.

Each user can have their own status for the same title.

Supported values:

- `seen`
- `not_seen`

Rules:

- Status lives in `user_title_states.seenStatus`.
- `not_seen` is the default state when a user adds a title.
- The global title row must not contain `seenStatus`.
- API responses should include `currentUserSeenStatus` for the authenticated user when available.

### 6. Keep future scalability in mind

Even though SQLite is used now, design models so they can later migrate to PostgreSQL without major rewrites.

Avoid SQLite-only hacks unless clearly isolated.

---

## Recommended Tech Stack

Use these defaults unless the user explicitly chooses otherwise.

### Framework

- Nuxt 4
- Vue 3
- TypeScript
- Nitro server routes
- SSR enabled unless there is a clear reason to disable it

### Database

- SQLite
- Drizzle ORM recommended
- `better-sqlite3` recommended for local/server SQLite usage
- Drizzle migrations required

Alternative:

- Prisma is acceptable if the project already uses Prisma, but Drizzle is preferred for lightweight SQLite projects.

### Validation

- Zod for request validation
- Shared validation schemas in `shared/`

### Auth

Recommended first version:

- Session-based auth with secure HTTP-only cookies
- Password hashing with `argon2` or `bcrypt`
- Role-based authorization: `user`, `admin`

Do not store raw passwords.

### UI

Suggested options:

- Nuxt UI
- Tailwind CSS
- Pinia only if shared client state becomes necessary

### External Metadata APIs

Recommended:

- TMDB for movie and series metadata
- AniList GraphQL or Jikan for anime metadata

Keep provider clients isolated under `server/services/metadata/`.

---

## Initial Project Commands

```bash
npx nuxi@latest init watch-list-platform
cd watch-list-platform
pnpm install
```

Recommended packages:

```bash
pnpm add drizzle-orm better-sqlite3 zod
pnpm add -D drizzle-kit @types/better-sqlite3
pnpm add argon2
```

Optional UI/auth helpers:

```bash
pnpm add @nuxt/ui
```

---

## Environment Variables

Create `.env`:

```env
DATABASE_URL="./data/watchlist.sqlite"

SESSION_SECRET="replace-with-a-long-random-secret"

TMDB_API_KEY=""
ANILIST_API_URL="https://graphql.anilist.co"
JIKAN_API_URL="https://api.jikan.moe/v4"
```

Rules:

- Never commit `.env`.
- Use `.env.example` with empty values.
- Never expose API secrets to the client.
- Public runtime config must only contain safe public values.

---

## Suggested Folder Structure

```txt
watch-list-platform/
├─ app/
│  ├─ app.vue
│  ├─ assets/
│  ├─ components/
│  │  ├─ common/
│  │  ├─ titles/
│  │  └─ auth/
│  ├─ composables/
│  │  ├─ useAuth.ts
│  │  ├─ useTitles.ts
│  │  └─ useMetadataSearch.ts
│  ├─ layouts/
│  ├─ middleware/
│  │  ├─ auth.ts
│  │  └─ admin.ts
│  └─ pages/
│     ├─ index.vue
│     ├─ login.vue
│     ├─ register.vue
│     ├─ movies.vue
│     ├─ anime.vue
│     ├─ series.vue
│     └─ admin/
│        └─ index.vue
│
├─ server/
│  ├─ api/
│  │  ├─ auth/
│  │  │  ├─ login.post.ts
│  │  │  ├─ register.post.ts
│  │  │  ├─ logout.post.ts
│  │  │  └─ me.get.ts
│  │  ├─ titles/
│  │  │  ├─ index.get.ts
│  │  │  ├─ index.post.ts
│  │  │  ├─ [id].patch.ts
│  │  │  ├─ [id].delete.ts
│  │  │  └─ [id]/
│  │  │     └─ state/
│  │  │        ├─ index.patch.ts
│  │  │        └─ index.delete.ts
│  │  ├─ metadata/
│  │  │  ├─ search.get.ts
│  │  │  └─ resolve.post.ts
│  │  └─ admin/
│  │     └─ users.get.ts
│  │
│  ├─ db/
│  │  ├─ client.ts
│  │  ├─ schema.ts
│  │  └─ migrations/
│  │
│  ├─ middleware/
│  │  └─ auth.ts
│  │
│  ├─ services/
│  │  ├─ auth/
│  │  │  ├─ password.ts
│  │  │  └─ session.ts
│  │  ├─ titles/
│  │  │  └─ title.service.ts
│  │  └─ metadata/
│  │     ├─ metadata.types.ts
│  │     ├─ metadata.service.ts
│  │     ├─ tmdb.client.ts
│  │     ├─ anilist.client.ts
│  │     └─ jikan.client.ts
│  │
│  └─ utils/
│     ├─ requireAuth.ts
│     ├─ requireAdmin.ts
│     ├─ validateBody.ts
│     └─ errors.ts
│
├─ shared/
│  ├─ constants/
│  │  └─ watchCategories.ts
│  ├─ types/
│  │  ├─ auth.ts
│  │  ├─ title.ts
│  │  └─ metadata.ts
│  └─ validators/
│     ├─ auth.schema.ts
│     ├─ title.schema.ts
│     └─ metadata.schema.ts
│
├─ data/
│  └─ .gitkeep
│
├─ drizzle.config.ts
├─ nuxt.config.ts
├─ package.json
├─ .env.example
└─ AGENTS.md
```

---

## Domain Model

### User

A user can add titles and manage only the titles they created.

Fields:

```ts
type UserRole = 'user' | 'admin'

interface User {
  id: string
  name: string
  email: string
  passwordHash: string
  role: UserRole
  createdAt: string
  updatedAt: string
}
```

### Watch Category

```ts
type WatchCategory = 'movie' | 'anime' | 'series'
```

### Seen Status

```ts
type SeenStatus = 'seen' | 'not_seen'
```

### Metadata Provider

```ts
type MetadataProvider = 'tmdb' | 'anilist' | 'jikan' | 'manual'
```

Use `manual` only for admin fallback when API metadata is unavailable.

### Title

```ts
interface WatchTitle {
  id: string

  category: WatchCategory
  title: string
  originalTitle: string | null
  normalizedTitle: string

  description: string | null
  posterUrl: string | null
  backdropUrl: string | null

  releaseDate: string | null
  releaseYear: number | null

  genres: string[]
  languages: string[]

  runtimeMinutes: number | null
  episodeCount: number | null
  seasonCount: number | null

  metadataProvider: MetadataProvider
  externalProviderId: string | null

  imdbId: string | null
  tmdbId: string | null
  anilistId: string | null
  malId: string | null

  imdbRating: number | null
  rottenTomatoesRating: number | null
  myAnimeListRating: number | null
  metacriticRating: number | null

  averageUserRating: number | null
  userRatingCount: number

  currentUserRating?: number | null
  currentUserSeenStatus?: SeenStatus | null
  currentUserHasSaved?: boolean

  metadataFetchedAt: string | null

  createdByUserId: string
  createdAt: string
  updatedAt: string
}

interface UserTitleState {
  id: string
  userId: string
  titleId: string
  userRating: number | null
  seenStatus: SeenStatus
  createdAt: string
  updatedAt: string
}
```

---

## SQLite Schema Requirements

Create these tables:

### `users`

Required columns:

- `id`
- `name`
- `email`
- `password_hash`
- `role`
- `created_at`
- `updated_at`

Constraints:

- Unique email
- Role must be `user` or `admin`

### `sessions`

Required columns:

- `id`
- `user_id`
- `token_hash`
- `expires_at`
- `created_at`

Constraints:

- Foreign key to users
- Delete sessions when user is deleted

### `watch_titles`

Required columns:

- `id`
- `category`
- `title`
- `original_title`
- `normalized_title`
- `description`
- `poster_url`
- `backdrop_url`
- `release_date`
- `release_year`
- `genres_json`
- `languages_json`
- `runtime_minutes`
- `episode_count`
- `season_count`
- `metadata_provider`
- `external_provider_id`
- `imdb_id`
- `tmdb_id`
- `anilist_id`
- `mal_id`
- `imdb_rating`
- `rotten_tomatoes_rating`
- `my_anime_list_rating`
- `metacritic_rating`
- `metadata_fetched_at`
- `created_by_user_id`
- `created_at`
- `updated_at`

Constraints:

- `category` in `movie`, `anime`, `series`
- `created_by_user_id` foreign key to users
- Unique safe duplicate guard:
  - `category + metadata_provider + external_provider_id`
  - only when `external_provider_id` is not null

### `user_title_states`

This table is required in v1.

Purpose:

- Stores each user's personal saved state for a global title.
- Stores the user's own rating.
- Stores the user's own seen status.
- Allows multiple users to have different ratings/status for the same title.
- Enables calculating the global average platform rating for each title.

Required columns:

- `id`
- `user_id`
- `title_id`
- `user_rating`
- `seen_status`
- `created_at`
- `updated_at`

Constraints:

- `user_id` foreign key to users
- `title_id` foreign key to watch_titles
- Unique `user_id + title_id`
- `seen_status` in `seen`, `not_seen`
- `user_rating` is null or between 1 and 10
- Delete user states when the related user is deleted
- Delete user states when the related title is deleted

Type:

```ts
interface UserTitleState {
  id: string
  userId: string
  titleId: string
  userRating: number | null
  seenStatus: SeenStatus
  createdAt: string
  updatedAt: string
}
```

### Rating aggregation

The global rating shown for a title must be calculated from `user_title_states`.

Rules:

- `averageUserRating = AVG(user_title_states.user_rating)`
- Ignore rows where `user_rating IS NULL`
- `userRatingCount = COUNT(user_title_states.user_rating)`
- If there are no ratings, return:
  - `averageUserRating: null`
  - `userRatingCount: 0`

Do not calculate global rating from external ratings.

Recommended query behavior:

- List endpoints should include `averageUserRating`, `userRatingCount`, and the current user's own state when authenticated.
- Use SQL aggregation or a view/helper query.
- Avoid loading all state rows in application memory just to calculate averages.

---

## API Design

All API routes live under `server/api`.

### Auth

#### `POST /api/auth/register`

Body:

```ts
{
  name: string
  email: string
  password: string
}
```

Rules:

- Validate email format.
- Enforce password minimum length.
- Hash password.
- Default role: `user`.
- Return safe user object only.

#### `POST /api/auth/login`

Body:

```ts
{
  email: string
  password: string
}
```

Rules:

- Verify password.
- Create secure session.
- Set HTTP-only cookie.
- Return safe user object.

#### `POST /api/auth/logout`

Rules:

- Delete current session.
- Clear cookie.

#### `GET /api/auth/me`

Returns current safe user or `null`.

---

### Metadata

#### `GET /api/metadata/search`

Query:

```ts
{
  category: 'movie' | 'anime' | 'series'
  q: string
}
```

Rules:

- For `movie`, search TMDB movie endpoint.
- For `series`, search TMDB TV endpoint.
- For `anime`, search AniList or Jikan.
- Return normalized candidate list.
- Do not create DB rows here.

Response shape:

```ts
{
  results: MetadataCandidate[]
}
```

Candidate shape:

```ts
interface MetadataCandidate {
  provider: MetadataProvider
  externalProviderId: string
  category: WatchCategory

  title: string
  originalTitle: string | null
  description: string | null
  posterUrl: string | null
  releaseDate: string | null
  releaseYear: number | null

  providerRating: number | null
  providerRatingSource: string | null
}
```

#### `POST /api/metadata/resolve`

Body:

```ts
{
  provider: MetadataProvider
  externalProviderId: string
  category: WatchCategory
}
```

Rules:

- Fetch full metadata by provider ID.
- Return normalized metadata.
- Do not create DB rows here unless the endpoint is explicitly changed later.

---

### Titles

#### `GET /api/titles`

Query:

```ts
{
  category?: 'movie' | 'anime' | 'series'
  search?: string
  seenStatus?: 'seen' | 'not_seen'
  page?: number
  limit?: number
}
```

Rules:

- Public read is allowed if the app is meant to be browsable.
- If app is private, require auth.
- Sort default: newest first.
- Support pagination.
- Include `averageUserRating` and `userRatingCount`.
- If authenticated, include `currentUserRating`, `currentUserSeenStatus`, and `currentUserHasSaved`.

#### `POST /api/titles`

Auth required.

Body:

```ts
{
  category: WatchCategory
  provider: MetadataProvider
  externalProviderId: string
  userRating?: number | null
  seenStatus?: SeenStatus
}
```

Rules:

- Validate rating range.
- Resolve metadata from external provider.
- Prevent duplicate exact external item in same category.
- If the global title does not exist:
  - Create `watch_titles`.
  - Set `createdByUserId` to current user.
- If the global title already exists:
  - Reuse existing `watch_titles` row.
  - Do not duplicate metadata.
- Create or update `user_title_states` for the current user and title.
- Return the title with:
  - aggregate platform rating
  - current user's rating
  - current user's seen status

Do not allow normal users to create arbitrary manual metadata.

#### `PATCH /api/titles/:id/state`

Auth required.

Body:

```ts
{
  userRating?: number | null
  seenStatus?: SeenStatus
}
```

Rules:

- Updates only the current user's `user_title_states` row for this title.
- Creates the state row if it does not exist and the product allows saving existing global titles.
- Validate rating range.
- Do not update global metadata here.
- Return updated title with fresh aggregate rating.

#### `PATCH /api/titles/:id`

Admin auth required in v1.

Rules:

- Reserved for admin metadata corrections.
- Normal users must not edit global title metadata.

#### `DELETE /api/titles/:id/state`

Auth required.

Rules:

- Normal user removes only their own saved state for this title.
- This does not delete the global title row.
- Return success even if the state did not exist.

#### `DELETE /api/titles/:id`

Auth required.

Rules:

- Admin can delete any global title.
- Normal user can delete the global title only if:
  - they created the global title
  - no other users have saved states for it
- Otherwise normal users should only call `DELETE /api/titles/:id/state`.
- Deleting a global title cascades related `user_title_states` rows.

---

## Authorization Matrix

| Action | Guest | User | Admin |
|---|---:|---:|---:|
| View lists | Yes/Optional | Yes | Yes |
| Search metadata | Yes/Optional | Yes | Yes |
| Add title | No | Yes | Yes |
| Update own rating/status | No | Yes | Yes |
| Remove own saved state | No | Yes | Yes |
| Delete global title created by self with no other states | No | Yes | Yes |
| Delete any global title | No | No | Yes |
| Manage users | No | No | Yes |
| Manual metadata fallback | No | No | Yes |

---

## Frontend Pages

### `/`

Landing/dashboard page.

Show:

- Recent movies
- Recent anime
- Recent series
- Quick add button
- Auth status

### `/movies`

Movie list page.

Features:

- Search/filter
- Add movie
- Rating
- Seen status
- Delete button only for owner/admin

### `/anime`

Anime list page.

Same behavior as movies but category fixed to `anime`.

### `/series`

Series list page.

Same behavior as movies but category fixed to `series`.

### `/login`

Login form.

### `/register`

Register form.

### `/admin`

Admin-only page.

Features:

- List all users
- List all titles
- Remove any title
- Future: promote/demote users

---

## Main Components

### `TitleCard.vue`

Props:

```ts
{
  title: WatchTitle
  currentUser: SafeUser | null
}
```

Responsibilities:

- Display poster
- Display title
- Display category
- Display genres
- Display external ratings if available
- Display platform average rating
- Display number of user ratings
- Display current user's rating
- Display current user's seen status
- Show state/remove controls based on authentication
- Show global delete controls only for admin or allowed creator case

### `AddTitleModal.vue`

Responsibilities:

1. Select category.
2. Type search query.
3. Fetch metadata candidates.
4. User selects exact candidate.
5. User sets optional rating and seen status.
6. Submit to `POST /api/titles`.

### `RatingInput.vue`

Rules:

- Accept values 1 to 10.
- Support empty/null.
- Show validation errors.

### `SeenStatusToggle.vue`

Values:

- `seen`
- `not_seen`

---

## Shared Types

Create shared types in `shared/types/title.ts`:

```ts
export type WatchCategory = 'movie' | 'anime' | 'series'
export type SeenStatus = 'seen' | 'not_seen'
export type UserRole = 'user' | 'admin'
export type MetadataProvider = 'tmdb' | 'anilist' | 'jikan' | 'manual'
```

---

## Validation Schemas

Use Zod.

### Title create schema

```ts
import { z } from 'zod'

export const createTitleSchema = z.object({
  category: z.enum(['movie', 'anime', 'series']),
  provider: z.enum(['tmdb', 'anilist', 'jikan']),
  externalProviderId: z.string().min(1),
  userRating: z.number().min(1).max(10).nullable().optional(),
  seenStatus: z.enum(['seen', 'not_seen']).default('not_seen')
})

export const upsertUserTitleStateSchema = z.object({
  userRating: z.number().min(1).max(10).nullable().optional(),
  seenStatus: z.enum(['seen', 'not_seen']).default('not_seen')
})
```

### User title state update schema

```ts
import { z } from 'zod'

export const updateUserTitleStateSchema = z.object({
  userRating: z.number().min(1).max(10).nullable().optional(),
  seenStatus: z.enum(['seen', 'not_seen']).optional()
})
```

### Admin title metadata update schema

```ts
import { z } from 'zod'

export const updateTitleMetadataSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  posterUrl: z.string().url().nullable().optional(),
  backdropUrl: z.string().url().nullable().optional(),
  genres: z.array(z.string()).optional(),
  languages: z.array(z.string()).optional()
})
```

### Metadata search schema

```ts
import { z } from 'zod'

export const metadataSearchSchema = z.object({
  category: z.enum(['movie', 'anime', 'series']),
  q: z.string().trim().min(2).max(120)
})
```

---

## Metadata Normalization

All provider-specific clients must return this normalized shape:

```ts
interface NormalizedMetadata {
  provider: MetadataProvider
  externalProviderId: string
  category: WatchCategory

  title: string
  originalTitle: string | null
  normalizedTitle: string

  description: string | null
  posterUrl: string | null
  backdropUrl: string | null

  releaseDate: string | null
  releaseYear: number | null

  genres: string[]
  languages: string[]

  runtimeMinutes: number | null
  episodeCount: number | null
  seasonCount: number | null

  imdbId: string | null
  tmdbId: string | null
  anilistId: string | null
  malId: string | null

  imdbRating: number | null
  rottenTomatoesRating: number | null
  myAnimeListRating: number | null
  metacriticRating: number | null
}
```

Rules:

- Arrays are stored as JSON in SQLite.
- Nullable fields must remain `null`, not empty strings.
- Normalize title for duplicate detection.
- Do not overwrite existing metadata with worse/null metadata unless explicitly refreshing.

---

## Duplicate Prevention

When adding a title:

1. Resolve external metadata.
2. Check existing title by:
   - category
   - metadata provider
   - external provider ID
3. If found:
   - Do not create a duplicate.
   - Return the existing title.
4. If not found:
   - Create the row.

Do not rely only on text title matching.

---

## Permissions Helpers

Create `server/utils/requireAuth.ts`.

Expected behavior:

- Reads session cookie.
- Validates session.
- Loads user.
- Throws 401 if missing/invalid.
- Returns safe user.

Create `server/utils/requireAdmin.ts`.

Expected behavior:

- Calls `requireAuth`.
- Throws 403 if role is not `admin`.
- Returns safe admin user.

Create `server/utils/canManageTitle.ts`.

```ts
export function canManageTitleMetadata(user: SafeUser) {
  return user.role === 'admin'
}

export function canDeleteGlobalTitle(
  user: SafeUser,
  title: WatchTitle,
  otherUserStateCount: number
) {
  return user.role === 'admin' || (
    title.createdByUserId === user.id && otherUserStateCount === 0
  )
}

export function canManageOwnTitleState(user: SafeUser, stateUserId: string) {
  return user.role === 'admin' || user.id === stateUserId
}
```

---

## Error Handling

Use consistent API errors.

Recommended shape:

```ts
{
  statusCode: number
  message: string
  code: string
  details?: unknown
}
```

Common errors:

- `VALIDATION_ERROR`
- `UNAUTHORIZED`
- `FORBIDDEN`
- `NOT_FOUND`
- `DUPLICATE_TITLE`
- `METADATA_NOT_FOUND`
- `METADATA_PROVIDER_ERROR`
- `INTERNAL_SERVER_ERROR`

Never expose provider API secrets, stack traces, or raw SQL errors to the client.

---

## Security Requirements

- Hash passwords with `argon2` or `bcrypt`.
- Store sessions as hashed tokens.
- Use HTTP-only cookies.
- Use secure cookies in production.
- Validate every request body/query with Zod.
- Enforce ownership on update/delete.
- Never trust client-provided user IDs.
- Never trust client-provided metadata.
- Rate-limit auth and metadata search endpoints later.
- Sanitize all user-facing text output.
- Do not expose `.env` values.

---

## UX Requirements

### Add title flow

1. User chooses category.
2. User enters a search term.
3. App fetches candidate metadata.
4. User selects the exact title.
5. User optionally sets their own rating.
6. User sets their own seen status.
7. App creates or reuses the global title.
8. App creates/updates that user's `user_title_states` row.
9. List updates immediately with fresh average rating.

### Empty states

Each list must have a friendly empty state:

- Movie: “No movies added yet.”
- Anime: “No anime added yet.”
- Series: “No series added yet.”

### Loading states

Use loading states for:

- Metadata search
- Creating title
- Updating rating/status
- Deleting title
- Auth actions

### Error states

Show readable user-facing messages.

Do not show raw backend errors.

---

## Testing Checklist

### Unit tests

Test:

- Rating validation
- Category validation
- Permission checks
- Metadata normalization
- Duplicate detection
- Auth helpers
- Average rating calculation
- Per-user title state upsert

### API tests

Test:

- Register
- Login
- Current user
- Add title
- Add duplicate title and reuse global row
- Create/update own title state
- Prevent updating another user's title state
- Remove own saved state
- Calculate average rating after multiple user ratings
- Admin can update/delete any global title
- Delete global title cascades user states

### UI tests

Test:

- Add title modal flow
- Category pages
- Own state remove button
- Admin controls
- Rating input boundaries
- Average rating display
- Current user's rating/status display

---

## Seed Data

Create a seed script with:

- One admin user
- One normal user
- Optional sample movie/anime/series from real provider IDs

Do not seed fake metadata unless clearly marked as test-only.

Suggested default users:

```txt
admin@example.com
user@example.com
```

Passwords must be generated or documented only for local development.

---

## Migration Strategy

Use Drizzle migrations.

Rules:

- Every schema change must create a migration.
- Do not manually edit production SQLite DB.
- Keep migrations committed.
- Use seed scripts only for local development.

---

## Performance Notes

- Use pagination on list endpoints.
- Do not fetch full metadata repeatedly on list render.
- Store fetched metadata locally.
- Add indexes:
  - `watch_titles.category`
  - `watch_titles.created_by_user_id`
  - `watch_titles.normalized_title`
  - `watch_titles.metadata_provider + external_provider_id`
- Cache external metadata search results later if API limits become a problem.
- Optimize poster images using provider image sizes when possible.

---

## Nuxt Implementation Notes

- Keep API handlers in `server/api`.
- Keep server-only code in `server/`.
- Keep shared types and validation in `shared/`.
- Use `useFetch` or `$fetch` from frontend composables.
- Never import server-only files into client components.
- Keep secrets in server runtime config only.
- Use route middleware for protected pages.
- Use server utilities for protected API routes.

---

## Minimum Viable Product Scope

MVP must include:

- Register/login/logout
- Session auth
- User roles
- Three category pages
- Metadata search
- Exact candidate selection
- Add title
- List titles
- Update own rating/status through `user_title_states`
- Remove own saved state
- Calculate and display average platform rating per title
- Admin delete any global title
- SQLite schema and migrations

Do not include in MVP unless requested:

- Comments
- Likes
- Social following
- Per-user private lists
- Recommendation engine
- Watch providers/streaming availability
- Advanced analytics
- Mobile app

---

## Future Improvements

Possible future versions:

- Per-user watch state table
- Private lists
- Public profiles
- IMDb/Rotten Tomatoes/Metacritic integrations
- MyAnimeList sync
- Import/export watch list
- Recommendation engine
- Advanced filters
- Multi-language UI
- PWA support
- Admin metadata refresh panel
- Background jobs for metadata refresh
- Image proxy/cache
- PostgreSQL migration

---

## Definition of Done

A task is done only when:

- TypeScript passes.
- Validation is implemented.
- Auth and permissions are enforced.
- Database migration exists.
- UI has loading and error states.
- API returns consistent responses.
- No secrets are exposed.
- Normal users cannot modify/delete others' title states.
- Normal users cannot delete global titles with other users' states.
- Admins can manage all global titles.
- Metadata comes from provider APIs, not manual guessing.
- Per-user rating is nullable or between 1 and 10.
- Average title rating is calculated from all non-null user ratings.
- The feature works for movie, anime, and series categories.

---

## Development Order for AI Agents

Follow this order:

1. Initialize Nuxt 4 project.
2. Install dependencies.
3. Configure TypeScript strictness.
4. Configure SQLite and Drizzle.
5. Create database schema.
6. Create migrations.
7. Add auth services.
8. Add auth API routes.
9. Add shared types and validators.
10. Add metadata provider clients.
11. Add metadata search/resolve API.
12. Add title API routes.
13. Add user title state API routes.
14. Add average rating aggregation queries.
15. Add frontend auth pages.
16. Add category list pages.
17. Add add-title modal.
18. Add rating/status update UI.
19. Add remove-own-state behavior.
20. Add global delete permissions.
21. Add admin page.
22. Add seed script.
23. Add tests.
24. Polish UI and error handling.

---

## Important Product Decision

Rating and seen status are per-user features.

Therefore:

- `watch_titles` stores global canonical metadata only.
- `user_title_states` stores each user's rating and seen status.
- The title's displayed platform rating is the average of all non-null user ratings in `user_title_states`.
- Removing a title from a normal user's list removes only that user's state.
- Admin global deletion removes the canonical title and all related states.

This is the confirmed architecture for MVP.
