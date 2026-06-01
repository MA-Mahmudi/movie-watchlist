import type { WatchCategory } from '../types/title'

export const WATCH_CATEGORIES: WatchCategory[] = ['movie', 'anime', 'series']

export const CATEGORY_LABELS: Record<WatchCategory, string> = {
  movie: 'Movie',
  anime: 'Anime',
  series: 'Series'
}
