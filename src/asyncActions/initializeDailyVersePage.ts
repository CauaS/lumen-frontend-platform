import { createAsyncThunk } from '@reduxjs/toolkit'
import { populateDailyVerse, handleVisibility } from '../store/reducers/dailyVerseReducer'
import { dailyVerseService } from '../services'
import type { DailyVerse } from '@/types'

export const initializeDailyVersePage = createAsyncThunk(
  'dailyVerse/populateDailyVerse',
  async (_playerId: string | void, { dispatch }) => {
    const response = await dailyVerseService.fetchDailyVerse()
    const dailyVerseData: DailyVerse = response.data
    dispatch(populateDailyVerse(dailyVerseData))

    if (dailyVerseData.alreadyViewedToday) {
      dispatch(handleVisibility(false))
    } else {
      dispatch(handleVisibility(true))
    }

    return dailyVerseData
  }
)