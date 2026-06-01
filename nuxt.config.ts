// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  ssr: false,
  css: ['~/assets/css/main.css'],
  modules: ['@nuxt/ui'],
  components: {
    dirs: [
      { path: '~/components', pathPrefix: false }
    ]
  },
  runtimeConfig: {
    sessionSecret: '',
    tmdbApiKey: '',
    anilistApiUrl: 'https://graphql.anilist.co',
    jikanApiUrl: 'https://api.jikan.moe/v4'
  },
  nitro: {},
  typescript: {
    strict: true
  }
})
