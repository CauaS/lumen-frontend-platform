import { createAsyncThunk } from '@reduxjs/toolkit'
import { updatePlayer } from '../store/reducers/playerReducer'
import { playerService } from '../services'
import type { UserProfile } from '@/types'

export const initializePlayerProfilePage = createAsyncThunk(
  'player/updatePlayer',
  async (playerId: string, { dispatch }) => {
    const profileData: UserProfile = await playerService.fetchProfile(playerId)
    dispatch(updatePlayer(profileData))
    return profileData
  }
)
