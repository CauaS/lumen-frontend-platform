import type { PayloadAction } from '@reduxjs/toolkit'
import { createSlice } from '@reduxjs/toolkit'

import { calculateNewLevel } from '../../utils/xp'
import { findPathBySubjectId } from '../../utils/paths'
import { INITIAL_USER, ACHIEVEMENTS } from '@/constants'
import type { UserProfile, QuestionType, Path } from '@/types'
import { completeDailyVerse } from './dailyVerseReducer'
import { viewDailyVerse } from '../../asyncActions/viewDailyVerse'

export const playerSlice = createSlice({
  name: 'player',
  initialState: INITIAL_USER as UserProfile,
  reducers: {
    updatePlayer: (state, action: PayloadAction<Partial<UserProfile>>) => {
      return { ...state, ...action.payload }
    },
    toggleRetryPreference: state => {
      state.preferences.allowRetry = !state.preferences.allowRetry
    },
    toggleQuestionTypePreference: (
      state,
      action: PayloadAction<Exclude<QuestionType, 'multiple-choice'>>
    ) => {
      if (!state.preferences.questionTypes) {
        state.preferences.questionTypes = INITIAL_USER.preferences.questionTypes
      }
      const type = action.payload
      state.preferences.questionTypes[type] = !state.preferences.questionTypes[type]
    },
    markPathRead: (state, action: PayloadAction<string>) => {
      if (!state.readPathIds.includes(action.payload)) {
        state.readPathIds.push(action.payload)
      }
    },
    createPath: (state, action: PayloadAction<Path>) => {
      state.customPaths.push(action.payload)
      checkAchievements(state)
    },
    completeQuiz: (
      state,
      action: PayloadAction<{ xpEarned: number; correctCount: number; subjectId: string }>
    ) => {
      const { xpEarned, correctCount, subjectId } = action.payload

      state.correctAnswers += correctCount
      state.totalQuestionsAnswered += 5

      const { level, xp } = calculateNewLevel(state.level, state.xp, xpEarned)
      state.level = level
      state.xp = xp

      if (subjectId && !state.completedSubjectIds.includes(subjectId)) {
        state.completedSubjectIds.push(subjectId)
        ensurePathIsRead(state, subjectId)
      }

      checkAchievements(state)
    },
  },
  extraReducers: builder => {
    builder.addCase(completeDailyVerse, state => {
      const now = new Date()
      const today = now.toISOString().split('T')[0]
      const lastDate = state.lastVerseViewedAt?.split('T')[0]
      if (lastDate === today) return // Already rewarded today

      // Calculate XP
      const baseXP = 50
      const streakBonus = Math.min(state.dailyStreak * 5, 50) // Max 50 bonus
      const totalEarned = baseXP + streakBonus

      // Update Streak
      if (lastDate) {
        const yesterday = new Date(now)
        yesterday.setDate(now.getDate() - 1)
        const yesterdayStr = yesterday.toISOString().split('T')[0]

        if (lastDate === yesterdayStr) {
          state.dailyStreak += 1
        } else {
          state.dailyStreak = 1
        }
      } else {
        state.dailyStreak = 1
      }

      state.lastVerseViewedAt = now.toISOString()

      // Award XP
      const { level, xp } = calculateNewLevel(state.level, state.xp, totalEarned)
      state.level = level
      state.xp = xp

      checkAchievements(state)
    })
    builder.addCase(viewDailyVerse.fulfilled, (state, action) => {
      const { totalXp, currentLevel, streak, lastVerseViewedAt } = action.payload
      state.xp = totalXp
      state.level = currentLevel
      state.dailyStreak = streak
      state.lastVerseViewedAt = lastVerseViewedAt
      checkAchievements(state)
    })
  },
})

function ensurePathIsRead(state: UserProfile, subjectId: string) {
  const path = findPathBySubjectId(subjectId, state.customPaths)
  if (path && !state.readPathIds.includes(path.id)) {
    state.readPathIds.push(path.id)
  }
}

function checkAchievements(state: UserProfile) {
  const userSnapshot = JSON.parse(JSON.stringify(state))
  ACHIEVEMENTS.forEach(ach => {
    if (!state.unlockedAchievements.includes(ach.id) && ach.condition(userSnapshot)) {
      state.unlockedAchievements.push(ach.id)
    }
  })
}

export const {
  updatePlayer,
  toggleRetryPreference,
  toggleQuestionTypePreference,
  markPathRead,
  createPath,
  completeQuiz,
} = playerSlice.actions
export default playerSlice.reducer
