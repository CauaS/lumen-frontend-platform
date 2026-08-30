import type { DailyVerse } from '@/types'

export const dailyVerseService = {
  async fetchDailyVerse(): Promise<DailyVerse> {
    throw new Error('dailyVerseService.fetchDailyVerse: no prod backend is specified yet')
  },
}
