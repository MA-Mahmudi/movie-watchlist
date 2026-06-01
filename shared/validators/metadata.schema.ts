import { z } from 'zod'

export const metadataSearchSchema = z.object({
  category: z.enum(['movie', 'anime', 'series']),
  q: z.string().trim().min(2).max(120)
})

export const resolveMetadataSchema = z.object({
  provider: z.enum(['tmdb', 'anilist', 'jikan', 'manual']),
  externalProviderId: z.string().min(1),
  category: z.enum(['movie', 'anime', 'series'])
})
