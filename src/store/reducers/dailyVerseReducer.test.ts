import { describe, it, expect } from 'vitest'

import dailyVerseReducer, {
  populateDailyVerse,
  handleClose,
  completeDailyVerse,
  setVerseViewResult,
} from './dailyVerseReducer'

import type { DailyVerse, ViewDailyVerseResponse } from '@/types'

const mockDailyVerse: DailyVerse = {
  id: 1,
  verse: 'Test verse',
  reference: 'Test 1:1',
  blessing: 'Test blessing',
  theme: 'Test theme',
  alreadyViewedToday: false,
}

const mockViewResult: ViewDailyVerseResponse = {
  xpEarned: 50,
  totalXp: 150,
  currentLevel: 2,
  streak: 3,
  lastVerseViewedAt: '2026-11-29T10:00:00.000Z',
}

describe('dailyVerseReducer', () => {
  describe('populateDailyVerse', () => {
    it('should populate data, spread fields and set verseId', () => {
      const state = dailyVerseReducer(undefined, populateDailyVerse(mockDailyVerse))

      expect(state.data).toEqual(mockDailyVerse)
      expect(state.verse).toBe(mockDailyVerse.verse)
      expect(state.reference).toBe(mockDailyVerse.reference)
      expect(state.blessing).toBe(mockDailyVerse.blessing)
      expect(state.theme).toBe(mockDailyVerse.theme)
      expect(state.verseId).toBe(1)
    })

    it('should set verseId to null when id is undefined', () => {
      const verseWithoutId: DailyVerse = {
        verse: 'Test',
        reference: 'Test 1:1',
        blessing: 'Blessing',
        theme: 'Theme',
      }
      const state = dailyVerseReducer(undefined, populateDailyVerse(verseWithoutId))

      expect(state.verseId).toBeNull()
    })
  })

  describe('setVerseViewResult', () => {
    it('should persist ViewDailyVerseResponse in state', () => {
      const state = dailyVerseReducer(undefined, setVerseViewResult(mockViewResult))

      expect(state.viewResult).toEqual(mockViewResult)
      expect(state.viewResult?.xpEarned).toBe(50)
      expect(state.viewResult?.streak).toBe(3)
    })
  })

  describe('handleClose', () => {
    it('should reset viewResult to null', () => {
      const stateWithResult = dailyVerseReducer(
        undefined,
        setVerseViewResult(mockViewResult)
      )
      const state = dailyVerseReducer(stateWithResult, handleClose())

      expect(state.viewResult).toBeNull()
      expect(state.isVisible).toBe(false)
      expect(state.isReadingAloud).toBe(false)
    })
  })

  describe('completeDailyVerse', () => {
    it('should reset viewResult to null', () => {
      const stateWithResult = dailyVerseReducer(
        undefined,
        setVerseViewResult(mockViewResult)
      )
      const state = dailyVerseReducer(stateWithResult, completeDailyVerse())

      expect(state.viewResult).toBeNull()
      expect(state.isVisible).toBe(false)
      expect(state.isCompleted).toBe(true)
    })
  })
})
