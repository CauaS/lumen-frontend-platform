import { describe, it, expect } from 'vitest'

import type { DailyVerse, ViewDailyVerseResponse } from '@/types'

describe('dailyVerseService', () => {
  describe('dev service', () => {
    it('should return mock data in the expected { data: DailyVerse } format', async () => {
      const { dailyVerseService } = await import('./dev/dailyVerseService')

      const result = await dailyVerseService.fetchDailyVerse();

      expect(result).toHaveProperty('data')
      expect(result.data).toHaveProperty('verse')
      expect(result.data).toHaveProperty('reference')
      expect(result.data).toHaveProperty('blessing')
      expect(result.data).toHaveProperty('theme')
      expect(result.data).toHaveProperty('id', 1)
      expect(result.data).toHaveProperty('alreadyViewedToday', false)
    })

    it('should return mock view result in the expected { data: ViewDailyVerseResponse } format', async () => {
      const { dailyVerseService } = await import('./dev/dailyVerseService')

      const result = await dailyVerseService.viewDailyVerse(1)

      expect(result).toHaveProperty('data')
      expect(result.data).toHaveProperty('xpEarned')
      expect(result.data).toHaveProperty('totalXp')
      expect(result.data).toHaveProperty('currentLevel')
      expect(result.data).toHaveProperty('streak')
      expect(result.data).toHaveProperty('lastVerseViewedAt')
    })
  })

  describe('prod service', () => {
    it('should use the same method names as dev service', async () => {
      const devModule = await import('./dev/dailyVerseService')
      const prodModule = await import('./prod/dailyVerseService')

      const devMethods = Object.keys(devModule.dailyVerseService).sort()
      const prodMethods = Object.keys(prodModule.dailyVerseService).sort()

      expect(devMethods).toEqual(prodMethods)
      expect(devMethods).toContain('fetchDailyVerse')
      expect(devMethods).toContain('viewDailyVerse')
    })

    it('should have fetchDailyVerse and viewDailyVerse methods', async () => {
      const { dailyVerseService } = await import('./prod/dailyVerseService')

      expect(typeof dailyVerseService.fetchDailyVerse).toBe('function')
      expect(typeof dailyVerseService.viewDailyVerse).toBe('function')
    })
  })
})