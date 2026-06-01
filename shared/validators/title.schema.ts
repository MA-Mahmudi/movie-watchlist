import { z } from 'zod'

export const createTitleSchema = z.object({
  category: z.enum(['movie', 'anime', 'series']),
  provider: z.enum(['tmdb', 'anilist', 'jikan']),
  externalProviderId: z.string().min(1),
  userRating: z.number().int().min(1).max(10).nullable().optional(),
  seenStatus: z.enum(['seen', 'not_seen']).default('not_seen')
})

export const updateUserTitleStateSchema = z.object({
  userRating: z.number().int().min(1).max(10).nullable().optional(),
  seenStatus: z.enum(['seen', 'not_seen']).optional()
})

export const updateTitleMetadataSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  posterUrl: z.string().url().nullable().optional(),
  backdropUrl: z.string().url().nullable().optional(),
  genres: z.array(z.string()).optional(),
  languages: z.array(z.string()).optional()
})
