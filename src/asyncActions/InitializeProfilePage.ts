import { createAsyncThunk } from '@reduxjs/toolkit'
import { populatePlayerProfile } from '../store/reducers/playerReducer'
import { INITIAL_USER } from '../../constants'
import type { UserProfile } from '../../types'

export const initializePlayerProfilePage = createAsyncThunk(
  'player/populatePlayerProfile',
  async (playerId: string, { dispatch }) => {
    const mockProfileData: UserProfile = {
      ...INITIAL_USER,
      name: playerId ? `Player_${playerId}` : INITIAL_USER.name,
    }
    const profileResponse = new Response(JSON.stringify(mockProfileData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
    const profileData: UserProfile = await profileResponse.json()
    dispatch(populatePlayerProfile(profileData))
  }
)