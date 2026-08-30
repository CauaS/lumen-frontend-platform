import { createAsyncThunk } from '@reduxjs/toolkit'
import { populateAchievements } from '../store/reducers/achievementsReducer'
import { achievementsService } from '../services'
import type { Achievement } from '@/types'

export const initializeAchievementsPage = createAsyncThunk(
  'achievements/populateAchievements',
  async (_arg: void | string, { dispatch }) => {
    const achievementsData: Achievement[] = await achievementsService.fetchAchievements()
    dispatch(populateAchievements(achievementsData))
    return achievementsData
  }
)
