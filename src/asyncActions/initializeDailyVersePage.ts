import { createAsyncThunk } from '@reduxjs/toolkit'
import { populateDailyVerse } from '../store/reducers/dailyVerseReducer'
import { dailyVerseService } from '../services'
import type { DailyVerse } from '@/types'

export const initializeDailyVersePage = createAsyncThunk(
  'dailyVerse/populateDailyVerse',
  async (_playerId: string | void, { dispatch }) => {
    const dailyVerseData: DailyVerse = await dailyVerseService.fetchDailyVerse()
    dispatch(populateDailyVerse(dailyVerseData))
    return dailyVerseData
  }
)