import { Achievement } from '@/types'
import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export const achievementsSlice = createSlice({
  name: 'achievements',
  initialState: [] as Achievement[],
  reducers: {
    populateAchievements: (state, action: PayloadAction<Achievement[]>) => {
      return { ...state, ...action.payload }
    },
  },
})

export const { populateAchievements } = achievementsSlice.actions
export default achievementsSlice.reducer