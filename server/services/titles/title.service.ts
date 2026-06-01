import { useDb } from '../../db/client'
import { watchTitles, userTitleStates } from '../../db/schema'
import { eq, and, like, sql, isNull, count } from 'drizzle-orm'
import type { SafeUser } from '../../../shared/types/auth'
import type { WatchCategory, SeenStatus, MetadataProvider } from '../../../shared/types/title'
import { resolveMetadata } from '../metadata/metadata.service'
import { randomBytes } from 'node:crypto'
import { canDeleteGlobalTitle, canManageOwnTitleState } from '../../utils/canManageTitle'
import { notFound, forbidden, sendError } from '../../utils/errors'

function generateId(): string {
  return randomBytes(16).toString('hex')
}

interface ListTitlesOptions {
  category?: WatchCategory
  search?: string
  seenStatus?: SeenStatus
  page: number
  limit: number
  currentUser?: SafeUser | null
}

interface TitleWithState {
  id: string
  category: string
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
  metadataProvider: string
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
  currentUserRating: number | null
  currentUserSeenStatus: string | null
  currentUserHasSaved: boolean
  metadataFetchedAt: string | null
  createdByUserId: string
  createdAt: string
  updatedAt: string
}

export function listTitles(options: ListTitlesOptions) {
  const db = useDb()
  const { category, search, seenStatus, page, limit, currentUser } = options
  const offset = (page - 1) * limit

  const conditions: any[] = []

  if (category) {
    conditions.push(eq(watchTitles.category, category))
  }

  if (search) {
    const normalized = search.toLowerCase().replace(/[^a-z0-9]/g, '')
    conditions.push(like(watchTitles.normalizedTitle, `%${normalized}%`))
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined

  const aggSubquery = db.select({
    titleId: userTitleStates.titleId,
    avgRating: sql<number>`ROUND(AVG(${userTitleStates.userRating}), 1)`.as('avg_rating'),
    ratingCount: count(userTitleStates.userRating).as('rating_count')
  })
    .from(userTitleStates)
    .where(isNull(userTitleStates.userRating))
    .groupBy(userTitleStates.titleId)

  const titles = db.select().from(watchTitles)
    .where(whereClause)
    .orderBy(sql`${watchTitles.createdAt} DESC`)
    .limit(limit)
    .offset(offset)
    .all()

  const results = titles.map((t: any) => {
    const genres = safeJsonParse(t.genresJson, [])
    const languages = safeJsonParse(t.languagesJson, [])

    const states = db.select().from(userTitleStates)
      .where(eq(userTitleStates.titleId, t.id))
      .all()

    const ratings = states.filter((s: any) => s.userRating !== null).map((s: any) => s.userRating)
    const avgRating = ratings.length > 0
      ? Math.round((ratings.reduce((a: number, b: number) => a + b, 0) / ratings.length) * 10) / 10
      : null

    let currentUserRating: number | null = null
    let currentUserSeenStatus: string | null = null
    let currentUserHasSaved = false

    if (currentUser) {
      const myState = states.find((s: any) => s.userId === currentUser.id)
      if (myState) {
        currentUserRating = myState.userRating
        currentUserSeenStatus = myState.seenStatus
        currentUserHasSaved = true
      }
    }

    // Filter by seenStatus if specified
    if (seenStatus && currentUser) {
      if (currentUserSeenStatus !== seenStatus) {
        return null
      }
    }

    return {
      id: t.id,
      category: t.category,
      title: t.title,
      originalTitle: t.originalTitle,
      normalizedTitle: t.normalizedTitle,
      description: t.description,
      posterUrl: t.posterUrl,
      backdropUrl: t.backdropUrl,
      releaseDate: t.releaseDate,
      releaseYear: t.releaseYear,
      genres,
      languages,
      runtimeMinutes: t.runtimeMinutes,
      episodeCount: t.episodeCount,
      seasonCount: t.seasonCount,
      metadataProvider: t.metadataProvider,
      externalProviderId: t.externalProviderId,
      imdbId: t.imdbId,
      tmdbId: t.tmdbId,
      anilistId: t.anilistId,
      malId: t.malId,
      imdbRating: t.imdbRating,
      rottenTomatoesRating: t.rottenTomatoesRating,
      myAnimeListRating: t.myAnimeListRating,
      metacriticRating: t.metacriticRating,
      averageUserRating: avgRating,
      userRatingCount: ratings.length,
      currentUserRating,
      currentUserSeenStatus,
      currentUserHasSaved,
      metadataFetchedAt: t.metadataFetchedAt,
      createdByUserId: t.createdByUserId,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt
    }
  }).filter(Boolean)

  const totalCount = db.select({ count: count() }).from(watchTitles).where(whereClause).get()

  return {
    titles: results,
    total: totalCount?.count || 0,
    page,
    limit,
    totalPages: Math.ceil((totalCount?.count || 0) / limit)
  }
}

export function getTitleById(id: string, currentUser?: SafeUser | null): TitleWithState | null {
  const db = useDb()
  const t = db.select().from(watchTitles).where(eq(watchTitles.id, id)).get()
  if (!t) return null

  const genres = safeJsonParse(t.genresJson, [])
  const languages = safeJsonParse(t.languagesJson, [])

  const states = db.select().from(userTitleStates)
    .where(eq(userTitleStates.titleId, id))
    .all()

  const ratings = states.filter((s: any) => s.userRating !== null).map((s: any) => s.userRating)
  const avgRating = ratings.length > 0
    ? Math.round((ratings.reduce((a: number, b: number) => a + b, 0) / ratings.length) * 10) / 10
    : null

  let currentUserRating: number | null = null
  let currentUserSeenStatus: string | null = null
  let currentUserHasSaved = false

  if (currentUser) {
    const myState = states.find((s: any) => s.userId === currentUser.id)
    if (myState) {
      currentUserRating = myState.userRating
      currentUserSeenStatus = myState.seenStatus
      currentUserHasSaved = true
    }
  }

  return {
    id: t.id,
    category: t.category,
    title: t.title,
    originalTitle: t.originalTitle,
    normalizedTitle: t.normalizedTitle,
    description: t.description,
    posterUrl: t.posterUrl,
    backdropUrl: t.backdropUrl,
    releaseDate: t.releaseDate,
    releaseYear: t.releaseYear,
    genres,
    languages,
    runtimeMinutes: t.runtimeMinutes,
    episodeCount: t.episodeCount,
    seasonCount: t.seasonCount,
    metadataProvider: t.metadataProvider,
    externalProviderId: t.externalProviderId,
    imdbId: t.imdbId,
    tmdbId: t.tmdbId,
    anilistId: t.anilistId,
    malId: t.malId,
    imdbRating: t.imdbRating,
    rottenTomatoesRating: t.rottenTomatoesRating,
    myAnimeListRating: t.myAnimeListRating,
    metacriticRating: t.metacriticRating,
    averageUserRating: avgRating,
    userRatingCount: ratings.length,
    currentUserRating,
    currentUserSeenStatus,
    currentUserHasSaved,
    metadataFetchedAt: t.metadataFetchedAt,
    createdByUserId: t.createdByUserId,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt
  }
}

export async function createTitle(
  category: WatchCategory,
  provider: MetadataProvider,
  externalProviderId: string,
  currentUser: SafeUser,
  userRating?: number | null,
  seenStatus?: SeenStatus
) {
  const db = useDb()

  // Resolve metadata from provider
  const metadata = await resolveMetadata(provider, externalProviderId, category)

  // Check for existing title by category + provider + external id
  const existing = db.select().from(watchTitles)
    .where(
      and(
        eq(watchTitles.category, category),
        eq(watchTitles.metadataProvider, provider),
        eq(watchTitles.externalProviderId, externalProviderId)
      )
    )
    .get()

  let titleId: string

  if (existing) {
    titleId = existing.id
  } else {
    titleId = generateId()
    db.insert(watchTitles).values({
      id: titleId,
      category: metadata.category,
      title: metadata.title,
      originalTitle: metadata.originalTitle,
      normalizedTitle: metadata.normalizedTitle,
      description: metadata.description,
      posterUrl: metadata.posterUrl,
      backdropUrl: metadata.backdropUrl,
      releaseDate: metadata.releaseDate,
      releaseYear: metadata.releaseYear,
      genresJson: JSON.stringify(metadata.genres),
      languagesJson: JSON.stringify(metadata.languages),
      runtimeMinutes: metadata.runtimeMinutes,
      episodeCount: metadata.episodeCount,
      seasonCount: metadata.seasonCount,
      metadataProvider: metadata.provider,
      externalProviderId: metadata.externalProviderId,
      imdbId: metadata.imdbId,
      tmdbId: metadata.tmdbId,
      anilistId: metadata.anilistId,
      malId: metadata.malId,
      imdbRating: metadata.imdbRating,
      rottenTomatoesRating: metadata.rottenTomatoesRating,
      myAnimeListRating: metadata.myAnimeListRating,
      metacriticRating: metadata.metacriticRating,
      metadataFetchedAt: new Date().toISOString(),
      createdByUserId: currentUser.id
    }).run()
  }

  // Upsert user_title_states
  const existingState = db.select().from(userTitleStates)
    .where(
      and(
        eq(userTitleStates.userId, currentUser.id),
        eq(userTitleStates.titleId, titleId)
      )
    )
    .get()

  if (existingState) {
    db.update(userTitleStates)
      .set({
        userRating: userRating !== undefined ? userRating : existingState.userRating,
        seenStatus: seenStatus || existingState.seenStatus,
        updatedAt: new Date().toISOString()
      })
      .where(eq(userTitleStates.id, existingState.id))
      .run()
  } else {
    db.insert(userTitleStates).values({
      id: generateId(),
      userId: currentUser.id,
      titleId,
      userRating: userRating ?? null,
      seenStatus: seenStatus || 'not_seen'
    }).run()
  }

  return getTitleById(titleId, currentUser)
}

export function updateTitleState(
  titleId: string,
  currentUser: SafeUser,
  data: { userRating?: number | null; seenStatus?: SeenStatus }
) {
  const db = useDb()

  const title = db.select().from(watchTitles).where(eq(watchTitles.id, titleId)).get()
  if (!title) {
    throw { statusCode: 404, message: 'Title not found', code: 'NOT_FOUND' }
  }

  const existingState = db.select().from(userTitleStates)
    .where(
      and(
        eq(userTitleStates.userId, currentUser.id),
        eq(userTitleStates.titleId, titleId)
      )
    )
    .get()

  if (existingState) {
    const updateData: any = { updatedAt: new Date().toISOString() }
    if (data.userRating !== undefined) updateData.userRating = data.userRating
    if (data.seenStatus !== undefined) updateData.seenStatus = data.seenStatus

    db.update(userTitleStates)
      .set(updateData)
      .where(eq(userTitleStates.id, existingState.id))
      .run()
  } else {
    db.insert(userTitleStates).values({
      id: generateId(),
      userId: currentUser.id,
      titleId,
      userRating: data.userRating ?? null,
      seenStatus: data.seenStatus || 'not_seen'
    }).run()
  }

  return getTitleById(titleId, currentUser)
}

export function removeTitleState(titleId: string, currentUser: SafeUser) {
  const db = useDb()

  const existingState = db.select().from(userTitleStates)
    .where(
      and(
        eq(userTitleStates.userId, currentUser.id),
        eq(userTitleStates.titleId, titleId)
      )
    )
    .get()

  if (existingState) {
    db.delete(userTitleStates).where(eq(userTitleStates.id, existingState.id)).run()
  }

  return { success: true }
}

export function deleteTitle(titleId: string, currentUser: SafeUser) {
  const db = useDb()

  const title = db.select().from(watchTitles).where(eq(watchTitles.id, titleId)).get()
  if (!title) {
    throw { statusCode: 404, message: 'Title not found', code: 'NOT_FOUND' }
  }

  const otherStatesCount = db.select({ count: count() }).from(userTitleStates)
    .where(
      and(
        eq(userTitleStates.titleId, titleId),
        sql`${userTitleStates.userId} != ${currentUser.id}`
      )
    )
    .get()

  if (!canDeleteGlobalTitle(currentUser, title, otherStatesCount?.count || 0)) {
    throw {
      statusCode: 403,
      message: otherStatesCount?.count && otherStatesCount.count > 0
        ? 'Cannot delete: other users have saved this title'
        : 'You can only delete titles you created',
      code: 'FORBIDDEN'
    }
  }

  db.delete(watchTitles).where(eq(watchTitles.id, titleId)).run()
  return { success: true }
}

function safeJsonParse(str: string | null | undefined, fallback: any[]): any[] {
  if (!str) return fallback
  try {
    return JSON.parse(str)
  } catch {
    return fallback
  }
}
