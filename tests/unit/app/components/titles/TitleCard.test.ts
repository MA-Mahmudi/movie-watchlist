// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'

const mockUpdateState = vi.fn()
const mockRemoveState = vi.fn().mockResolvedValue(undefined)
const mockDeleteTitle = vi.fn().mockResolvedValue(undefined)

vi.stubGlobal('useTitles', () => ({
  updateState: mockUpdateState,
  removeState: mockRemoveState,
  deleteTitle: mockDeleteTitle,
  list: vi.fn(),
  create: vi.fn(),
  loading: ref(false),
  error: ref(null),
}))

const baseTitle = {
  id: 'title-1',
  category: 'movie',
  title: 'Fight Club',
  originalTitle: 'Fight Club',
  normalizedTitle: 'fightclub',
  description: 'A movie.',
  posterUrl: 'https://image.tmdb.org/t/p/w342/poster.jpg',
  backdropUrl: null,
  releaseDate: '1999-10-15',
  releaseYear: 1999,
  genres: ['Drama', 'Thriller'],
  languages: ['English'],
  runtimeMinutes: 139,
  episodeCount: null,
  seasonCount: null,
  metadataProvider: 'tmdb',
  externalProviderId: '550',
  imdbId: 'tt0137523',
  tmdbId: '550',
  anilistId: null,
  malId: null,
  imdbRating: null,
  rottenTomatoesRating: null,
  myAnimeListRating: null,
  metacriticRating: null,
  averageUserRating: 8.5,
  userRatingCount: 10,
  currentUserRating: 7,
  currentUserSeenStatus: 'seen',
  currentUserHasSaved: true,
  metadataFetchedAt: '2024-01-01',
  createdByUserId: 'user-1',
  createdAt: '2024-01-01',
  updatedAt: '2024-01-01'
}

const currentUser = {
  id: 'user-1',
  name: 'Test User',
  email: 'test@test.com',
  role: 'user' as const,
  createdAt: '2024-01-01'
}

const adminUser = {
  id: 'admin-1',
  name: 'Admin',
  email: 'admin@test.com',
  role: 'admin' as const,
  createdAt: '2024-01-01'
}

async function mountCard(title: any, user: any) {
  const TitleCard = (await import('~/app/components/titles/TitleCard.vue')).default
  return mount(TitleCard, {
    props: { title, currentUser: user },
    global: {
      stubs: {
        UCard: { template: '<div><slot /></div>' },
        UButton: { template: '<button @click="$emit(\'click\')"><slot /></button>' },
        RatingInput: { template: '<div class="mock-rating" />' },
        SeenStatusToggle: { template: '<div class="mock-seen" />' }
      }
    }
  })
}

describe('TitleCard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders title, year and genres', async () => {
    const wrapper = await mountCard(baseTitle, null)
    expect(wrapper.text()).toContain('Fight Club')
    expect(wrapper.text()).toContain('1999')
    expect(wrapper.text()).toContain('Drama')
    expect(wrapper.text()).toContain('Thriller')
  })

  it('shows average rating and count', async () => {
    const wrapper = await mountCard(baseTitle, null)
    expect(wrapper.text()).toContain('8.5')
    expect(wrapper.text()).toContain('10')
  })

  it('shows "No ratings" when no average', async () => {
    const wrapper = await mountCard({ ...baseTitle, averageUserRating: null, userRatingCount: 0 }, null)
    expect(wrapper.text()).toContain('No ratings')
  })

  it('shows controls for authenticated user', async () => {
    const wrapper = await mountCard(baseTitle, currentUser)
    expect(wrapper.find('.mock-rating').exists()).toBe(true)
    expect(wrapper.find('.mock-seen').exists()).toBe(true)
  })

  it('hides controls when no current user', async () => {
    const wrapper = await mountCard(baseTitle, null)
    expect(wrapper.find('.mock-rating').exists()).toBe(false)
    expect(wrapper.find('.mock-seen').exists()).toBe(false)
  })

  it('shows global delete for admin', async () => {
    const wrapper = await mountCard(baseTitle, adminUser)
    expect(wrapper.text()).toContain('Delete')
  })

  it('shows "Delete (Global)" for creator', async () => {
    const wrapper = await mountCard(baseTitle, currentUser)
    expect(wrapper.text()).toContain('Delete (Global)')
  })
})
