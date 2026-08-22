import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { UserProfile } from '@/types'
import { INITIAL_USER } from '@/constants'

export const playerSlice = createSlice({
  name: 'player',
  initialState: INITIAL_USER as UserProfile,
  reducers: {
    updatePlayer: (state, action: PayloadAction<Partial<UserProfile>>) => {
      return { ...state, ...action.payload }
    },
    populatePlayerProfile: (state, action: PayloadAction<UserProfile>) => {
      return { ...state, ...action.payload }
    },
  },
})

export const { updatePlayer, populatePlayerProfile } = playerSlice.actions
export default playerSlice.reducer