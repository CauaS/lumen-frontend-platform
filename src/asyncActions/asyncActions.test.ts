import { describe, it, expect, vi, beforeEach } from 'vitest'
import { configureStore } from '@reduxjs/toolkit'

import playerReducer from '../store/reducers/playerReducer'
import dailyVerseReducer from '../store/reducers/dailyVerseReducer'

vi.mock('../services', () => ({
  dailyVerseService: {
    fetchDailyVerse: vi.fn(),
    viewDailyVerse: vi.fn(),
  },
}))

import { dailyVerseService } from '../services'
import { initializeDailyVersePage } from './initializeDailyVersePage'
import { viewDailyVerse } from './viewDailyVerse'

import type { DailyVerse, ViewDailyVerseResponse } from '@/types'

const mockDailyVerse: DailyVerse = {
  id: 1,
  verse: 'Test verse',
  reference: 'Test 1:1',
  blessing: 'Test blessing',
  theme: 'Test theme',
  alreadyViewedToday: false,
}

const mockDailyVerseAlreadyViewed: DailyVerse = {
  ...mockDailyVerse,
  alreadyViewedToday: true,
}

const mockViewResult: ViewDailyVerseResponse = {
  xpEarned: 50,
  totalXp: 200,
  currentLevel: 3,
  streak: 5,
  lastVerseViewedAt: '2026-11-29T10:00:00.000Z',
}

function createTestStore() {
  return configureStore({
    reducer: {
      player: playerReducer,
      dailyVerse: dailyVerseReducer,
    },
  })
}

describe('asyncActions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('initializeDailyVersePage', () => {
    it('should dispatch populateDailyVerse and set visibility when alreadyViewedToday is false', async () => {
      vi.mocked(dailyVerseService.fetchDailyVerse).mockResolvedValue({
        data: mockDailyVerse,
      })

      const store = createTestStore()
      await store.dispatch(initializeDailyVersePage())

      const state = store.getState()

      expect(state.dailyVerse.data).toEqual(mockDailyVerse)
      expect(state.dailyVerse.verseId).toBe(1)
      expect(state.dailyVerse.isVisible).toBe(true) // default visibility
    })

    it('should set visibility to false when alreadyViewedToday is true', async () => {
      vi.mocked(dailyVerseService.fetchDailyVerse).mockResolvedValue({
        data: mockDailyVerseAlreadyViewed,
      })

      const store = createTestStore()
      await store.dispatch(initializeDailyVersePage())

      const state = store.getState()

      expect(state.dailyVerse.data).toEqual(mockDailyVerseAlreadyViewed)
      expect(state.dailyVerse.isVisible).toBe(false) // handleVisibility(false) was dispatched
    })
  })

  describe('viewDailyVerse', () => {
    it('should dispatch setVerseViewResult, updatePlayer and completeDailyVerse on success', async () => {
      vi.mocked(dailyVerseService.viewDailyVerse).mockResolvedValue({
        data: mockViewResult,
      })

      const store = createTestStore()
      await store.dispatch(viewDailyVerse(1))

      const state = store.getState()

      // completeDailyVerse resets viewResult to null, so it should be null
      expect(state.dailyVerse.viewResult).toBeNull()
      // Check that completeDailyVerse was dispatched (story closed)
      expect(state.dailyVerse.isVisible).toBe(false)
      expect(state.dailyVerse.isCompleted).toBe(true)
      // Check that player state was updated via extraReducer
      expect(state.player.xp).toBe(200)
      expect(state.player.level).toBe(3)
      expect(state.player.dailyStreak).toBe(5)
      expect(state.player.lastVerseViewedAt).toBe('2026-11-29T10:00:00.000Z')
    })

    it('should not corrupt state when service throws an error', async () => {
      vi.mocked(dailyVerseService.viewDailyVerse).mockRejectedValue(
        new Error('Network error')
      )

      const store = createTestStore()
      const initialPlayerState = { ...store.getState().player }
      const initialDailyVerseState = { ...store.getState().dailyVerse }

      // createAsyncThunk wraps errors in a rejected action, it doesn't throw
      const result = await store.dispatch(viewDailyVerse(1))

      const state = store.getState()

      // The action should be rejected
      expect(result.meta.requestStatus).toBe('rejected')
      // State should remain unchanged
      expect(state.player).toEqual(initialPlayerState)
      expect(state.dailyVerse.viewResult).toBeNull()
    })

    it('should handle 422 error without modifying player state', async () => {
      vi.mocked(dailyVerseService.viewDailyVerse).mockRejectedValue(
        new Error('HTTP 422: Validation Error')
      )

      const store = createTestStore()
      const initialPlayerState = { ...store.getState().player }

      // createAsyncThunk wraps errors in a rejected action, it doesn't throw
      const result = await store.dispatch(viewDailyVerse(999))

      const state = store.getState()

      // The action should be rejected
      expect(result.meta.requestStatus).toBe('rejected')
      // Player state should remain unchanged
      expect(state.player).toEqual(initialPlayerState)
      expect(state.dailyVerse.viewResult).toBeNull()
    })
  })
})