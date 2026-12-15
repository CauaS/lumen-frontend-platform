import type { DailyVerse, ViewDailyVerseResponse } from '@/types'
import { mockDailyVerse } from '@/src/mock/mockData'

const mockViewDailyVerseResponse: ViewDailyVerseResponse = {
  xpEarned: 50,
  totalXp: 150,
  currentLevel: 2,
  streak: 3,
  lastVerseViewedAt: new Date().toISOString(),
}

export const dailyVerseService = {
  async fetchDailyVerse(): Promise<{ data: DailyVerse }> {
    return { data: mockDailyVerse }
  },
  async viewDailyVerse(_verseId: number): Promise<{ data: ViewDailyVerseResponse }> {
    return { data: mockViewDailyVerseResponse }
  },
}
