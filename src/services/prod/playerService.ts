import type { UserProfile } from '@/types'

export const playerService = {
  async fetchProfile(_playerId: string): Promise<UserProfile> {
    throw new Error('playerService.fetchProfile: no prod backend is specified yet')
  },
}
