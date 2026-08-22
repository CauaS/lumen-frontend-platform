import { createAsyncThunk } from '@reduxjs/toolkit'
import { populateAchievements } from '../store/reducers/achievementsReducer'
import { ACHIEVEMENTS } from '@/constants'
import type { Achievement } from '@/types'

export const initializeAchievementsPage = createAsyncThunk(
  'achievements/populateAchievements',
  async (playerId: string,{ dispatch }) => {
    const mockAchievementsData: Achievement[] = ACHIEVEMENTS
    const achievementsResponse = new Response(JSON.stringify(mockAchievementsData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
    const achievementsData: Achievement[] = await achievementsResponse.json()
    dispatch(populateAchievements(achievementsData))
    return achievementsData
  }
)
