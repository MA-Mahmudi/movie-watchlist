import { useDb } from './client'
import { users, watchTitles, userTitleStates } from './schema'
import { eq, and } from 'drizzle-orm'
import { hashPassword } from '../services/auth/password'
import { randomBytes } from 'node:crypto'

function generateId(): string {
  return randomBytes(16).toString('hex')
}

function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]/g, '').trim()
}

async function seedUsers(db: ReturnType<typeof useDb>) {
  const adminEmail = 'admin@example.com'
  const userEmail = 'user@example.com'

  let adminId: string | undefined
  let userId: string | undefined

  const existingAdmin = db.select().from(users).where(eq(users.email, adminEmail)).get()
  if (!existingAdmin) {
    const passwordHash = await hashPassword('admin123')
    adminId = generateId()
    db.insert(users).values({
      id: adminId,
      name: 'Admin',
      email: adminEmail,
      passwordHash,
      role: 'admin'
    }).run()
    console.log('  Created admin user: admin@example.com / admin123')
  } else {
    adminId = existingAdmin.id
    console.log('  Admin user already exists')
  }

  const existingUser = db.select().from(users).where(eq(users.email, userEmail)).get()
  if (!existingUser) {
    const passwordHash = await hashPassword('user1234')
    userId = generateId()
    db.insert(users).values({
      id: userId,
      name: 'User',
      email: userEmail,
      passwordHash,
      role: 'user'
    }).run()
    console.log('  Created normal user: user@example.com / user1234')
  } else {
    userId = existingUser.id
    console.log('  Normal user already exists')
  }

  return { adminId: adminId!, userId: userId! }
}

function buildManualTitle(
  category: 'movie' | 'anime' | 'series',
  title: string,
  createdByUserId: string
) {
  const id = generateId()
  const now = new Date().toISOString()
  const normalized = normalizeTitle(title)

  return {
    id,
    category,
    title,
    originalTitle: null,
    normalizedTitle: normalized,
    description: null,
    posterUrl: null,
    backdropUrl: null,
    releaseDate: null,
    releaseYear: null,
    genresJson: '[]',
    languagesJson: '[]',
    runtimeMinutes: null,
    episodeCount: null,
    seasonCount: null,
    metadataProvider: 'manual' as const,
    externalProviderId: null,
    imdbId: null,
    tmdbId: null,
    anilistId: null,
    malId: null,
    imdbRating: null,
    rottenTomatoesRating: null,
    myAnimeListRating: null,
    metacriticRating: null,
    metadataFetchedAt: null,
    createdByUserId,
    createdAt: now,
    updatedAt: now
  }
}

async function seedTitleManual(
  db: ReturnType<typeof useDb>,
  category: 'movie' | 'anime' | 'series',
  title: string,
  createdByUserId: string
) {
  const normalized = normalizeTitle(title)
  const existing = db.select().from(watchTitles).where(
    and(
      eq(watchTitles.category, category),
      eq(watchTitles.normalizedTitle, normalized)
    )
  ).get()

  if (existing) {
    console.log(`  Title already exists: "${title}"`)
    return existing
  }

  const data = buildManualTitle(category, title, createdByUserId)
  db.insert(watchTitles).values(data).run()
  console.log(`  Created title: "${title}" (${category}, seed-only)`)
  return data
}

async function seedUserState(
  db: ReturnType<typeof useDb>,
  userId: string,
  titleId: string,
  rating: number | null,
  seenStatus: 'seen' | 'not_seen'
) {
  const existing = db.select().from(userTitleStates).where(
    and(
      eq(userTitleStates.userId, userId),
      eq(userTitleStates.titleId, titleId)
    )
  ).get()

  if (existing) {
    db.update(userTitleStates).set({
      userRating: rating,
      seenStatus,
      updatedAt: new Date().toISOString()
    }).where(eq(userTitleStates.id, existing.id)).run()
    console.log(`  Updated user state for title ${titleId}`)
    return
  }

  db.insert(userTitleStates).values({
    id: generateId(),
    userId,
    titleId,
    userRating: rating,
    seenStatus,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }).run()
  console.log(`  Created user state: rating=${rating}, seen=${seenStatus}`)
}

async function main() {
  console.log('=== Seeding Watch List Platform ===\n')

  const db = useDb()

  console.log('[Users]')
  const { adminId, userId } = await seedUsers(db)
  console.log()

  console.log('[Titles — seed-only manual entries]')
  console.log('  (External APIs unreachable; using test-only manual titles)')

  const titles = [
    { category: 'movie' as const, title: 'Fight Club' },
    { category: 'movie' as const, title: 'Inception' },
    { category: 'movie' as const, title: 'The Matrix' },
    { category: 'series' as const, title: 'Breaking Bad' },
    { category: 'series' as const, title: 'Stranger Things' },
    { category: 'anime' as const, title: 'Attack on Titan' },
    { category: 'anime' as const, title: 'Cowboy Bebop' }
  ]

  const titleRecords: Record<string, typeof titles[number] & { id: string }> = {}

  for (const t of titles) {
    const record = await seedTitleManual(db, t.category, t.title, adminId)
    titleRecords[t.title] = { ...t, id: record.id }
  }

  console.log()

  console.log('[User Title States]')
  const states = [
    { title: 'Fight Club', rating: 9, seen: 'seen' as const },
    { title: 'Inception', rating: 8, seen: 'seen' as const },
    { title: 'The Matrix', rating: null, seen: 'not_seen' as const },
    { title: 'Breaking Bad', rating: 10, seen: 'seen' as const },
    { title: 'Stranger Things', rating: null, seen: 'not_seen' as const },
    { title: 'Attack on Titan', rating: null, seen: 'not_seen' as const },
    { title: 'Cowboy Bebop', rating: 7, seen: 'seen' as const }
  ]

  for (const s of states) {
    const record = titleRecords[s.title]
    if (!record) continue
    console.log(`  "${s.title}":`)
    await seedUserState(db, userId, record.id, s.rating, s.seen)
  }

  console.log()
  console.log('=== Seeding complete ===')
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
