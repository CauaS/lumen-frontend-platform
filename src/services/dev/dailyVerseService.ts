import type { DailyVerse } from '@/types'
import { mockDailyVerse } from '@/src/mock/mockData'

export const dailyVerseService = {
  async fetchDailyVerse(): Promise<DailyVerse> {
    return mockDailyVerse
  },
}
