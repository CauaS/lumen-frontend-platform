import type { UserProfile } from '@/types'
import { INITIAL_USER } from '@/constants'

export const playerService = {
  async fetchProfile(playerId: string): Promise<UserProfile> {
    return {
      ...INITIAL_USER,
      name: playerId ? `Player_${playerId}` : INITIAL_USER.name,
    }
  },
}
