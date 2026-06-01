import { vi } from 'vitest'
import { readBody, getCookie, setResponseStatus } from 'h3'
import { ref, computed, watch, onMounted, onUnmounted, onBeforeMount, nextTick } from 'vue'

vi.stubGlobal('useRuntimeConfig', () => ({
  tmdbApiKey: 'test-api-key',
  anilistApiUrl: 'https://graphql.anilist.co',
  jikanApiUrl: 'https://api.jikan.moe/v4'
}))

vi.stubGlobal('$fetch', vi.fn())

vi.stubGlobal('navigateTo', vi.fn())
vi.stubGlobal('useRouter', () => ({ push: vi.fn(), replace: vi.fn() }))
vi.stubGlobal('useRoute', () => ({ params: {}, query: {} }))

vi.stubGlobal('readBody', readBody)
vi.stubGlobal('getCookie', getCookie)
vi.stubGlobal('setResponseStatus', setResponseStatus)

vi.stubGlobal('ref', ref)
vi.stubGlobal('computed', computed)
vi.stubGlobal('watch', watch)
vi.stubGlobal('onMounted', onMounted)
vi.stubGlobal('onUnmounted', onUnmounted)
vi.stubGlobal('onBeforeMount', onBeforeMount)
vi.stubGlobal('nextTick', nextTick)
vi.stubGlobal('definePageMeta', vi.fn())
vi.stubGlobal('useHead', vi.fn())

vi.stubGlobal('defineProps', undefined)
vi.stubGlobal('defineEmits', undefined)
vi.stubGlobal('confirm', vi.fn(() => true))
