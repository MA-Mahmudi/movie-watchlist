// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'

let mockSearchResults: { value: any[] } = { value: [] }

vi.stubGlobal('useMetadataSearch', () => ({
  search: vi.fn(),
  results: mockSearchResults,
  loading: ref(false),
  error: ref(null),
}))

const mockCreateTitle = vi.fn().mockResolvedValue({ id: 'new-1', title: 'Test' })

vi.stubGlobal('useTitles', () => ({
  create: mockCreateTitle,
  updateState: vi.fn(),
  removeState: vi.fn(),
  deleteTitle: vi.fn(),
  list: vi.fn(),
  loading: ref(false),
  error: ref(null),
}))

describe('AddTitleModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSearchResults.value = []
  })

  async function createModal() {
    const AddTitleModal = (await import('~/app/components/titles/AddTitleModal.vue')).default
    return mount(AddTitleModal, {
      props: {},
      global: {
        stubs: {
          UModal: { template: '<div><slot /></div>' },
          UCard: { template: '<div><slot name="header" /><slot /></div>' },
          UButton: { template: '<button @click="$emit(\'click\')"><slot /></button>' },
          UFormGroup: { template: '<div><label>{{ $attrs.label }}</label><slot /></div>' },
          USelect: { template: '<select><slot /></select>' },
          UInput: { template: '<input />' },
          RatingInput: { template: '<div class="mock-rating" />' },
          SeenStatusToggle: { template: '<div class="mock-seen" />' }
        }
      }
    })
  }

  it('renders category and search fields', async () => {
    const wrapper = await createModal()
    expect(wrapper.text()).toContain('Category')
    expect(wrapper.text()).toContain('Search')
  })

  it('displays search results when metadata search returns', async () => {
    const wrapper = await createModal()
    wrapper.vm.searchResults = [
      { provider: 'tmdb', externalProviderId: '550', title: 'Fight Club', releaseYear: 1999, providerRating: 8.4, posterUrl: null }
    ]
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('Fight Club')
  })

  it('calls create when handleAdd is invoked', async () => {
    mockSearchResults.value = [
      { provider: 'tmdb', externalProviderId: '550', title: 'Fight Club', category: 'movie', releaseYear: 1999, providerRating: 8.4, posterUrl: null }
    ]

    const wrapper = await createModal()
    await wrapper.vm.$nextTick()

    wrapper.vm.selectedCandidate = mockSearchResults.value[0]
    await wrapper.vm.$nextTick()

    await wrapper.vm.handleAdd()

    expect(mockCreateTitle).toHaveBeenCalledWith({
      category: 'movie',
      provider: 'tmdb',
      externalProviderId: '550',
      userRating: null,
      seenStatus: 'not_seen'
    })
  })

  it('emits close when close method is called', async () => {
    const wrapper = await createModal()
    wrapper.vm.close()
    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('resets search when category changes', async () => {
    const wrapper = await createModal()
    wrapper.vm.searchResults = [{ provider: 'tmdb', externalProviderId: '1', title: 'Test' }]
    wrapper.vm.resetSearch()

    expect(wrapper.vm.searchResults).toEqual([])
    expect(wrapper.vm.selectedCandidate).toBeNull()
    expect(wrapper.vm.step2done).toBe(false)
  })
})
