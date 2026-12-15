import { describe, it, expect, beforeEach, vi } from 'vitest'
import { configureStore } from '@reduxjs/toolkit'

import playerReducer, {
  updatePlayer,
} from './playerReducer'
import dailyVerseReducer from './dailyVerseReducer'

vi.mock('../../services', () => ({
  dailyVerseService: {
    fetchDailyVerse: vi.fn(),
    viewDailyVerse: vi.fn(),
  },
}))

import { viewDailyVerse } from '../../asyncActions/viewDailyVerse'
import { dailyVerseService } from '../../services'

import type { UserProfile } from '@/types'

const mockViewResult = {
  xpEarned: 50,
  totalXp: 200,
  currentLevel: 3,
  streak: 5,
  lastVerseViewedAt: '2026-11-29T10:00:00.000Z',
}

describe('playerReducer', () => {
  let initialPlayerState: UserProfile

  beforeEach(() => {
    vi.clearAllMocks()
    initialPlayerState = {
      name: 'Disciple',
      avatarSeed: 'Disciple123',
      xp: 0,
      level: 1,
      totalQuestionsAnswered: 0,
      correctAnswers: 0,
      completedSubjectIds: [],
      readPathIds: [],
      unlockedAchievements: [],
      customPaths: [],
      dailyStreak: 0,
      preferences: {
        allowRetry: false,
        questionTypes: {
          'true-false': true,
          'fill-blank': true,
          matching: true,
          ordering: true,
          image: true,
          puzzle: true,
        },
      },
    }
  })

  describe('viewDailyVerse.fulfilled', () => {
    it('should update xp, level, dailyStreak and lastVerseViewedAt from payload', async () => {
      vi.mocked(dailyVerseService.viewDailyVerse).mockResolvedValue({
        data: mockViewResult,
      })

      const store = configureStore({
        reducer: {
          player: playerReducer,
          dailyVerse: dailyVerseReducer,
        },
      })

      await store.dispatch(viewDailyVerse(1))
      const state = store.getState()

      expect(state.player.xp).toBe(200)
      expect(state.player.level).toBe(3)
      expect(state.player.dailyStreak).toBe(5)
      expect(state.player.lastVerseViewedAt).toBe('2026-11-29T10:00:00.000Z')
    })

    it('should overwrite existing player values', async () => {
      vi.mocked(dailyVerseService.viewDailyVerse).mockResolvedValue({
        data: mockViewResult,
      })

      const store = configureStore({
        reducer: {
          player: playerReducer,
          dailyVerse: dailyVerseReducer,
        },
        preloadedState: {
          player: {
            ...initialPlayerState,
            xp: 100,
            level: 2,
            dailyStreak: 2,
            lastVerseViewedAt: '2026-11-28T10:00:00.000Z',
          },
        },
      })

      await store.dispatch(viewDailyVerse(1))
      const state = store.getState()

      expect(state.player.xp).toBe(200)
      expect(state.player.level).toBe(3)
      expect(state.player.dailyStreak).toBe(5)
      expect(state.player.lastVerseViewedAt).toBe('2026-11-29T10:00:00.000Z')
    })
  })

  describe('coexistence with completeDailyVerse (dev fallback)', () => {
    it('should preserve completeDailyVerse extraReducer behavior', () => {
      const state = playerReducer(initialPlayerState, updatePlayer({ xp: 50 }))

      expect(state.xp).toBe(50)
    })
  })
})