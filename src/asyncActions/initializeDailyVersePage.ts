import { createAsyncThunk } from '@reduxjs/toolkit'
import { populateDailyVerse } from '../store/reducers/dailyVerseReducer'
import { DAILY_VERSE } from '@/constants'
import type { DailyVerse } from '@/types'

export const initializeDailyVersePage = createAsyncThunk(
  'dailyVerse/populateDailyVerse',
  async (playerId: string | void, { dispatch }) => {
    const mockDailyVerseData = DAILY_VERSE
    const dailyVerseResponse = new Response(JSON.stringify(mockDailyVerseData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
    const dailyVerseData: DailyVerse = await dailyVerseResponse.json()
    dispatch(populateDailyVerse(dailyVerseData))
    return dailyVerseData
  }
)