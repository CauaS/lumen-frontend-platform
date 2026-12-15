import { createAsyncThunk } from '@reduxjs/toolkit'
import { setVerseViewResult, completeDailyVerse } from '../store/reducers/dailyVerseReducer'
import { updatePlayer } from '../store/reducers/playerReducer'
import { dailyVerseService } from '../services'
import type { ViewDailyVerseResponse } from '@/types'

export const viewDailyVerse = createAsyncThunk(
  'dailyVerse/view',
  async (verseId: number, { dispatch }) => {
    const response = await dailyVerseService.viewDailyVerse(verseId)
    const result: ViewDailyVerseResponse = response.data

    dispatch(setVerseViewResult(result))
    dispatch(updatePlayer({
      xp: result.totalXp,
      level: result.currentLevel,
      dailyStreak: result.streak,
      lastVerseViewedAt: result.lastVerseViewedAt,
    }))
    dispatch(completeDailyVerse())

    return result
  }
)